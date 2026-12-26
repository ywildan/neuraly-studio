import { useEffect, useRef, useState } from "react";
import { useStore } from "../lib/store";
import type { ServiceSchedule } from "../lib/store";
import { Go } from "./ui";

/* ───────── pop-up order tutup (luar jam layanan / ditutup sementara) ─────────
   Tampil di landing, dashboard, dan halaman order saat order baru tidak
   bisa dibuat. Jeda 1 detik sesudah halaman termuat dan keadaan layanan
   diketahui, sekali per sesi browser (sessionStorage) lintas halaman.
   Keadaan dinilai sekali saat halaman dimuat: perubahan batas jam saat
   halaman sudah terbuka tidak memunculkan pop-up menyela (tombol order
   berubah abu-abu lewat polling seperti sebelumnya), jadi isian wizard
   order tidak terganggu. */
const CLOSED_SESSION_KEY = "ns-order-tutup-sesi";
const CLOSED_DELAY_MS = 1000;

type ClosedVariant = "outside" | "off";

interface ClosedSnapshot {
  variant: ClosedVariant;
  schedule: ServiceSchedule | null;
  clock: string;
}

function wibClock(now: Date) {
  const parts: Record<string, string> = {};
  const fmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hourCycle: "h23",
    hour: "2-digit",
    minute: "2-digit",
  });
  for (const part of fmt.formatToParts(now)) parts[part.type] = part.value;
  const hour = Number(parts.hour) % 24;
  return `${String(hour).padStart(2, "0")}.${parts.minute}`;
}

export default function ServiceClosedPopup({ path }: { path: string }) {
  const { ready, user, serviceOn, orderOpen, serviceSchedule } = useStore();
  const [snapshot, setSnapshot] = useState<ClosedSnapshot | null>(null);
  const [open, setOpen] = useState(false);
  const assessedRef = useRef(false);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const prevFocusRef = useRef<Element | null>(null);

  const eligible = path === "/" || ((path === "/dashboard" || path === "/order/new") && !!user);

  // Nilai keadaan sekali saat halaman dimuat (bootstrap pertama yang siap).
  useEffect(() => {
    if (!ready || assessedRef.current) return;
    assessedRef.current = true;
    if (!eligible || orderOpen) return;
    // Di luar jam butuh info sesi berikutnya dari server; tanpa itu jangan
    // tampilkan pop-up yang tidak bisa menyebut jam buka berikutnya.
    if (serviceOn && !serviceSchedule) return;
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(CLOSED_SESSION_KEY) === "1";
    } catch {
      seen = false;
    }
    if (seen) return;
    const snap: ClosedSnapshot = {
      variant: serviceOn ? "outside" : "off",
      schedule: serviceSchedule,
      clock: serviceSchedule?.nowWib || wibClock(new Date()),
    };
    const t = setTimeout(() => {
      try {
        window.sessionStorage.setItem(CLOSED_SESSION_KEY, "1");
      } catch {
        /* sessionStorage tidak tersedia: tetap tampil sekali halaman ini */
      }
      setSnapshot(snap);
      setOpen(true);
    }, CLOSED_DELAY_MS);
    return () => clearTimeout(t);
    // Sengaja hanya dinilai dari keadaan saat halaman dimuat.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    prevFocusRef.current = document.activeElement;
    closeBtnRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      const prev = prevFocusRef.current;
      if (prev instanceof HTMLElement) prev.focus();
    };
  }, [open]);

  if (!open || !snapshot) return null;
  const { variant, schedule, clock } = snapshot;
  const next = schedule?.next;
  return (
    <div
      className="sched-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="sched-card" role="dialog" aria-modal="true" aria-labelledby="closed-title" aria-describedby="closed-desc">
        <button ref={closeBtnRef} type="button" className="sched-close" aria-label="Tutup pemberitahuan order tutup" onClick={close}>
          ×
        </button>
        <span className="eyebrow">Neuraly Studio</span>
        {variant === "outside" && next ? (
          <>
            <h2 className="sched-title" id="closed-title">
              Di luar jam <em>layanan</em>
            </h2>
            <p className="sched-desc" id="closed-desc">
              Order baru sedang ditutup karena di luar jam layanan, waktu Indonesia Barat (WIB).
            </p>
            <p className="sched-now" role="status">
              Sekarang pukul {clock} WIB · Sesi berikutnya mulai pukul {next.startLabel} WIB{next.tomorrow ? " besok" : " hari ini"}.
              Tombol order aktif lagi pada sesi itu.
            </p>
            {schedule && (
              <ul className="sched-list">
                {schedule.sessions.map((x) => {
                  const isNext = x.name === next.name;
                  return (
                    <li key={x.name} className={`sched-row${isNext ? " is-next" : ""}`}>
                      <span className="sched-row-main">
                        <b>Sesi {x.name}</b>
                        <span>
                          {x.label} WIB{isNext && next.tomorrow ? " · besok" : ""}
                        </span>
                      </span>
                      {isNext && <span className="sched-badge">Berikutnya</span>}
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        ) : (
          <>
            <h2 className="sched-title" id="closed-title">
              Order ditutup <em>sementara</em>
            </h2>
            <p className="sched-desc" id="closed-desc">
              Layanan order sedang ditutup sementara. Coba lagi nanti.
            </p>
            <p className="sched-now" role="status">
              Sekarang pukul {clock} WIB · Tombol order nonaktif sampai layanan dibuka kembali.
            </p>
          </>
        )}
        <p className="sched-foot">Order yang sudah berjalan tetap diproses, dan fungsi lain tetap bisa digunakan.</p>
        <button type="button" className="btn btn-noico sched-ok" onClick={close}>
          <Go icon={false}>Mengerti</Go>
        </button>
      </div>
    </div>
  );
}

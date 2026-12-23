import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";

export const SCENES = [
  { tag: "Scene 1 · Hook", title: "Hook", sub: "Satu kalimat yang bikin berhenti scroll", bg: "var(--canvas)", fg: "var(--ink)" },
  { tag: "Scene 2 · Inti", title: "Penjelasan inti", sub: "Kartu visual bergerak mengikuti narasi", bg: "var(--cobalt)", fg: "var(--canvas)" },
  { tag: "Scene 3 · Detail", title: "Detail / spek / batas", sub: "Angka besar, grafik, fakta penting", bg: "var(--ink)", fg: "var(--canvas)" },
  { tag: "Scene 4 · Jujur", title: "Syarat & risiko jujur", sub: "Yang cocok & yang tidak — tanpa clickbait", bg: "var(--coral)", fg: "var(--ink)" },
  { tag: "Scene 5 · CTA", title: "Penutup & subscribe", sub: "Ajakan subscribe ke kanalmu", bg: "var(--lime)", fg: "var(--ink)" },
];

function SceneBody({ i, brand }: { i: number; brand: string }) {
  const handle = (
    <div className="sc-handle">
      <i /> {brand}
    </div>
  );
  switch (i) {
    case 0:
      return (
        <div className="sc">
          <span className="sc-tag">{SCENES[0].tag}</span>
          <div className="sc-hd">
            Satu ide.
            <br />
            <span style={{ color: "var(--coral)" }}>Satu video.</span>
          </div>
          <div className="dummy" />
          {handle}
        </div>
      );
    case 1:
      return (
        <div className="sc">
          <span className="sc-tag">{SCENES[1].tag}</span>
          <div className="sc-hd">
            Ini cara
            <br />
            <span style={{ color: "var(--lime)" }}>kerjanya.</span>
          </div>
          <div className="stack-cards">
            <div>① Tulis topik</div>
            <div>② Pilih suara</div>
            <div>③ Unduh MP4</div>
          </div>
          {handle}
        </div>
      );
    case 2:
      return (
        <div className="sc">
          <span className="sc-tag">{SCENES[2].tag}</span>
          <div>
            <div className="big-stat">
              60<small>FPS</small>
            </div>
            <div className="bars">
              <span style={{ ["--h" as string]: "45%" }} />
              <span style={{ ["--h" as string]: "80%" }} />
              <span style={{ ["--h" as string]: "62%" }} />
              <span style={{ ["--h" as string]: "100%" }} />
            </div>
          </div>
          <div className="sc-hd" style={{ fontSize: "1.5rem" }}>
            1080×1920
            <br />
            <span style={{ color: "var(--lime)" }}>50–65 detik.</span>
          </div>
          {handle}
        </div>
      );
    case 3:
      return (
        <div className="sc">
          <span className="sc-tag">{SCENES[3].tag}</span>
          <div className="sc-hd">
            Baca
            <br />
            batasnya.
          </div>
          <div className="checks">
            <div>
              <b>✓</b> Cocok untuk pemula
            </div>
            <div>
              <b>✓</b> Hasil siap upload
            </div>
            <div className="no">
              <b>✕</b> Bukan edit frame-by-frame
            </div>
          </div>
          {handle}
        </div>
      );
    default:
      return (
        <div className="sc">
          <span className="sc-tag">{SCENES[4].tag}</span>
          <div className="sc-hd" style={{ fontSize: "2.4rem" }}>
            Suka?
            <br />
            Langsung
          </div>
          <div className="sub-btn">🔔 Subscribe</div>
          {handle}
        </div>
      );
  }
}

export function PhoneMock({
  active,
  onChange,
  brand = "Nama Kanal Kamu · @handlekamu",
  stickers = true,
  interval = 3600,
}: {
  /** jika diisi → mode manual (terkontrol) */
  active?: number;
  onChange?: (i: number) => void;
  brand?: string;
  stickers?: boolean;
  interval?: number;
}) {
  const [auto, setAuto] = useState(0);
  const controlled = typeof active === "number";
  const idx = controlled ? (active as number) : auto;
  const wrap = useRef<HTMLDivElement | null>(null);
  const tilt = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (controlled) return;
    const t = setInterval(() => setAuto((a) => (a + 1) % SCENES.length), interval);
    return () => clearInterval(t);
  }, [controlled, interval]);

  const onMove = (e: MouseEvent) => {
    const el = wrap.current;
    const t = tilt.current;
    if (!el || !t) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    t.style.transform = `rotateY(${x * 18}deg) rotateX(${-y * 14}deg)`;
  };
  const onLeave = () => {
    if (tilt.current) tilt.current.style.transform = "rotateY(0) rotateX(0)";
  };

  const s = SCENES[idx];

  return (
    <div className="phone-wrap" ref={wrap} onMouseMove={onMove} onMouseLeave={onLeave} aria-hidden="true">
      <div className="phone-glow" />
      <div className="phone-tilt" ref={tilt}>
        <div className="phone">
          <div className="phone-screen" style={{ background: s.bg, color: s.fg }}>
            <SceneBody key={idx} i={idx} brand={brand} />
          </div>
        </div>
      </div>
      {stickers && (
        <>
          <span className="sticker lime p1">9:16 · 60 FPS</span>
          <span className="sticker cobalt p2">Siap Shorts</span>
        </>
      )}
      <div className={`scene-dots ${controlled ? "manual" : ""}`} style={{ ["--dur" as string]: `${interval}ms` }}>
        {SCENES.map((_, i) => (
          <button
            key={i}
            tabIndex={-1}
            className={i === idx ? "on" : i < idx && !controlled ? "done" : ""}
            onClick={() => (controlled ? onChange?.(i) : setAuto(i))}
            aria-label={`Scene ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

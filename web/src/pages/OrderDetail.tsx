import { useRef, useState } from "react";
import { Link, navigate } from "../lib/router";
import { REVISION_CATEGORIES, STATUS_CLASS, STATUS_LABEL, TEMPLATE_LABEL, TTS_COST, TTS_VOICES, VIDEO_COST, fmtTime, useStore } from "../lib/store";
import type { RevisionCategory } from "../lib/store";
import { useToast } from "../lib/toast";
import { BackArrow, Go, ICONS, Icon, PlayIcon } from "../components/ui";
import { Page } from "../components/Layout";
import NotFound from "./NotFound";

export default function OrderDetail({ id }: { id: string }) {
  const { user, orders, queuePosition, orderOpen, serviceOn, serviceSchedule, requestRevision, cancelRevision } = useStore();
  const toast = useToast();
  const [videoError, setVideoError] = useState(false);
  const [revCategory, setRevCategory] = useState<RevisionCategory>("visual");
  const [revNote, setRevNote] = useState("");
  const [revVoice, setRevVoice] = useState("");
  const [revBusy, setRevBusy] = useState(false);
  const revRequestId = useRef("");
  if (!user) {
    navigate("/login");
    return null;
  }
  const o = orders.find((x) => x.id === id);
  if (!o || (o.username !== user.username && !user.isAdmin)) return <NotFound code="404" text="Order tidak ditemukan." />;
  const revisions = o.revisions || [];
  const results = o.results || [];
  const revInfo = o.revisionInfo;
  const activeRevision = revisions.find((r) => r.status === "menunggu" || r.status === "diproses");
  const isOwner = o.username === user.username;
  const submitRevision = async () => {
    if (revBusy) return;
    if (!revRequestId.current) revRequestId.current = `rev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    setRevBusy(true);
    const r = await requestRevision(o.id, {
      category: revCategory,
      note: revNote.trim(),
      ttsVoice: revCategory === "suara" && revVoice ? revVoice : undefined,
      requestId: revRequestId.current,
    });
    setRevBusy(false);
    if (r.ok) {
      revRequestId.current = "";
      setRevNote("");
      toast("Permintaan buat ulang diterima dan masuk antrean.");
    } else {
      toast(r.error || "Permintaan buat ulang gagal.", "error");
    }
  };
  const pos = queuePosition(o);
  const failed = o.status === "gagal";
  const steps = [
    { t: "Order diterima", d: fmtTime(o.createdAt), s: "done" },
    {
      t: "Menunggu antrean",
      d: o.status === "menunggu" ? `Posisi ${pos ?? "-"} dalam antrean` : "Masuk antrean",
      s: o.status === "menunggu" ? "now" : "done",
    },
    {
      t: "Sedang diproses",
      d: o.claimedAt ? fmtTime(o.claimedAt) : "Menunggu giliran proses",
      s: o.status === "diproses" ? "now" : o.status === "selesai" ? "done" : failed && o.claimedAt ? "done" : "",
    },
    {
      t: failed ? "Gagal" : "Selesai",
      d: failed ? (o.refunded ? `Kredit ${o.creditCharged ?? (o.voType === "tts" ? VIDEO_COST + TTS_COST : VIDEO_COST)} dikembalikan` : "Order dibatalkan") : o.doneAt ? fmtTime(o.doneAt) : "Video siap diunduh",
      s: o.status === "selesai" ? "done" : failed ? "bad" : "",
    },
  ];
  const rcls = o.ratio === "16:9" ? "r169" : o.ratio === "1:1" ? "r11" : "";

  return (
    <Page>
      <div className="page-head">
        <div>
          <Link to="/dashboard" className="back">
            <BackArrow /> Dashboard
          </Link>
          <h1 style={{ fontFamily: "var(--display)" }}>{o.id}</h1>
        </div>
        <span className={`badge ${STATUS_CLASS[o.status]}`}>{STATUS_LABEL[o.status]}</span>
      </div>

      <div className="detail-grid">
        <div style={{ display: "grid", gap: 24 }}>
          <div className="panel">
            <h3 className="panel-h">Status pengerjaan</h3>
            <ul className="timeline">
              {steps.map((s) => (
                <li key={s.t} className={s.s}>
                  <span className="dot">{s.s === "done" ? "✓" : s.s === "bad" ? "✕" : ""}</span>
                  <b>{s.t}</b>
                  <span className="d">{s.d}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="panel">
            <h3 className="panel-h">Detail order</h3>
            <dl className="dl">
              <div>
                <dt>Topik / naskah</dt>
                <dd>{o.topic}</dd>
              </div>
              <div>
                <dt>Template</dt>
                <dd>{TEMPLATE_LABEL[o.template]}</dd>
              </div>
              {o.templateDesc && (
                <div>
                  <dt>Deskripsi template</dt>
                  <dd>{o.templateDesc}</dd>
                </div>
              )}
              <div>
                <dt>Branding</dt>
                <dd>{o.brandName ? `${o.brandName} ${o.brandHandle}` : "Tanpa brand"}</dd>
              </div>
              <div>
                <dt>Rasio</dt>
                <dd>{o.ratio}</dd>
              </div>
              <div>
                <dt>Voice-over</dt>
                <dd>{o.voType === "tts" ? `TTS server (total ${o.creditCharged ?? VIDEO_COST + TTS_COST} kredit)` : `Upload · ${o.voFileName || "file audio"} (total ${o.creditCharged ?? VIDEO_COST} kredit)`}</dd>
              </div>
              {o.notes && (
                <div>
                  <dt>Catatan</dt>
                  <dd>{o.notes}</dd>
                </div>
              )}
            </dl>
          </div>

          {results.length > 0 && (
            <div className="panel">
              <h3 className="panel-h">Versi hasil</h3>
              <div style={{ display: "grid", gap: 18 }}>
                {results.map((v) => (
                  <div key={v.version} className="rev-version">
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                      <b>Versi {v.version}</b>
                      <span className="muted">{fmtTime(v.doneAt)}</span>
                    </div>
                    {v.hasFile ? (
                      <>
                        <video className={`preview preview-video ${rcls}`} src={`/orders/${o.id}/download?inline=1&version=${v.version}#t=0.1`} controls preload="metadata" playsInline style={{ marginTop: 12 }} />
                        <p className="muted" style={{ marginTop: 10 }}>Tersimpan sampai {fmtTime(v.expiresAt)} (masa simpan 30 hari).</p>
                        <a className="btn btn-ghost btn-block" style={{ marginTop: 12 }} href={`/orders/${o.id}/download?version=${v.version}`}>
                          <Go>Unduh Versi {v.version}</Go>
                        </a>
                      </>
                    ) : v.link && !v.expired ? (
                      <a className="btn btn-ghost btn-block" style={{ marginTop: 12 }} href={v.link} target="_blank" rel="noopener noreferrer">
                        <Go>Buka hasil Versi {v.version}</Go>
                      </a>
                    ) : (
                      <p className="muted" style={{ marginTop: 10 }}>File versi ini sudah dihapus setelah masa simpan 30 hari.</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {o.status === "selesai" && isOwner && (
            <div className="panel">
              <h3 className="panel-h">Buat ulang</h3>
              {revisions.length > 0 && (
                <div style={{ display: "grid", gap: 14, marginBottom: 20 }}>
                  {[...revisions].reverse().map((r) => (
                    <div key={r.id} className="rev-history">
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                        <b>Versi {r.targetVersion} · {r.categoryLabel}</b>
                        <span className="badge queue">{r.statusLabel}</span>
                      </div>
                      <p className="muted" style={{ marginTop: 8 }}>
                        {fmtTime(r.createdAt)} · {r.free ? "Gratis" : `${r.cost} kredit`}{r.refunded ? " · kredit dikembalikan" : ""}
                        {r.status === "menunggu" && r.queuePosition ? ` · posisi antrean ${r.queuePosition}` : ""}
                      </p>
                      {r.note && <p style={{ marginTop: 8 }}>{r.note}</p>}
                      {r.status === "ditolak" && r.rejectReason && <p className="muted" style={{ marginTop: 8 }}>Alasan: {r.rejectReason}</p>}
                      {r.status === "menunggu" && (
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost btn-noico"
                          style={{ marginTop: 12 }}
                          disabled={revBusy}
                          onClick={async () => {
                            if (!window.confirm("Batalkan permintaan buat ulang ini? Kredit/jatah gratis dipulihkan.")) return;
                            setRevBusy(true);
                            const res = await cancelRevision(o.id, r.id);
                            setRevBusy(false);
                            toast(res.ok ? "Buat ulang dibatalkan, kredit/jatah dipulihkan." : res.error || "Gagal membatalkan.", res.ok ? undefined : "error");
                          }}
                        >
                          Batalkan permintaan
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {revInfo && !activeRevision && revInfo.canRequest ? (
                <div style={{ display: "grid", gap: 16 }}>
                  <p className="muted">
                    Minta Versi {revInfo.targetVersion} dari brief yang sama. Topik/naskah, template, rasio, dan branding terkunci brief lama dan tidak bisa diganti di sini — untuk brief baru, buat order baru.
                    {o.scriptSource === "own" ? " Naskah sendiri dibacakan apa adanya dan tidak ditulis ulang; isi naskah tanggung jawabmu." : ""}
                    {o.voType === "upload" ? " Voice-over yang kamu upload dipakai lagi apa adanya." : ""}
                  </p>
                  <p>
                    <b>{revInfo.nextFree ? "Buat ulang pertama gratis." : `Buat ulang berikutnya ${revInfo.nextCost} kredit.`}</b>{" "}
                    <span className="muted">Sudah dipakai {revInfo.used} dari {revInfo.max} kali untuk order ini.</span>
                  </p>
                  <div className="field">
                    <label htmlFor="rev-category">Kategori alasan</label>
                    <select id="rev-category" className="input" value={revCategory} onChange={(e) => setRevCategory(e.target.value as RevisionCategory)}>
                      {REVISION_CATEGORIES.filter((c) => c.k !== "suara" || o.voType === "tts").map((c) => (
                        <option key={c.k} value={c.k}>{c.l}</option>
                      ))}
                    </select>
                  </div>
                  {revCategory === "suara" && o.voType === "tts" && (
                    <div className="field">
                      <label htmlFor="rev-voice">Suara baru (opsional)</label>
                      <select id="rev-voice" className="input" value={revVoice} onChange={(e) => setRevVoice(e.target.value)}>
                        <option value="">Tetap {o.ttsVoice || "Zephyr"}</option>
                        {TTS_VOICES.map((v) => (
                          <option key={v} value={v}>{v}</option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div className="field">
                    <label htmlFor="rev-note">Catatan{revCategory === "lainnya" ? " (wajib, minimal 10 karakter)" : " (opsional)"}</label>
                    <textarea id="rev-note" className="textarea" rows={3} maxLength={500} value={revNote} onChange={(e) => setRevNote(e.target.value)} placeholder="Jelaskan bagian yang perlu diperbaiki." />
                    <span className="muted">{revNote.length}/500</span>
                  </div>
                  {!orderOpen && (
                    <p className="muted">
                      {serviceOn
                        ? `Permintaan buat ulang hanya diterima pada jam layanan. Sesi berikutnya mulai pukul ${serviceSchedule?.next.startLabel || "-"} WIB ${serviceSchedule?.next.tomorrow ? "besok" : "hari ini"}. Lihat dan unduh versi tetap bisa kapan saja.`
                        : "Layanan order sedang ditutup sementara. Lihat dan unduh versi tetap bisa kapan saja."}
                    </p>
                  )}
                  {orderOpen ? (
                    <button type="button" className="btn btn-block btn-halo" disabled={revBusy || (revCategory === "lainnya" && revNote.trim().length < 10)} onClick={submitRevision}>
                      <Go>{revBusy ? "Mengirim…" : `Minta buat ulang Versi ${revInfo.targetVersion}${revInfo.nextFree ? " · Gratis" : ` · ${revInfo.nextCost} kredit`}`}</Go>
                    </button>
                  ) : (
                    <span className="btn btn-block btn-grey" aria-disabled="true">
                      <Go>Minta buat ulang Versi {revInfo.targetVersion}</Go>
                    </span>
                  )}
                </div>
              ) : revInfo && !activeRevision ? (
                <p className="muted">{revInfo.reason}</p>
              ) : null}
            </div>
          )}
        </div>

        <aside style={{ display: "grid", gap: 20 }}>
          {o.status === "menunggu" && (
            <div className="panel queue-box">
              <span className="eyebrow">Posisi antrean</span>
              <div className="pos">{pos ?? "Belum ada"}</div>
              <p className="muted">Ordermu sudah masuk antrean dan akan diproses otomatis sesuai giliran.</p>
            </div>
          )}
          {o.status === "diproses" && (
            <div className="panel queue-box">
              <span className="badge processing">Sedang dirender</span>
              <div className="reel">
                <Icon d={ICONS.film} size={34} />
              </div>
              <p className="muted">Videomu sedang dirender. Status diperbarui otomatis begitu selesai.</p>
            </div>
          )}
          {o.status === "selesai" && (
            <div className="panel" style={{ textAlign: "center" }}>
              {o.hasResult && !videoError ? (
                <video
                  className={`preview preview-video ${rcls}`}
                  src={`/orders/${o.id}/download?inline=1#t=0.1`}
                  controls
                  preload="metadata"
                  playsInline
                  onError={() => setVideoError(true)}
                />
              ) : (
                <div className={`preview ${rcls}`}>
                  <div className="hd">
                    {o.topic.split(" ").slice(0, 3).join(" ")}
                    <span style={{ color: "var(--blue-500)" }}>…</span>
                  </div>
                  <div className="play">
                    <PlayIcon />
                  </div>
                </div>
              )}
              {o.hasResult && videoError && (
                <p className="muted" style={{ marginTop: 14 }}>Preview tidak bisa dimuat di browser ini. Gunakan tombol Unduh MP4 di bawah.</p>
              )}
              {o.hasResult && o.resultExpiresAt && (
                <p className="muted" style={{ marginTop: 16 }}>
                  File hasil tersimpan sampai {fmtTime(o.resultExpiresAt)} (masa simpan 30 hari). Unduh sebelum tanggal itu.
                </p>
              )}
              {o.resultExpired && (
                <p className="muted" style={{ marginTop: 16 }}>
                  File hasil sudah dihapus dari server setelah masa simpan 30 hari, jadi preview dan unduhan tidak lagi tersedia. Riwayat order tetap tersimpan.
                </p>
              )}
              {o.hasResult ? (
                <a className="btn btn-block btn-halo" style={{ marginTop: 26 }} href={`/orders/${o.id}/download`}>
                  <Go>Unduh MP4</Go>
                </a>
              ) : o.resultLink ? (
                <a className="btn btn-block btn-halo" style={{ marginTop: 26 }} href={o.resultLink} target="_blank" rel="noopener noreferrer">
                  <Go>Buka hasil</Go>
                </a>
              ) : null}
            </div>
          )}
          {failed && (
            <div className="note" style={{ margin: 0 }}>
              <Icon d={ICONS.clock} size={18} />
              <span>Order gagal diproses. {o.refunded ? `Kredit ${o.creditCharged ?? (o.voType === "tts" ? VIDEO_COST + TTS_COST : VIDEO_COST)} sudah dikembalikan.` : ""}</span>
            </div>
          )}
          {orderOpen ? (
            <Link className="btn btn-ghost btn-block" to="/order/new">
              <Go>Order baru</Go>
            </Link>
          ) : (
            <span className="btn btn-block btn-grey" aria-disabled="true">
              <Go>Order baru</Go>
            </span>
          )}
        </aside>
      </div>
    </Page>
  );
}

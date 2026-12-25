import { useState } from "react";
import { Link, navigate } from "../lib/router";
import { STATUS_CLASS, STATUS_LABEL, TEMPLATE_LABEL, TTS_COST, VIDEO_COST, fmtTime, useStore } from "../lib/store";
import { BackArrow, Go, ICONS, Icon, PlayIcon } from "../components/ui";
import { Page } from "../components/Layout";
import NotFound from "./NotFound";

export default function OrderDetail({ id }: { id: string }) {
  const { user, orders, queuePosition, serviceOn } = useStore();
  if (!user) {
    navigate("/login");
    return null;
  }
  const o = orders.find((x) => x.id === id);
  if (!o || (o.username !== user.username && !user.isAdmin)) return <NotFound code="404" text="Order tidak ditemukan." />;

  const [videoError, setVideoError] = useState(false);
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
        <span style={{ display: "inline-flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <span className={`badge ${STATUS_CLASS[o.status]}`}>{STATUS_LABEL[o.status]}</span>
          {(o.status === "menunggu" || o.status === "diproses") && (serviceOn ? <span className="service-badge on"><i />Layanan ON · menerima order baru</span> : <span className="service-badge off"><i />Layanan OFF · order baru ditutup, order berjalan tetap diproses</span>)}
        </span>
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
          <Link className="btn btn-ghost btn-block" to="/order/new">
            <Go>Order baru</Go>
          </Link>
        </aside>
      </div>
    </Page>
  );
}

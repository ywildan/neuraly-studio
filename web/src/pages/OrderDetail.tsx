import { Link, navigate } from "../lib/router";
import { STATUS_CLASS, STATUS_LABEL, TEMPLATE_LABEL, TTS_COST, fmtTime, useStore } from "../lib/store";
import { PlayIcon } from "../components/ui";
import { Page } from "../components/Layout";
import NotFound from "./NotFound";

export default function OrderDetail({ id }: { id: string }) {
  const { user, orders, queuePosition } = useStore();
  if (!user) {
    navigate("/login");
    return null;
  }
  const o = orders.find((x) => x.id === id);
  if (!o || (o.username !== user.username && !user.isAdmin)) return <NotFound code="404" text="Order tidak ditemukan." />;

  const pos = queuePosition(o);
  const failed = o.status === "gagal";
  const steps = [
    { t: "Order diterima", d: fmtTime(o.createdAt), s: "done" },
    {
      t: "Menunggu antrean",
      d: o.status === "menunggu" ? `Posisi ${pos} dalam antrean` : "Masuk antrean",
      s: o.status === "menunggu" ? "now" : "done",
    },
    {
      t: "Sedang diproses",
      d: o.claimedAt ? fmtTime(o.claimedAt) : "Admin akan mengklaim ordermu",
      s: o.status === "diproses" ? "now" : o.status === "selesai" ? "done" : failed && o.claimedAt ? "done" : "",
    },
    {
      t: failed ? "Gagal" : "Selesai",
      d: failed ? (o.refunded ? `Kredit TTS ${TTS_COST} dikembalikan` : "Order dibatalkan admin") : o.doneAt ? fmtTime(o.doneAt) : "Video siap diunduh",
      s: o.status === "selesai" ? "done" : failed ? "bad" : "",
    },
  ];

  const rcls = o.ratio === "16:9" ? "r169" : o.ratio === "1:1" ? "r11" : "";

  return (
    <Page>
      <div className="page-head">
        <div>
          <Link to="/dashboard" className="kicker">
            ← Dashboard
          </Link>
          <h1>{o.id}</h1>
        </div>
        <span className={`badge ${STATUS_CLASS[o.status]}`}>{STATUS_LABEL[o.status]}</span>
      </div>

      <div className="detail-grid">
        <div style={{ display: "grid", gap: 20 }}>
          <div className="card">
            <h3 className="h-sm" style={{ marginBottom: 16 }}>
              Status pengerjaan
            </h3>
            <ul className="timeline">
              {steps.map((s) => (
                <li key={s.t} className={s.s}>
                  <span className="dot">{s.s === "done" ? "✓" : s.s === "bad" ? "✕" : ""}</span>
                  <b>{s.t}</b>
                  <span style={{ fontSize: ".9rem" }}>{s.d}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card">
            <h3 className="h-sm" style={{ marginBottom: 8 }}>
              Detail order
            </h3>
            <dl className="dl-list">
              <div>
                <dt>Topik / naskah</dt>
                <dd style={{ maxWidth: "62%" }}>{o.topic}</dd>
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
                <dd>{o.voType === "tts" ? `TTS server (${TTS_COST} kredit)` : `Upload · ${o.voFileName || "file audio"}`}</dd>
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
            <div className="card queue-box">
              <span className="kicker" style={{ justifyContent: "center" }}>
                Posisi antrean
              </span>
              <div className="pos">{pos}</div>
              <p className="muted">Sabar ya — ordermu akan segera diklaim admin.</p>
            </div>
          )}
          {o.status === "diproses" && (
            <div className="card queue-box">
              <span className="badge processing">Sedang dirender</span>
              <div style={{ fontSize: "4rem", margin: "14px 0", animation: "floaty 3s ease-in-out infinite" }}>🎞️</div>
              <p className="muted">Admin sedang menggarap videomu. Halaman ini otomatis menampilkan hasil begitu selesai.</p>
            </div>
          )}
          {o.status === "selesai" && (
            <div className="card" style={{ textAlign: "center" }}>
              <div
                className={`video-preview ${rcls}`}
                
                role="button"
              >
                <div className="hd">
                  {o.topic.split(" ").slice(0, 3).join(" ")}
                  <span style={{ color: "var(--coral)" }}>…</span>
                </div>
                <div className="play">
                  <PlayIcon />
                </div>
              </div>
              {o.hasResult ? (
                <a className="btn btn-block" style={{ marginTop: 24 }} href={`/orders/${o.id}/download`}>
                  Unduh MP4
                </a>
              ) : o.resultLink ? (
                <a className="btn btn-block" style={{ marginTop: 24 }} href={o.resultLink} target="_blank" rel="noopener noreferrer">
                  Buka hasil
                </a>
              ) : null}
            </div>
          )}
          {failed && (
            <div className="alert bad">
              <span>⚠</span>
              <span className="a-body">Order gagal dikerjakan. {o.refunded ? `Kredit ${TTS_COST} sudah dikembalikan.` : ""}</span>
            </div>
          )}
          <Link className="btn btn-ghost btn-block" to="/order/new">
            ＋ Order baru
          </Link>
        </aside>
      </div>
    </Page>
  );
}

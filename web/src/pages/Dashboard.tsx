import { useState } from "react";
import { Link, navigate } from "../lib/router";
import { STATUS_CLASS, STATUS_LABEL, TTS_COST, fmtTime, useStore } from "../lib/store";
import type { Status } from "../lib/store";
import { Counter, Empty } from "../components/ui";
import { Page } from "../components/Layout";

const TABS: { k: "semua" | Status; l: string }[] = [
  { k: "semua", l: "Semua" },
  { k: "menunggu", l: "Menunggu" },
  { k: "diproses", l: "Diproses" },
  { k: "selesai", l: "Selesai" },
  { k: "gagal", l: "Gagal" },
];

export default function Dashboard() {
  const { user, orders, queuePosition } = useStore();
  const [tab, setTab] = useState<"semua" | Status>("semua");

  if (!user) {
    navigate("/login");
    return null;
  }
  const mine = orders.filter((o) => o.username === user.username).sort((a, b) => b.createdAt - a.createdAt);
  const shown = tab === "semua" ? mine : mine.filter((o) => o.status === tab);
  const active = mine.filter((o) => o.status === "menunggu" || o.status === "diproses").length;
  const done = mine.filter((o) => o.status === "selesai").length;

  return (
    <Page>
      <div className="page-head">
        <div>
          <span className="kicker">Dashboard</span>
          <h1>Halo, {user.username}!</h1>
        </div>
        <Link className="btn btn-lg" to="/order/new">
          ＋ Order baru
        </Link>
      </div>

      <section className="balance">
        <div className="balance-card">
          <span className="kicker" style={{ color: "#fff", opacity: 0.85 }}>
            Saldo kredit
          </span>
          <div className="big">
            <Counter to={user.credits} duration={900} />
          </div>
          <p style={{ margin: "12px 0 0", fontWeight: 600 }}>VO sendiri 0 kredit · TTS server {TTS_COST} kredit</p>
        </div>
        <div className="card stat spot">
          <span className="kicker">Order aktif</span>
          <b>{active}</b>
          <span className="muted">antre atau diproses</span>
        </div>
        <div className="card stat spot">
          <span className="kicker" style={{ color: "var(--coral)" }}>
            Video selesai
          </span>
          <b>{done}</b>
          <span className="muted">siap diunduh</span>
        </div>
      </section>

      <h2 className="sec">Order kamu</h2>
      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.k} className={`tab ${tab === t.k ? "active" : ""}`} onClick={() => setTab(t.k)} role="tab">
            {t.l}
            <span className="n">{t.k === "semua" ? mine.length : mine.filter((o) => o.status === t.k).length}</span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <Empty art="🎬" title="Belum ada order" text="Video pertamamu tinggal isi form — cuma butuh satu menit.">
          <Link className="btn" to="/order/new">
            Buat order pertama
          </Link>
        </Empty>
      ) : (
        <div className="order-list">
          {shown.map((o, i) => {
            const pos = queuePosition(o);
            return (
              <article key={o.id} className="card order spot" style={{ animationDelay: `${i * 70}ms` }}>
                <div>
                  <div className="o-top">
                    <span className="o-title">{o.id}</span>
                    <span className={`badge ${STATUS_CLASS[o.status]}`}>{STATUS_LABEL[o.status]}</span>
                  </div>
                  <p style={{ margin: "10px 0" }}>
                    {o.topic.slice(0, 110)}
                    {o.topic.length > 110 ? "…" : ""}
                  </p>
                  <div className="o-meta">
                    <span>{fmtTime(o.createdAt)}</span>
                    <span>{o.ratio}</span>
                    <span>VO {o.voType === "tts" ? "TTS server" : "sendiri"}</span>
                    {pos ? <span>posisi antrean {pos}</span> : null}
                  </div>
                </div>
                <div className="o-act">
                  {o.status === "selesai" && o.hasResult && (
                    <a className="btn btn-sm" href={`/orders/${o.id}/download`}>
                      Unduh MP4
                    </a>
                  )}
                  {o.status === "selesai" && !o.hasResult && o.resultLink && (
                    <a className="btn btn-sm" href={o.resultLink} target="_blank" rel="noopener noreferrer">
                      Buka hasil
                    </a>
                  )}
                  <Link className="btn btn-sm btn-ghost" to={`/order/${o.id}`}>
                    Detail
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </Page>
  );
}

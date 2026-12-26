import { useState } from "react";
import { Link, navigate } from "../lib/router";
import { STATUS_CLASS, STATUS_LABEL, TTS_COST, VIDEO_COST, fmtTime, useStore } from "../lib/store";
import type { Status } from "../lib/store";
import { Counter, Empty, Go } from "../components/ui";
import { Page } from "../components/Layout";

const TABS: { k: "semua" | Status; l: string }[] = [
  { k: "semua", l: "Semua" },
  { k: "menunggu", l: "Menunggu" },
  { k: "diproses", l: "Diproses" },
  { k: "selesai", l: "Selesai" },
  { k: "gagal", l: "Gagal" },
];

export default function Dashboard() {
  const { user, orders, queuePosition, serviceOn, orderOpen, serviceSchedule } = useStore();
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
      <section className="campaign-banner" aria-label="Campaign kredit gratis">
        <div className="campaign-banner-text">
          <span className="eyebrow">Campaign kredit gratis</span>
          <p>
            <b>Posting hasil videomu, dapat 20 kredit gratis.</b> Upload video Neuraly Studio ke media sosial, beri
            ulasan jujur, lalu kirim link postingannya.
          </p>
        </div>
        <Link className="btn btn-ink campaign-banner-cta" to="/campaign">
          <Go>Baca selengkapnya</Go>
        </Link>
      </section>
      <div className="page-head">
        <div>
          <span className="eyebrow">Dashboard</span>
          <h1>
            Halo, <em>{user.username}.</em>
          </h1>
        </div>
      {orderOpen ? (
          <Link className="btn btn-lg btn-halo" to="/order/new">
            <Go>Order baru</Go>
          </Link>
        ) : (
          <span className="btn btn-lg btn-grey" aria-disabled="true">
            <Go>Order baru</Go>
          </span>
        )}
      </div>
      {serviceOn && !orderOpen && serviceSchedule && (
        <p className="sched-note" role="status">
          Di luar jam layanan (sekarang {serviceSchedule.nowWib} WIB). Order baru dibuka lagi pukul {serviceSchedule.next.startLabel} WIB
          {serviceSchedule.next.tomorrow ? " besok" : " hari ini"}; order yang sudah berjalan tetap diproses.
        </p>
      )}

      <section className="balance-grid">
        <div className="balance">
          <span className="arcs" />
          <span className="lbl">Saldo kredit</span>
          <div className="num">
            <Counter to={user.credits} duration={900} />
          </div>
          <p className="bnote">Video {VIDEO_COST} kredit · TTS server +{TTS_COST} kredit · <Link to="/beli-kredit">Beli kredit</Link></p>
        </div>
        <div className="panel stat">
          <span className="eyebrow">Order aktif</span>
          <b>{active}</b>
          <span className="muted">antre atau diproses</span>
        </div>
        <div className="panel stat">
          <span className="eyebrow">Video selesai</span>
          <b>{done}</b>
          <span className="muted">siap diunduh</span>
        </div>
      </section>

      <h2 className="h3" style={{ marginBottom: 18 }}>
        Order kamu
      </h2>
      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.k} className={`tab ${tab === t.k ? "on" : ""}`} onClick={() => setTab(t.k)} role="tab" aria-selected={tab === t.k}>
            {t.l}
            <sup>{t.k === "semua" ? mine.length : mine.filter((o) => o.status === t.k).length}</sup>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div style={{ marginTop: 28 }}>
          <Empty title="Belum ada order" text="Video pertamamu tinggal isi form, cuma butuh satu menit.">
            {orderOpen ? (
              <Link className="btn btn-halo" to="/order/new">
                <Go>Buat order pertama</Go>
              </Link>
            ) : (
              <span className="btn btn-grey" aria-disabled="true">
                <Go>Buat order pertama</Go>
              </span>
            )}
          </Empty>
        </div>
      ) : (
        <div className="rows">
          {shown.map((o, i) => {
            const pos = queuePosition(o);
            return (
              <article key={o.id} className="row" style={{ animationDelay: `${i * 60}ms` }}>
                <div className="rid">{o.id}</div>
                <div>
                  <p>
                    {o.topic.slice(0, 110)}
                    {o.topic.length > 110 ? "…" : ""}
                  </p>
                  <div className="meta">
                    <span>{fmtTime(o.createdAt)}</span>
                    <span>{o.ratio}</span>
                    <span>VO {o.voType === "tts" ? "TTS server" : "sendiri"}</span>
                    {pos ? <span>antrean #{pos}</span> : null}
                  </div>
                  {o.status === "selesai" && o.hasResult && o.resultExpiresAt && (
                    <p className="muted" style={{ marginTop: 10, fontSize: 13 }}>
                      File hasil tersimpan sampai {fmtTime(o.resultExpiresAt)} (masa simpan 30 hari). Unduh sebelum tanggal itu.
                    </p>
                  )}
                  {o.status === "selesai" && o.resultExpired && (
                    <p className="muted" style={{ marginTop: 10, fontSize: 13 }}>
                      File hasil sudah dihapus dari server setelah masa simpan 30 hari. Riwayat order tetap tersimpan.
                    </p>
                  )}
                </div>
                <span className={`badge ${STATUS_CLASS[o.status]}`}>{STATUS_LABEL[o.status]}</span>
                <div className="acts">
                  {o.status === "selesai" && o.hasResult && (
                    <a className="btn btn-sm" href={`/orders/${o.id}/download`}>
                      <Go>Unduh MP4</Go>
                    </a>
                  )}
                  {o.status === "selesai" && !o.hasResult && o.resultLink && (
                    <a className="btn btn-sm" href={o.resultLink} target="_blank" rel="noopener noreferrer">
                      <Go>Buka hasil</Go>
                    </a>
                  )}
                  <Link className="btn btn-sm btn-ghost" to={`/order/${o.id}`}>
                    <Go>Detail</Go>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {!user.isAdmin && (
        <section style={{ marginTop: 48 }}>
          <h2 className="h3" style={{ marginBottom: 10 }}>Hapus akun</h2>
          <p className="muted" style={{ fontSize: 14, maxWidth: 640 }}>
            Menghapus akun menganonimkan identitasmu, menghapus sesi dan file pribadimu, dan tidak dapat
            dibatalkan. Kredit yang tersisa ikut hilang. Catatan transaksi minimum yang teranonim dapat
            dipertahankan untuk pembukuan.
          </p>
          <button
            className="btn btn-sm btn-ghost"
            type="button"
            onClick={async () => {
              const ketik = window.prompt("Ketik HAPUS untuk menghapus akunmu secara permanen:");
              if (ketik !== "HAPUS") return;
              const res = await fetch("/api/account/delete", {
                method: "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ confirm: "HAPUS" }),
              });
              if (res.ok) window.location.href = "/";
              else window.alert("Penghapusan akun gagal. Coba lagi atau hubungi pengelola.");
            }}
          >
            Hapus akun saya
          </button>
        </section>
      )}
    </Page>
  );
}

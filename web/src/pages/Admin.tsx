import { useEffect, useState } from "react";
import { Link, navigate } from "../lib/router";
import { STATUS_CLASS, STATUS_LABEL, TEMPLATE_LABEL, fmtTime, useStore } from "../lib/store";
import type { Order } from "../lib/store";
import { useToast } from "../lib/toast";
import { BackArrow, Counter, Go } from "../components/ui";
import { Page } from "../components/Layout";
import NotFound from "./NotFound";

export function AdminList() {
  const { user, orders: all } = useStore();
  const [filter, setFilter] = useState<Order["status"] | null>(null);
  if (!user) {
    navigate("/login");
    return null;
  }
  if (!user.isAdmin) return <NotFound code="403" text="Panel admin hanya untuk akun admin." />;
  const orders = [...all].sort((a, b) => b.createdAt - a.createdAt);
  const visible = filter ? orders.filter((o) => o.status === filter) : orders;
  const c = (s: Order["status"]) => orders.filter((o) => o.status === s).length;

  return (
    <Page>
      <div className="page-head">
        <div>
          <span className="eyebrow">Panel admin</span>
          <h1>
            Antrean <em>order.</em>
          </h1>
        </div>
        <span className="admin-tag">Admin</span>
      </div>
      <div className="admin-stats">
        {(
          [
            ["menunggu", "Menunggu", c("menunggu")],
            ["diproses", "Diproses", c("diproses")],
            ["selesai", "Selesai", c("selesai")],
            ["gagal", "Gagal", c("gagal")],
          ] as [Order["status"], string, number][]
        ).map(([status, l, n]) => (
          <button
            key={status}
            type="button"
            className={`panel admin-stat ${filter === status ? "on" : ""}`}
            aria-pressed={filter === status}
            onClick={() => setFilter((cur) => (cur === status ? null : status))}
          >
            <span className="eyebrow">{l}</span>
            <b>
              <Counter to={n} duration={700} />
            </b>
          </button>
        ))}
      </div>
      <div className="admin-filter-row">
        <button
          type="button"
          className={`admin-filter-all ${filter === null ? "on" : ""}`}
          aria-pressed={filter === null}
          onClick={() => setFilter(null)}
        >
          Semua order
        </button>
        <span className="muted">
          {filter ? `Menampilkan ${visible.length} order berstatus ${STATUS_LABEL[filter]}.` : `Menampilkan semua ${orders.length} order, terbaru paling atas.`}
        </span>
      </div>
      {visible.length ? (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Order</th>
                <th>User</th>
                <th>Topik</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {visible.map((o) => (
                <tr key={o.id}>
                  <td>
                    <b className="mono" style={{ color: "var(--blue-700)", fontWeight: 500 }}>
                      {o.id}
                    </b>
                    <br />
                    <span className="muted" style={{ fontSize: ".82rem" }}>
                      {fmtTime(o.createdAt)}
                    </span>
                  </td>
                  <td>{o.username}</td>
                  <td>
                    {o.topic.slice(0, 70)}
                    {o.topic.length > 70 ? "…" : ""}
                    <br />
                    <span className="muted" style={{ fontSize: ".82rem" }}>
                      {o.ratio} · VO {o.voType}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${STATUS_CLASS[o.status]}`}>{STATUS_LABEL[o.status]}</span>
                  </td>
                  <td>
                    <Link className="btn btn-sm btn-ghost" to={`/admin/order/${o.id}`}>
                      <Go>Detail</Go>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="muted admin-empty">
          {filter ? `Tidak ada order berstatus ${STATUS_LABEL[filter]}.` : "Antrean kosong."}
        </p>
      )}
    </Page>
  );
}

export function AdminOrder({ id }: { id: string }) {
  const { user, orders, claim, fail, fallbackLink, fetchPackage } = useStore();
  const toast = useToast();
  const [pkg, setPkg] = useState("");
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const o = orders.find((x) => x.id === id);

  useEffect(() => {
    if (user?.isAdmin && o?.status === "diproses") {
      fetchPackage(id).then((r) => {
        if (r.ok && r.package) setPkg(r.package);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, o?.status, user?.isAdmin]);

  if (!user) {
    navigate("/login");
    return null;
  }
  if (!user.isAdmin) return <NotFound code="403" text="Khusus admin." />;
  if (!o) return <NotFound code="404" text="Order tidak ditemukan." />;

  const run = async (fn: () => Promise<{ ok: boolean; error?: string }>, okMsg: string) => {
    if (busy) return;
    setBusy(true);
    const r = await fn();
    setBusy(false);
    if (r.ok) toast(okMsg);
    else toast(r.error || "Gagal.", "error");
  };

  return (
    <Page>
      <div className="page-head">
        <div>
          <Link to="/admin" className="back">
            <BackArrow /> Antrean
          </Link>
          <h1>{o.id}</h1>
        </div>
        <span className={`badge ${STATUS_CLASS[o.status]}`}>{STATUS_LABEL[o.status]}</span>
      </div>

      <div className="panel">
        <dl className="dl">
          <div>
            <dt>User</dt>
            <dd>{o.username}</dd>
          </div>
          <div>
            <dt>Dibuat</dt>
            <dd>{fmtTime(o.createdAt)}</dd>
          </div>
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
            <dd>{o.brandName ? `${o.brandName} ${o.brandHandle}` : "Tanpa brand (pojok layar bersih)"}</dd>
          </div>
          <div>
            <dt>Rasio · VO</dt>
            <dd>
              {o.ratio} · {o.voType === "tts" ? "TTS server" : o.voFileName || "upload user"}
              {o.voType === "upload" && o.voFileName && (
                <>
                  {" · "}
                  <a className="link" href={`/admin/vo/${o.id}`}>
                    Unduh VO user
                  </a>
                </>
              )}
            </dd>
          </div>
          {o.notes && (
            <div>
              <dt>Catatan</dt>
              <dd>{o.notes}</dd>
            </div>
          )}
          {o.resultLink && (
            <div>
              <dt>Link hasil</dt>
              <dd>
                <a className="link" href={o.resultLink} target="_blank" rel="noopener noreferrer">
                  {o.resultLink}
                </a>
              </dd>
            </div>
          )}
        </dl>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 24 }}>
          {o.status === "menunggu" && (
            <button className="btn btn-halo" disabled={busy} onClick={() => run(() => claim(o.id), `${o.id} diklaim, paket master prompt siap.`)}>
              <Go>Klaim order</Go>
            </button>
          )}
          {(o.status === "menunggu" || o.status === "diproses") && (
            <button
              className="btn btn-danger btn-noico"
              disabled={busy}
              onClick={() => run(() => fail(o.id), "Order ditandai gagal, kredit dikembalikan penuh.")}
            >
              Tandai gagal
            </button>
          )}
          {o.status === "selesai" && o.hasResult && (
            <a className="btn btn-ghost" href={`/orders/${o.id}/download`}>
              <Go>Unduh hasil MP4</Go>
            </a>
          )}
        </div>
      </div>

      {o.status === "diproses" && (
        <div style={{ marginTop: 56, display: "grid", gap: 40 }}>
          <div>
            <h2 className="h3" style={{ marginBottom: 10 }}>
              Paket master prompt
            </h2>
            <p className="muted" style={{ marginBottom: 18, maxWidth: "70ch" }}>
              Salin paket ini ke arena.ai. Order otomatis selesai begitu hasil render terupload memakai token sekali pakai di dalam paket
              {o.tokenExpires ? ` (kedaluwarsa ${fmtTime(o.tokenExpires)})` : ""}.
            </p>
            <textarea className="pkg" readOnly value={pkg || "Memuat paket dari server…"} id="pkg" />
            <p style={{ marginTop: 16 }}>
              <button
                className="btn btn-sm"
                disabled={!pkg}
                onClick={() => {
                  navigator.clipboard?.writeText(pkg);
                  toast("Paket tersalin ke clipboard.");
                }}
              >
                <Go>Salin paket</Go>
              </button>
            </p>
          </div>

          <div>
            <h2 className="h3" style={{ marginBottom: 10 }}>
              Atau tempel link hasil
            </h2>
            <p className="muted" style={{ marginBottom: 18 }}>
              Bila upload otomatis tidak bisa, pasang link hasil render di sini untuk menyelesaikan order.
            </p>
            <div className="field" style={{ maxWidth: 640 }}>
              <input className="input" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://…" inputMode="url" />
            </div>
            <button
              className="btn btn-ink"
              style={{ marginTop: 18 }}
              disabled={busy || !link.trim()}
              onClick={() => run(() => fallbackLink(o.id, link.trim()), "Link hasil terpasang, order selesai.")}
            >
              <Go>Pasang link &amp; tandai selesai</Go>
            </button>
          </div>
        </div>
      )}
    </Page>
  );
}

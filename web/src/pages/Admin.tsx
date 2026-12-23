import { useEffect, useState } from "react";
import { Link, navigate } from "../lib/router";
import { STATUS_CLASS, STATUS_LABEL, TEMPLATE_LABEL, fmtTime, useStore } from "../lib/store";
import type { Order } from "../lib/store";
import { useToast } from "../lib/toast";
import { Counter } from "../components/ui";
import { Page } from "../components/Layout";
import NotFound from "./NotFound";

export function AdminList() {
  const { user, orders: all } = useStore();
  if (!user) {
    navigate("/login");
    return null;
  }
  if (!user.isAdmin) return <NotFound code="403" text="Panel admin hanya untuk akun admin." />;
  const orders = [...all].sort((a, b) => a.createdAt - b.createdAt);
  const c = (s: Order["status"]) => orders.filter((o) => o.status === s).length;

  return (
    <Page>
      <div className="page-head">
        <div>
          <span className="kicker">Panel admin</span>
          <h1>Antrean order.</h1>
        </div>
        <span className="admin-tag">Admin</span>
      </div>
      <div className="admin-stats">
        {(
          [
            ["Menunggu", c("menunggu"), "var(--warn)"],
            ["Diproses", c("diproses"), "#8fa6ff"],
            ["Selesai", c("selesai"), "var(--lime)"],
            ["Gagal", c("gagal"), "var(--coral)"],
          ] as [string, number, string][]
        ).map(([l, n, col]) => (
          <div key={l} className="card stat spot">
            <span className="kicker" style={{ color: col }}>
              {l}
            </span>
            <b>
              <Counter to={n} duration={700} />
            </b>
          </div>
        ))}
      </div>
      {orders.length ? (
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
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <b>{o.id}</b>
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
                  <td className="acts">
                    <Link className="btn btn-sm btn-ghost" to={`/admin/order/${o.id}`}>
                      Detail
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="muted">Antrean kosong.</p>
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
          <Link to="/admin" className="kicker">
            ← Antrean
          </Link>
          <h1>{o.id}</h1>
        </div>
        <span className={`badge ${STATUS_CLASS[o.status]}`}>{STATUS_LABEL[o.status]}</span>
      </div>

      <div className="card">
        <dl className="dl-list">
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
            <dd style={{ maxWidth: "70%" }}>{o.topic}</dd>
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
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 20 }}>
          {o.status === "menunggu" && (
            <button className="btn" disabled={busy} onClick={() => run(() => claim(o.id), `${o.id} diklaim — paket master prompt siap.`)}>
              Klaim order
            </button>
          )}
          {(o.status === "menunggu" || o.status === "diproses") && (
            <button
              className="btn btn-coral"
              disabled={busy}
              onClick={() =>
                run(() => fail(o.id), o.voType === "tts" ? "Order ditandai gagal — kredit TTS dikembalikan." : "Order ditandai gagal.")
              }
            >
              Tandai gagal
            </button>
          )}
          {o.status === "selesai" && o.hasResult && (
            <a className="btn btn-ghost" href={`/orders/${o.id}/download`}>
              Unduh hasil MP4
            </a>
          )}
        </div>
      </div>

      {o.status === "diproses" && (
        <>
          <h2 className="sec">Paket master prompt</h2>
          <p className="muted">
            Salin paket ini ke arena.ai. Order otomatis selesai begitu hasil render terupload memakai token sekali pakai di dalam paket
            {o.tokenExpires ? ` (kedaluwarsa ${fmtTime(o.tokenExpires)})` : ""}.
          </p>
          <textarea className="pkg" readOnly value={pkg || "Memuat paket dari server…"} id="pkg" />
          <p style={{ marginTop: 14 }}>
            <button
              className="btn btn-sm"
              disabled={!pkg}
              onClick={() => {
                navigator.clipboard?.writeText(pkg);
                toast("Paket tersalin ke clipboard.");
              }}
            >
              Salin paket
            </button>
          </p>

          <h2 className="sec">Atau tempel link hasil</h2>
          <p className="muted">Bila upload otomatis tidak bisa, pasang link hasil render di sini untuk menyelesaikan order.</p>
          <div className="field">
            <input
              className="input"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://…"
              inputMode="url"
            />
          </div>
          <button
            className="btn btn-cobalt"
            disabled={busy || !link.trim()}
            onClick={() => run(() => fallbackLink(o.id, link.trim()), "Link hasil terpasang — order selesai ✓")}
          >
            Pasang link & tandai selesai
          </button>
        </>
      )}
    </Page>
  );
}

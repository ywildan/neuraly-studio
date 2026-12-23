import { Link } from "../lib/router";
import { Page } from "../components/Layout";
import { Cross, Go, Rings } from "../components/ui";

export default function NotFound({ code = "404", text = "Halaman yang kamu cari tidak ada." }: { code?: string; text?: string }) {
  return (
    <Page>
      <div className="nf">
        <Rings size={640} style={{ left: "50%", top: "50%", marginLeft: -320, marginTop: -320, color: "var(--blue-500)", opacity: 0.6 }} />
        <Cross style={{ left: "12%", top: 40 }} />
        <Cross style={{ right: "12%", bottom: 40 }} />
        <div className="eyebrow" style={{ marginBottom: 20 }}>
          Halaman tidak ditemukan
        </div>
        <div style={{ position: "relative" }}>
          <div className="code">{code}</div>
        </div>
        <p className="lead" style={{ margin: "24px auto 34px", textAlign: "center" }}>
          {text}
        </p>
        <Link className="btn btn-lg btn-halo" to="/">
          <Go>Kembali ke beranda</Go>
        </Link>
      </div>
    </Page>
  );
}

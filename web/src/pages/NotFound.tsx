import { Link } from "../lib/router";
import { Page } from "../components/Layout";

export default function NotFound({ code = "404", text = "Halaman yang kamu cari tidak ada." }: { code?: string; text?: string }) {
  return (
    <Page>
      <div style={{ textAlign: "center", padding: "40px 0" }}>
        <div className="err-code">
          {code}
          <span className="sticker" style={{ position: "absolute", right: "-4%", top: "4%", fontSize: "1rem" }}>
            Oops
          </span>
        </div>
        <p className="muted" style={{ maxWidth: "38ch", margin: "20px auto 26px", fontSize: "1.1rem" }}>
          {text}
        </p>
        <Link className="btn btn-lg" to="/">
          ← Kembali ke beranda
        </Link>
      </div>
    </Page>
  );
}

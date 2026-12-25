import { Link } from "../lib/router";
import { START_CREDITS } from "../lib/store";
import { Cross, Rings } from "../components/ui";

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="google-mark">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  );
}

export default function Auth() {
  const errorCode = new URLSearchParams(window.location.search).get("auth_error");
  const error =
    errorCode === "banned"
      ? "Akun ini diblokir dan tidak bisa masuk. Hubungi pengelola bila ini keliru."
      : errorCode === "rate_limited"
        ? "Terlalu banyak akun baru dari jaringan ini. Coba lagi nanti."
      : errorCode === "google_not_configured"
        ? "Login Google belum dikonfigurasi di server."
        : errorCode
        ? "Login Google gagal. Coba lagi sebentar."
        : "";

  return (
    <div className="auth">
      <aside className="auth-art">
        <Rings size={620} style={{ right: -220, top: -160, color: "#fff", opacity: 0.55 }} />
        <Rings size={320} style={{ left: -100, bottom: -120, color: "#fff", opacity: 0.4, animationDirection: "reverse" }} />
        <div className="mono">Gratis {START_CREDITS} kredit</div>
        <blockquote>
          Mulai dari <em>satu topik.</em>
        </blockquote>
        <div className="mono">Neuraly Studio · Edisi video pendek</div>
      </aside>

      <section className="auth-form">
        <div className="mesh" style={{ opacity: 0.8 }} />
        <Cross style={{ right: 36, top: 36 }} />
        <Cross style={{ left: 36, bottom: 36 }} />
        <div className="auth-panel">
          <span className="eyebrow">Masuk atau daftar</span>
          <h1>
            Satu akun, <em>langsung jalan.</em>
          </h1>
          <p className="lead" style={{ fontSize: 17, marginBottom: 28 }}>
            Gunakan akun Google untuk masuk. Akun baru otomatis dibuat dan langsung mendapat {START_CREDITS} kredit.
          </p>
          {error && <p className="err" style={{ marginBottom: 18 }}>{error}</p>}
          <a className="google-btn" href="/auth/google">
            <GoogleMark />
            <span>Lanjutkan dengan Google</span>
          </a>
          <p className="muted" style={{ marginTop: 20, fontSize: 14 }}>
            Kami hanya memakai nama, email, dan foto profil Google untuk akun Neuraly Studio. Dengan melanjutkan, kamu menyetujui{" "}
            <Link to="/syarat">Syarat &amp; Ketentuan</Link>.
          </p>
        </div>
      </section>
    </div>
  );
}

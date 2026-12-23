import { useState } from "react";
import type { FormEvent } from "react";
import { Link, navigate } from "../lib/router";
import { START_CREDITS, useStore } from "../lib/store";
import { useToast } from "../lib/toast";
import { Cross, Go, Rings } from "../components/ui";

export default function Auth({ mode }: { mode: "login" | "register" }) {
  const { login, register } = useStore();
  const toast = useToast();
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const isLogin = mode === "login";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setErr("");
    setBusy(true);
    const r = isLogin ? await login(u, p) : await register(u, p);
    setBusy(false);
    if (!r.ok) {
      setErr(r.error || "Gagal.");
      return;
    }
    toast(isLogin ? "Selamat datang kembali!" : `Akun dibuat — kamu dapat ${START_CREDITS} kredit.`);
    navigate(isLogin && r.admin ? "/admin" : "/dashboard");
  };

  return (
    <div className="auth">
      <aside className="auth-art">
        <Rings size={620} style={{ right: -220, top: -160, color: "#fff", opacity: 0.55 }} />
        <Rings size={320} style={{ left: -100, bottom: -120, color: "#fff", opacity: 0.4, animationDirection: "reverse" }} />
        <div className="mono">{isLogin ? "Selamat datang kembali" : `Gratis ${START_CREDITS} kredit`}</div>
        <blockquote>
          {isLogin ? (
            <>
              Lanjutkan <em>video-videomu</em> dari sini.
            </>
          ) : (
            <>
              Mulai dari <em>satu topik.</em>
            </>
          )}
        </blockquote>
        <div className="mono">Neuraly Studio · Edisi video pendek</div>
      </aside>

      <section className="auth-form">
        <div className="mesh" style={{ opacity: 0.8 }} />
        <Cross style={{ right: 36, top: 36 }} />
        <Cross style={{ left: 36, bottom: 36 }} />
        <form onSubmit={submit}>
          <span className="eyebrow">{isLogin ? "Masuk" : "Daftar"}</span>
          <h1>
            {isLogin ? (
              <>
                Balik lagi, <em>kreator.</em>
              </>
            ) : (
              <>
                Buat akun <em>barumu.</em>
              </>
            )}
          </h1>

          <div className="field">
            <label className="label" htmlFor="u">
              Username
            </label>
            <input id="u" className="input" value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" required />
          </div>
          <div className="field">
            <label className="label" htmlFor="p">
              Password {!isLogin && <small>min. 6 karakter</small>}
            </label>
            <input
              id="p"
              className="input"
              type="password"
              value={p}
              onChange={(e) => setP(e.target.value)}
              autoComplete={isLogin ? "current-password" : "new-password"}
              required
            />
          </div>
          {err && <p className="err">{err}</p>}

          <button className="btn btn-lg btn-block btn-halo" type="submit" style={{ marginTop: 30 }} disabled={busy}>
            <Go>{busy ? "Memproses…" : isLogin ? "Masuk" : `Daftar & dapat ${START_CREDITS} kredit`}</Go>
          </button>

          <p className="muted" style={{ marginTop: 24 }}>
            {isLogin ? "Belum punya akun? " : "Sudah punya akun? "}
            <Link className="link" to={isLogin ? "/register" : "/login"}>
              {isLogin ? "Daftar gratis" : "Masuk"}
            </Link>
          </p>
        </form>
      </section>
    </div>
  );
}

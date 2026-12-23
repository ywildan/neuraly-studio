import { useState } from "react";
import type { FormEvent } from "react";
import { Link, navigate } from "../lib/router";
import { START_CREDITS, useStore } from "../lib/store";
import { useToast } from "../lib/toast";
import { Arrow } from "../components/ui";

export default function Auth({ mode }: { mode: "login" | "register" }) {
  const { login, register } = useStore();
  const toast = useToast();
  const [u, setU] = useState("");
  const [p, setP] = useState("");
  const [err, setErr] = useState("");
  const isLogin = mode === "login";

  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const r = isLogin ? await login(u, p) : await register(u, p);
    setBusy(false);
    if (!r.ok) {
      setErr(r.error || "Gagal.");
      return;
    }
    toast(isLogin ? "Selamat datang kembali!" : `Akun dibuat — kamu dapat ${START_CREDITS} kredit 🎉`);
    navigate(isLogin && "admin" in r && r.admin ? "/admin" : "/dashboard");
  };

  return (
    <div className="container auth-wrap">
      <div className="hero-bg" style={{ opacity: 0.7 }} />
      <div className="blob b1" style={{ opacity: 0.3 }} />
      <form className="card auth-card" onSubmit={submit} style={{ animation: "pageIn .6s var(--ease) both" }}>
        <span className="sticker lime">{isLogin ? "Welcome back" : "Gratis"}</span>
        <span className="kicker">{isLogin ? "Balik lagi, kreator" : "Mulai gratis"}</span>
        <h1 className="h-md" style={{ margin: "10px 0 22px", fontSize: "2.4rem" }}>
          {isLogin ? "Masuk" : "Daftar"}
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
        {err && <p className="error-text">⚠ {err}</p>}

        <button className="btn btn-lg btn-block" type="submit" style={{ marginTop: 24 }} disabled={busy}>
          {isLogin ? "Masuk" : `Daftar & dapat ${START_CREDITS} kredit`} <Arrow />
        </button>

        <p className="muted" style={{ marginTop: 20 }}>
          {isLogin ? "Belum punya akun? " : "Sudah punya akun? "}
          <Link className="link" to={isLogin ? "/register" : "/login"}>
            {isLogin ? "Daftar" : "Masuk"}
          </Link>
        </p>

      </form>
    </div>
  );
}

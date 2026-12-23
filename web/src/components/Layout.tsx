import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, useRoute } from "../lib/router";
import { useStore } from "../lib/store";
import { useToast } from "../lib/toast";

export function Header() {
  const { user, logout } = useStore();
  const route = useRoute();
  const [open, setOpen] = useState(false);
  const toast = useToast();

  useEffect(() => setOpen(false), [route]);

  const cls = (p: string) => (route === p ? "active" : "");

  return (
    <header className="site-header">
      <div className="container bar">
        <Link to="/" className="logo">
          <span className="mk">N</span>
          <span>
            Neuraly<em>Studio</em>
          </span>
        </Link>
        <button className="btn btn-ghost btn-sm nav-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? "Tutup" : "Menu"}
        </button>
        <nav className={`nav ${open ? "open" : ""}`} aria-label="Navigasi utama">
          {user ? (
            <>
              <Link to="/dashboard" className={cls("/dashboard")}>
                Dashboard
              </Link>
              <Link to="/order/new" className={cls("/order/new")}>
                Order baru
              </Link>
              {user.isAdmin && (
                <Link to="/admin" className={route.startsWith("/admin") ? "active" : ""}>
                  Panel Admin
                </Link>
              )}
              <span className="pill-credit">
                <span className="coin">₭</span>
                {user.username} · {user.credits} kredit
              </span>
              <button
                className="navbtn"
                onClick={() => {
                  void logout();
                  toast("Kamu sudah keluar.", "info");
                  window.location.hash = "/";
                }}
              >
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className={cls("/login")}>
                Masuk
              </Link>
              <Link to="/register" className="btn btn-sm">
                Daftar gratis
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container foot">
        <div className="foot-big" aria-hidden="true">
          Neuraly
          <br />
          Studio
        </div>
        <div className="links">
          <Link to="/">Beranda</Link>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/order/new">Order baru</Link>
          <Link to="/admin">Panel admin</Link>
        </div>
        <p className="mono">© Neuraly Studio — video pendek untuk kanal apa pun, dikerjakan admin sesuai antrean. · v1.3</p>
      </div>
    </footer>
  );
}

/** progress scroll + glow kursor + spotlight kartu */
export function GlobalFx() {
  useEffect(() => {
    const root = document.documentElement;
    const onScroll = () => {
      const h = root.scrollHeight - window.innerHeight;
      root.style.setProperty("--p", String(h > 0 ? window.scrollY / h : 0));
    };
    const onMove = (e: PointerEvent) => {
      root.style.setProperty("--cx", e.clientX + "px");
      root.style.setProperty("--cy", e.clientY + "px");
      const spot = (e.target as HTMLElement | null)?.closest?.(".spot") as HTMLElement | null;
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty("--mx", e.clientX - r.left + "px");
        spot.style.setProperty("--my", e.clientY - r.top + "px");
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);
  return (
    <>
      <div className="progress-bar" aria-hidden="true" />
      <div className="cursor-glow" aria-hidden="true" />
    </>
  );
}

export function TopBanner() {
  return <div className="top-banner">Antrean dibuka — order dikerjakan admin sesuai urutan masuk</div>;
}

export function Page({ children, narrow = false }: { children: ReactNode; narrow?: boolean }) {
  return (
    <div className="container page" style={narrow ? { maxWidth: 820 } : undefined}>
      {children}
    </div>
  );
}

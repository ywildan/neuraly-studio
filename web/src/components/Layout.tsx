import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, navigate, scrollToId, useRoute } from "../lib/router";
import { useStore } from "../lib/store";
import { useToast } from "../lib/toast";
import { Go } from "./ui";

function goSection(id: string, route: string) {
  if (route !== "/") {
    navigate("/");
    setTimeout(() => scrollToId(id), 120);
  } else scrollToId(id);
}

export function Logo() {
  return (
    <Link to="/" className="logo" aria-label="Neuraly Studio — beranda">
      <span className="logo-mark">
        <i />
        <i />
      </span>
      <span className="logo-word">
        Neuraly<sup>Studio</sup>
      </span>
    </Link>
  );
}

export function Header() {
  const { user, logout } = useStore();
  const toast = useToast();
  const route = useRoute();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [p, setP] = useState(0);

  useEffect(() => setOpen(false), [route]);
  useEffect(() => {
    const f = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrolled(window.scrollY > 8);
      setP(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    f();
    window.addEventListener("scroll", f, { passive: true });
    window.addEventListener("resize", f);
    return () => {
      window.removeEventListener("scroll", f);
      window.removeEventListener("resize", f);
    };
  }, [route]);

  const doLogout = async () => {
    await logout();
    toast("Kamu sudah keluar.", "info");
    navigate("/");
  };

  const sections: [string, string][] = [
    ["how", "Cara kerja"],
    ["template", "Template"],
    ["harga", "Harga"],
    ["faq", "FAQ"],
  ];

  const links = user ? (
    <>
      <Link to="/dashboard" className={`text-btn ${route === "/dashboard" ? "on" : ""}`}>
        Dashboard
      </Link>
      <Link to="/order/new" className={`text-btn ${route === "/order/new" ? "on" : ""}`}>
        Order baru
      </Link>
      {user.isAdmin && (
        <Link to="/admin" className={`text-btn ${route.startsWith("/admin") ? "on" : ""}`}>
          Admin
        </Link>
      )}
    </>
  ) : (
    <>
      {sections.map(([id, l]) => (
        <button key={id} className="text-btn" onClick={() => goSection(id, route)}>
          {l}
        </button>
      ))}
    </>
  );

  return (
    <header className={`topbar ${scrolled ? "scrolled" : ""}`}>
      <div className="wrap nav">
        <Logo />
        <nav className="nav-links" aria-label="Utama">
          {links}
        </nav>
        <div className="nav-end">
          {user ? (
            <>
              <span className="credit-chip" title="Saldo kredit">
                <i />
                {user.credits} kredit
              </span>
              <button className="text-btn nav-links" onClick={doLogout}>
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-btn nav-links">
                Masuk
              </Link>
              <Link to="/register" className="btn btn-sm nav-links">
                <Go>Daftar gratis</Go>
              </Link>
            </>
          )}
          <button className={`burger ${open ? "open" : ""}`} onClick={() => setOpen((v) => !v)} aria-label="Menu" aria-expanded={open}>
            <span />
          </button>
        </div>
      </div>
      <div className={`mobile-menu ${open ? "open" : ""}`}>
        {user ? (
          <>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/order/new">Order baru</Link>
            {user.isAdmin && <Link to="/admin">Admin</Link>}
            <button onClick={doLogout}>Keluar</button>
          </>
        ) : (
          <>
            {sections.map(([id, l]) => (
              <button key={id} onClick={() => goSection(id, route)}>
                {l}
              </button>
            ))}
            <Link to="/login">Masuk</Link>
            <Link to="/register" className="btn">
              <Go>Daftar gratis</Go>
            </Link>
          </>
        )}
      </div>
      <div className="progress" style={{ ["--p" as string]: p }} />
    </header>
  );
}

export function Footer() {
  const { user } = useStore();
  const route = useRoute();
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <Logo />
            <p className="muted" style={{ marginTop: 18, maxWidth: "34ch" }}>
              Kirim topik, kami garap videonya sampai siap upload. Voice-over sendiri atau TTS, untuk kanal apa pun.
            </p>
          </div>
          <div>
            <h4>Jelajah</h4>
            <ul>
              <li>
                <button onClick={() => goSection("how", route)}>Cara kerja</button>
              </li>
              <li>
                <button onClick={() => goSection("template", route)}>Template</button>
              </li>
              <li>
                <button onClick={() => goSection("harga", route)}>Harga kredit</button>
              </li>
              <li>
                <button onClick={() => goSection("faq", route)}>FAQ</button>
              </li>
            </ul>
          </div>
          <div>
            <h4>Akun</h4>
            <ul>
              {user ? (
                <>
                  <li>
                    <Link to="/dashboard">Dashboard</Link>
                  </li>
                  <li>
                    <Link to="/order/new">Order baru</Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/login">Masuk</Link>
                  </li>
                  <li>
                    <Link to="/register">Daftar gratis</Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
        <div className="mega" aria-hidden="true">
          Neuraly
        </div>
        <div className="foot-base">
          <span>© {new Date().getFullYear()} Neuraly Studio</span>
          <span>neuraly.web.id</span>
          <span>v2.0 · Redesign</span>
        </div>
      </div>
    </footer>
  );
}

export function Page({ children }: { children: ReactNode }) {
  return (
    <div className="wrap page">
      <div className="page-bg" />
      {children}
    </div>
  );
}

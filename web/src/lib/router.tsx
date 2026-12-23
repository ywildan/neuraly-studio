import { useEffect, useState } from "react";
import type { AnchorHTMLAttributes, ReactNode } from "react";

export function getPath(): string {
  const h = window.location.hash.replace(/^#/, "");
  return h || "/";
}

export function navigate(to: string) {
  if (getPath() === to) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  window.location.hash = to;
}

export function useRoute(): string {
  const [path, setPath] = useState(getPath());
  useEffect(() => {
    const f = () => {
      setPath(getPath());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  return path;
}

export function Link({
  to,
  children,
  ...rest
}: { to: string; children: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a href={"#" + to} {...rest}>
      {children}
    </a>
  );
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

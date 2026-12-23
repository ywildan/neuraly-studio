import { createElement, useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";

/* ── icons ── */
export const ArrowSvg = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 10h12M11 5l5 5-5 5" />
  </svg>
);
export const BackArrow = () => (
  <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 10H4M9 5l-5 5 5 5" />
  </svg>
);
export const Diamond = () => (
  <svg viewBox="0 0 12 12" fill="currentColor">
    <path d="M6 0l1.4 4.6L12 6 7.4 7.4 6 12 4.6 7.4 0 6l4.6-1.4z" />
  </svg>
);
export const PlayIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
    <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
  </svg>
);
export const Icon = ({ d, size = 22 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
export const ICONS = {
  pen: "M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM14 6l4 4",
  mic: "M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM6 11a6 6 0 0 0 12 0M12 17v4",
  download: "M12 4v11m0 0l-4-4m4 4l4-4M5 20h14",
  film: "M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4",
  upload: "M12 16V5m0 0L8 9m4-4l4 4M5 19h14",
  headphones: "M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H5a1 1 0 0 1-1-1v-5zM20 14h-3v6h2a1 1 0 0 0 1-1v-5z",
  clock: "M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z",
  bolt: "M13 3L5 13h6l-1 8 8-10h-6l1-8z",
  layers: "M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5",
  plus: "M12 5v14M5 12h14",
} as const;

/* ── button label with sliding arrow ── */
export function Go({ children, icon = true }: { children: ReactNode; icon?: boolean }) {
  return (
    <>
      <span>{children}</span>
      {icon && (
        <span className="btn-ico" aria-hidden="true">
          <ArrowSvg />
          <ArrowSvg />
        </span>
      )}
    </>
  );
}

/* ── in-view hook / reveal ── */
export function useInView<T extends Element>(once = true) {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          if (once) io.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "0px 0px -5% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once]);
  return [ref, seen] as const;
}

export function Reveal({
  children,
  delay = 0,
  className = "",
  as = "div",
  style,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "article" | "li" | "p";
  style?: CSSProperties;
}) {
  const [ref, seen] = useInView<HTMLElement>();
  return createElement(
    as,
    { ref, className: `rv ${seen ? "in" : ""} ${className}`, style: { ...style, ["--rd" as string]: `${delay}ms` } },
    children,
  );
}

/* ── animated counter ── */
export function Counter({ to, duration = 1400, suffix = "" }: { to: number; duration?: number; suffix?: string }) {
  const [ref, seen] = useInView<HTMLSpanElement>();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!seen) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      setV(Math.round(to * (1 - Math.pow(1 - p, 4))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, to, duration]);
  return (
    <span ref={ref}>
      {v}
      {suffix}
    </span>
  );
}

/* ── ticker ── */
export function Ticker({ items }: { items: string[] }) {
  const row = (k: string) => (
    <div className="ticker-item" key={k} aria-hidden={k === "b"}>
      {items.map((t) => (
        <span key={t} style={{ display: "inline-flex", alignItems: "center", gap: 40 }}>
          {t}
          <Diamond />
        </span>
      ))}
    </div>
  );
  return (
    <div className="ticker" aria-label={items.join(", ")}>
      <div className="ticker-track">
        {row("a")}
        {row("b")}
      </div>
    </div>
  );
}

/* ── decorative ── */
export const Cross = ({ style }: { style?: CSSProperties }) => <span className="cross" style={style} aria-hidden="true" />;

export function Rings({ size = 520, style }: { size?: number; style?: CSSProperties }) {
  return (
    <svg className="rings" width={size} height={size} viewBox="0 0 200 200" fill="none" style={style} aria-hidden="true">
      <circle cx="100" cy="100" r="98" stroke="currentColor" strokeOpacity=".18" />
      <circle cx="100" cy="100" r="74" stroke="currentColor" strokeOpacity=".22" strokeDasharray="2 5" />
      <circle cx="100" cy="100" r="50" stroke="currentColor" strokeOpacity=".28" />
      <circle cx="100" cy="2" r="3.2" fill="currentColor" />
      <circle cx="26" cy="100" r="2.4" fill="currentColor" fillOpacity=".7" />
      <circle cx="150" cy="100" r="2.4" fill="currentColor" fillOpacity=".7" />
    </svg>
  );
}

export function Empty({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <div className="art">
        <Icon d={ICONS.film} size={34} />
      </div>
      <h3 className="h3" style={{ marginBottom: 8 }}>
        {title}
      </h3>
      <p className="muted" style={{ maxWidth: "36ch", margin: "0 auto 26px" }}>
        {text}
      </p>
      {children}
    </div>
  );
}

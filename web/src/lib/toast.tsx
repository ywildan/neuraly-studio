import { createContext, useCallback, useContext, useState } from "react";
import type { ReactNode } from "react";

type Kind = "ok" | "error" | "info";
interface T {
  id: number;
  msg: string;
  kind: Kind;
  out?: boolean;
}

const Ctx = createContext<(msg: string, kind?: Kind) => void>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<T[]>([]);

  const push = useCallback((msg: string, kind: Kind = "ok") => {
    const id = Date.now() + Math.random();
    setList((l) => [...l, { id, msg, kind }]);
    setTimeout(() => setList((l) => l.map((t) => (t.id === id ? { ...t, out: true } : t))), 3600);
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), 3950);
  }, []);

  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="toasts" aria-live="polite">
        {list.map((t) => (
          <div key={t.id} className={`toast ${t.kind} ${t.out ? "out" : ""}`}>
            <span className="ti">{t.kind === "error" ? "!" : t.kind === "info" ? "i" : "✓"}</span>
            <span>{t.msg}</span>
            <button onClick={() => setList((l) => l.filter((x) => x.id !== t.id))} aria-label="Tutup">
              ×
            </button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

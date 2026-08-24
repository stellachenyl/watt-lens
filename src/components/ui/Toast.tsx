"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

type ToastKind = "info" | "success" | "warning" | "critical";

interface ToastMessage {
  id: number;
  kind: ToastKind;
  title: string;
  body?: string;
}

interface ToastApi {
  toast: (kind: ToastKind, title: string, body?: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const KIND_STYLES: Record<ToastKind, string> = {
  info: "border-air/60",
  success: "border-normal/60",
  warning: "border-warning/60",
  critical: "border-critical/70 shadow-glowCritical",
};

const KIND_DOT: Record<ToastKind, string> = {
  info: "bg-air",
  success: "bg-normal",
  warning: "bg-warning",
  critical: "bg-critical",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const nextId = useRef(1);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const t of pending) clearTimeout(t);
    };
  }, []);

  const toast = useCallback((kind: ToastKind, title: string, body?: string) => {
    const id = nextId.current++;
    setToasts((prev) => [...prev.slice(-4), { id, kind, title, body }]);
    timers.current.push(
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 6000)
    );
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed bottom-12 right-4 z-50 flex w-80 flex-col gap-2">
        {toasts.map((t) => (
          <output
            key={t.id}
            className={`animate-slide-up pointer-events-auto flex gap-3 rounded-md border-l-4 bg-surface p-3 shadow-card ${KIND_STYLES[t.kind]}`}
          >
            <span aria-hidden className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${KIND_DOT[t.kind]}`} />
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-100">{t.title}</p>
              {t.body && <p className="mt-0.5 truncate font-mono text-xs text-muted">{t.body}</p>}
            </div>
          </output>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

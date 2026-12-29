"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";

export type ToastStatus = "success" | "error" | "warning" | "info";
export type ToastInput = { status: ToastStatus; title: string; description: string; duration?: number };
type ToastRecord = ToastInput & { id: number; leaving?: boolean };
type ToastContextValue = { toast: (input: ToastInput) => void; dismiss: (id: number) => void };
const ToastContext = createContext<ToastContextValue | null>(null);
const icons: Record<ToastStatus, string> = { success: "✓", error: "×", warning: "!", info: "i" };

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastRecord[]>([]);
  const dismiss = useCallback((id: number) => {
    setItems(current => current.map(item => item.id === id ? { ...item, leaving: true } : item));
    window.setTimeout(() => setItems(current => current.filter(item => item.id !== id)), 320);
  }, []);
  const toast = useCallback((input: ToastInput) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setItems(current => [...current.slice(-2), { ...input, id }]);
    const duration = input.duration ?? 4800;
    if (duration > 0) window.setTimeout(() => dismiss(id), duration);
  }, [dismiss]);
  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return <ToastContext.Provider value={value}>{children}<div className="toast-viewport" aria-live="polite" aria-relevant="additions text">{items.map(item => <article key={item.id} className={`toast-card toast-${item.status}${item.leaving ? " toast-leaving" : ""}`} role={item.status === "error" ? "alert" : "status"}><span className="toast-mark" aria-hidden="true">{icons[item.status]}</span><div className="toast-copy"><span className="toast-kicker">{item.status}</span><strong>{item.title}</strong><p>{item.description}</p></div><button className="toast-close" onClick={() => dismiss(item.id)} aria-label="Dismiss notification">×</button><span className="toast-shimmer" aria-hidden="true"/></article>)}</div></ToastContext.Provider>;
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context.toast;
}

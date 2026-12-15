"use client";
import { clsx } from "clsx";
import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";

export function Card({ className, children, title, action }: { className?: string; children: ReactNode; title?: ReactNode; action?: ReactNode }) {
  return (
    <section className={clsx("card", className)}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-base font-semibold text-navy-900">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, hint, tone = "navy", icon }: { label: string; value: ReactNode; hint?: ReactNode; tone?: "navy" | "emerald" | "rose" | "gold"; icon?: ReactNode }) {
  const tones = {
    navy: "bg-navy-50 text-navy-700",
    emerald: "bg-emerald-50 text-emerald-700",
    rose: "bg-rose-50 text-rose-700",
    gold: "bg-gold-50 text-gold-700",
  };
  return (
    <div className="card flex items-start gap-3 p-4">
      {icon && <div className={clsx("rounded-xl p-2.5", tones[tone])}>{icon}</div>}
      <div className="min-w-0">
        <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</div>
        <div className="mt-1 truncate text-xl font-bold text-navy-900">{value}</div>
        {hint && <div className="mt-0.5 text-xs text-slate-500">{hint}</div>}
      </div>
    </div>
  );
}

export function Field({ label, children, hint, className }: { label: string; children: ReactNode; hint?: ReactNode; className?: string }) {
  return (
    <label className={clsx("block", className)}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy-950/50 p-0 sm:items-center sm:p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className={clsx("max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl", wide ? "sm:max-w-3xl" : "sm:max-w-lg")} onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-navy-900">{title}</h3>
          <button className="btn-ghost btn-sm" onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">{children}</div>;
}

export function Progress({ value, tone = "emerald" }: { value: number; tone?: "emerald" | "gold" | "rose" }) {
  const v = Math.max(0, Math.min(100, value));
  const c = { emerald: "bg-emerald-500", gold: "bg-gold-500", rose: "bg-rose-500" }[tone];
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100}>
      <div className={clsx("h-full rounded-full transition-all", c)} style={{ width: `${v}%` }} />
    </div>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="-mx-1 mb-5 flex gap-1 overflow-x-auto px-1 pb-1">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={clsx("whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-semibold transition", value === t.id ? "bg-navy-800 text-white" : "bg-white text-navy-700 ring-1 ring-slate-200 hover:bg-slate-50")}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Explain({ title = "Como funciona", children }: { title?: string; children: ReactNode }) {
  return (
    <details className="group mt-4 rounded-xl border border-gold-200 bg-gold-50/60 p-3 text-sm text-navy-800">
      <summary className="cursor-pointer select-none font-semibold text-gold-700">{title}</summary>
      <div className="mt-2 space-y-1.5 leading-6">{children}</div>
    </details>
  );
}

export function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "warn" | "error" | "success" }) {
  const c = {
    info: "border-navy-200 bg-navy-50 text-navy-800",
    warn: "border-gold-300 bg-gold-50 text-gold-700",
    error: "border-rose-200 bg-rose-50 text-rose-700",
    success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  }[tone];
  return <div className={clsx("rounded-xl border px-4 py-3 text-sm", c)}>{children}</div>;
}

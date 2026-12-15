"use client";
import { ChevronLeft, ChevronRight, Lightbulb } from "lucide-react";

export function MonthPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [y, m] = value.split("-").map(Number);
  const shift = (d: number) => {
    const dt = new Date(y, m - 1 + d, 1);
    onChange(`${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`);
  };
  const label = new Date(y, m - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  return (
    <div className="inline-flex items-center rounded-xl bg-white ring-1 ring-slate-200">
      <button className="p-2 hover:bg-slate-50" onClick={() => shift(-1)} aria-label="Mês anterior"><ChevronLeft size={18} /></button>
      <span className="min-w-36 px-2 text-center text-sm font-semibold capitalize">{label}</span>
      <button className="p-2 hover:bg-slate-50" onClick={() => shift(1)} aria-label="Próximo mês"><ChevronRight size={18} /></button>
    </div>
  );
}

export function Guide({ title = "Passo a passo", steps }: { title?: string; steps: React.ReactNode[] }) {
  return (
    <details className="card border-gold-200 bg-gradient-to-br from-white to-gold-50/40 p-4">
      <summary className="flex cursor-pointer select-none items-center gap-2 text-sm font-semibold text-navy-800">
        <Lightbulb size={18} className="text-gold-500" /> {title}
      </summary>
      <ol className="mt-3 space-y-2 text-sm text-slate-700">
        {steps.map((s, i) => (
          <li key={i} className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-800 text-xs font-bold text-gold-300">{i + 1}</span>
            <span className="pt-0.5">{s}</span>
          </li>
        ))}
      </ol>
    </details>
  );
}

/** Lê um formulário para objeto, convertendo strings vazias em undefined. */
export function formToObject(form: HTMLFormElement) {
  const fd = new FormData(form);
  const o: Record<string, string> = {};
  fd.forEach((v, k) => {
    if (typeof v === "string" && v !== "") o[k] = v;
  });
  return o;
}

export function MoneyInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input type="number" step="0.01" min="0" inputMode="decimal" className="input" {...props} />;
}

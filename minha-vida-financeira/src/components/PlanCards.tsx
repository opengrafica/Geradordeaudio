import Link from "next/link";
import { Check, Crown } from "lucide-react";
import { clsx } from "clsx";
import { prisma } from "@/lib/db";
import { brl } from "@/lib/finance";

export async function PlanCards({ cta = "/checkout" }: { cta?: string }) {
  const plans = await prisma.plan.findMany({ where: { active: true }, orderBy: { months: "asc" } });
  const monthly = plans.find((p) => p.months === 1);
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {plans.map((p) => {
        const perMonth = p.priceCents / 100 / p.months;
        const saving = monthly && p.months > 1 ? 1 - perMonth / (monthly.priceCents / 100) : 0;
        return (
          <div key={p.id} className={clsx("relative flex flex-col rounded-2xl border bg-white p-6 shadow-card", p.highlight ? "border-gold-400 ring-2 ring-gold-400" : "border-slate-200")}>
            {p.highlight && (
              <span className="absolute -top-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-gold-500 px-3 py-1 text-xs font-bold text-navy-950">
                <Crown size={14} /> Mais escolhido
              </span>
            )}
            <h3 className="text-lg font-bold text-navy-900">{p.name}</h3>
            <p className="mt-1 min-h-[40px] text-sm text-slate-500">{p.description}</p>
            <div className="mt-4">
              <span className="text-4xl font-extrabold text-navy-900">{brl(p.priceCents / 100)}</span>
              <span className="text-sm text-slate-500"> /{p.months === 1 ? "mês" : `${p.months} meses`}</span>
            </div>
            <div className="mt-1 h-5 text-sm text-emerald-700">
              {p.months > 1 && <>equivale a {brl(perMonth)}/mês{saving > 0.01 && ` · economize ${Math.round(saving * 100)}%`}</>}
            </div>
            <ul className="my-6 flex-1 space-y-2.5 text-sm text-slate-700">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2"><Check size={18} className="shrink-0 text-emerald-600" />{f}</li>
              ))}
            </ul>
            <Link href={`${cta}/${p.slug}`} className={p.highlight ? "btn-gold" : "btn-navy"}>Assinar {p.name.toLowerCase()}</Link>
          </div>
        );
      })}
    </div>
  );
}

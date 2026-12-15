"use client";
import { useMemo, useState } from "react";
import { Flame, Save, Wand2 } from "lucide-react";
import { api, monthKey, refresh, useData } from "@/lib/client";
import { brl } from "@/lib/finance";
import { EXPENSE_CATEGORIES } from "@/lib/constants";
import { findWaste } from "@/lib/insights";
import { Card, Empty, Notice, Progress, Stat } from "@/components/ui";
import { Guide, MonthPicker } from "@/components/common";
import type { Tx } from "@/lib/types";

interface Budget { id: string; month: string; category: string; amount: number }

const NEEDS = ["Moradia", "Mercado", "Alimentação", "Transporte", "Saúde", "Educação", "Contas (água, luz, internet)", "Dívidas e juros"];

export default function Planejamento() {
  const [month, setMonth] = useState(monthKey());
  const { rows: txs } = useData<Tx>("transactions", `month=${month}`);
  const { rows: budgets } = useData<Budget>("budgets", `month=${month}`);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");

  const income = txs.filter((t) => t.type === "INCOME").reduce((s, t) => s + t.amount, 0);
  const spent = useMemo(() => {
    const m: Record<string, number> = {};
    for (const t of txs) if (t.type === "EXPENSE") m[t.category] = (m[t.category] ?? 0) + t.amount;
    return m;
  }, [txs]);
  const planned: Record<string, number> = Object.fromEntries(budgets.map((b) => [b.category, b.amount]));
  const value = (c: string) => (draft[c] !== undefined ? draft[c] : planned[c] !== undefined ? String(planned[c]) : "");
  const totalPlanned = EXPENSE_CATEGORIES.reduce((s, c) => s + (Number(value(c)) || 0), 0);
  const totalSpent = Object.values(spent).reduce((s, v) => s + v, 0);
  const insights = findWaste(txs, planned);

  async function saveAll() {
    const entries = Object.entries(draft).filter(([, v]) => v !== "");
    for (const [category, amount] of entries) await api("/api/data/budgets", { method: "POST", body: { month, category, amount: Number(amount) } });
    setDraft({});
    refresh("budgets");
    setMsg(`Planejamento de ${entries.length} categoria(s) salvo.`);
  }
  function suggest() {
    if (!income) return setMsg("Cadastre suas receitas do mês para gerar uma sugestão automática.");
    const needsCats = EXPENSE_CATEGORIES.filter((c) => NEEDS.includes(c));
    const wantsCats = EXPENSE_CATEGORIES.filter((c) => !NEEDS.includes(c) && c !== "Outros");
    const needSpent = needsCats.reduce((s, c) => s + (spent[c] ?? 0), 0) || 1;
    const wantSpent = wantsCats.reduce((s, c) => s + (spent[c] ?? 0), 0) || 1;
    const d: Record<string, string> = {};
    for (const c of needsCats) d[c] = ((income * 0.5 * ((spent[c] ?? 0) || needSpent / needsCats.length)) / needSpent).toFixed(0);
    for (const c of wantsCats) d[c] = ((income * 0.3 * ((spent[c] ?? 0) || wantSpent / wantsCats.length)) / wantSpent).toFixed(0);
    setDraft(d);
    setMsg("Sugestão 50-30-20 gerada com base nos seus gastos. Ajuste e clique em Salvar.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Planejamento mensal</h1>
          <p className="text-sm text-slate-500">Defina limites por categoria e descubra onde está o desperdício.</p>
        </div>
        <MonthPicker value={month} onChange={(m) => { setMonth(m); setDraft({}); }} />
      </div>
      <Guide
        steps={[
          "Cadastre as receitas do mês em Lançamentos.",
          <>Clique em <strong>Sugerir 50-30-20</strong>: 50% da renda para necessidades, 30% para desejos e 20% para o futuro.</>,
          "Ajuste os valores de cada categoria e clique em Salvar planejamento.",
          "Durante o mês, acompanhe as barras: verde = dentro do planejado, dourado = perto do limite, vermelho = estourou.",
          "Confira a análise de desperdícios ao lado e aplique as sugestões.",
        ]}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Receitas do mês" value={brl(income)} tone="emerald" />
        <Stat label="Planejado para gastar" value={brl(totalPlanned)} hint={income ? `Sobra planejada: ${brl(income - totalPlanned)}` : undefined} tone="navy" />
        <Stat label="Gasto até agora" value={brl(totalSpent)} hint={totalPlanned ? `${Math.round((totalSpent / totalPlanned) * 100)}% do planejado` : undefined} tone="gold" />
      </div>
      {msg && <Notice tone="info">{msg}</Notice>}
      <div className="grid gap-6 xl:grid-cols-5">
        <Card
          title="Orçamento por categoria"
          className="xl:col-span-3"
          action={
            <div className="flex gap-2">
              <button className="btn-outline btn-sm" onClick={suggest}><Wand2 size={14} /> Sugerir 50-30-20</button>
              <button className="btn-primary btn-sm" onClick={saveAll} disabled={!Object.keys(draft).length}><Save size={14} /> Salvar</button>
            </div>
          }
        >
          <ul className="space-y-4">
            {EXPENSE_CATEGORIES.map((c) => {
              const p = Number(value(c)) || 0;
              const s = spent[c] ?? 0;
              const ratio = p ? (s / p) * 100 : s ? 100 : 0;
              return (
                <li key={c} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1">
                  <div className="text-sm font-medium text-navy-900">{c}</div>
                  <input
                    type="number" min={0} step="10" inputMode="decimal" aria-label={`Limite para ${c}`}
                    className="input w-28 py-1.5 text-right" placeholder="Limite" value={value(c)}
                    onChange={(e) => setDraft({ ...draft, [c]: e.target.value })}
                  />
                  <div className="col-span-2">
                    <Progress value={ratio} tone={ratio > 100 ? "rose" : ratio > 85 ? "gold" : "emerald"} />
                    <div className="mt-0.5 text-xs text-slate-500">Gasto {brl(s)}{p ? ` de ${brl(p)}` : ""}{p && s > p ? ` · excedeu ${brl(s - p)}` : ""}</div>
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>
        <Card title={<span className="flex items-center gap-2"><Flame size={18} className="text-gold-500" /> Desperdícios identificados</span>} className="xl:col-span-2">
          {insights.length === 0 ? (
            <Empty>Nenhum desperdício relevante identificado neste mês. Continue registrando seus gastos!</Empty>
          ) : (
            <>
              <p className="mb-3 text-sm text-slate-600">Economia potencial estimada: <strong className="text-emerald-700">{brl(insights.reduce((s, i) => s + i.potential, 0))}/mês</strong></p>
              <ul className="space-y-3">
                {insights.map((i) => (
                  <li key={i.title} className="rounded-xl border border-slate-200 p-3">
                    <div className="flex items-center gap-2">
                      <span className={`badge ${i.level === "alta" ? "bg-rose-100 text-rose-700" : i.level === "media" ? "bg-gold-100 text-gold-700" : "bg-slate-100 text-slate-600"}`}>Prioridade {i.level}</span>
                    </div>
                    <div className="mt-1.5 font-semibold text-navy-900">{i.title}</div>
                    <div className="text-sm text-slate-600">{i.detail}</div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

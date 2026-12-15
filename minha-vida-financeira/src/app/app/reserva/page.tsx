"use client";
import { useEffect, useMemo, useState } from "react";
import { ExternalLink, PiggyBank, Save } from "lucide-react";
import { api, refresh, saveSimulation, useData } from "@/lib/client";
import { brl, emergencyPlan, fmtMonths } from "@/lib/finance";
import { Card, Explain, Field, Notice, Progress, Stat } from "@/components/ui";
import { Guide, MoneyInput } from "@/components/common";
import type { Tx } from "@/lib/types";

interface Goal { id: string; name: string; type: string; targetAmount: number; currentAmount: number; targetDate: string; annualRate: number }

const SOURCES = [
  ["Tesouro Direto — Tesouro Selic", "https://www.tesourodireto.com.br", "Títulos públicos; entenda liquidez, taxas e tributação."],
  ["FGC — Fundo Garantidor de Créditos", "https://www.fgc.org.br", "Como funciona a garantia de CDB, LCI, LCA e poupança."],
  ["Banco Central — Cidadania Financeira", "https://www.bcb.gov.br/cidadaniafinanceira", "Cadernos gratuitos sobre orçamento, crédito e investimentos."],
  ["Portal do Investidor (CVM)", "https://www.gov.br/investidor", "Educação financeira e consulta de instituições autorizadas."],
  ["ANBIMA — Como Investir", "https://comoinvestir.anbima.com.br", "Guias sobre fundos, renda fixa e perfil de investidor."],
  ["B3 — Hub de Educação", "https://edu.b3.com.br", "Cursos gratuitos sobre investimentos."],
];

export default function Reserva() {
  const from = useMemo(() => {
    const d = new Date();
    return new Date(Date.UTC(d.getFullYear(), d.getMonth() - 3, 1)).toISOString().slice(0, 10);
  }, []);
  const { rows: txs } = useData<Tx>("transactions", `from=${from}`);
  const { rows: goals } = useData<Goal>("goals");
  const reserveGoal = goals.find((g) => g.type === "EMERGENCY");

  // custo de vida = média das despesas dos 3 meses completos anteriores (ou do mês atual)
  const avgCost = useMemo(() => {
    const byMonth: Record<string, number> = {};
    for (const t of txs) if (t.type === "EXPENSE") byMonth[t.date.slice(0, 7)] = (byMonth[t.date.slice(0, 7)] ?? 0) + t.amount;
    const vals = Object.values(byMonth);
    return vals.length ? vals.reduce((s, v) => s + v, 0) / vals.length : 0;
  }, [txs]);

  const [cost, setCost] = useState("");
  const [current, setCurrent] = useState("");
  const [saving, setSaving] = useState("500");
  const [rate, setRate] = useState("10");
  const [months, setMonths] = useState(6);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!cost && avgCost) setCost(avgCost.toFixed(2));
  }, [avgCost, cost]);
  useEffect(() => {
    if (reserveGoal && !current) setCurrent(String(reserveGoal.currentAmount));
  }, [reserveGoal, current]);

  const plan = emergencyPlan(Number(cost) || 0, Number(current) || 0, Number(saving) || 0, Number(rate) || 0);
  const chosen = plan.find((p) => p.coverageMonths === months)!;

  async function saveGoal() {
    const monthsNeeded = Number.isFinite(chosen.monthsToGoal) ? chosen.monthsToGoal : 24;
    const d = new Date();
    d.setMonth(d.getMonth() + Math.max(1, monthsNeeded));
    const body = { name: `Reserva de emergência (${months} meses)`, type: "EMERGENCY", targetAmount: chosen.target, currentAmount: Number(current) || 0, targetDate: d.toISOString().slice(0, 10), annualRate: Number(rate) || 0 };
    if (reserveGoal) await api(`/api/data/goals/${reserveGoal.id}`, { method: "PATCH", body });
    else await api("/api/data/goals", { method: "POST", body });
    await saveSimulation("reserva", `Reserva de ${months} meses`, { cost: Number(cost), current: Number(current), saving: Number(saving), rate: Number(rate) }, { plan });
    refresh("goals");
    setMsg("Meta de reserva salva! Acompanhe em Metas e no Painel.");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Reserva de emergência</h1>
        <p className="text-sm text-slate-500">Sua proteção contra imprevistos — o alicerce de toda a vida financeira.</p>
      </div>
      <Guide
        steps={[
          "Confira o custo de vida mensal: calculamos a média das suas despesas dos últimos meses (você pode ajustar).",
          "Informe quanto já tem guardado e quanto consegue guardar por mês.",
          "Escolha a cobertura: 3 meses (renda muito estável), 6 meses (CLT) ou 12 meses (autônomos/renda variável).",
          "Salve como meta e atualize o valor guardado todo mês em Metas.",
        ]}
      />
      <div className="grid gap-6 xl:grid-cols-3">
        <Card title="Seus dados" className="xl:col-span-1">
          <div className="space-y-4">
            <Field label="Custo de vida mensal (R$)" hint={avgCost ? `Média das suas despesas recentes: ${brl(avgCost)}` : "Cadastre despesas em Lançamentos para cálculo automático"}><MoneyInput value={cost} onChange={(e) => setCost(e.target.value)} /></Field>
            <Field label="Já tenho guardado (R$)"><MoneyInput value={current} onChange={(e) => setCurrent(e.target.value)} /></Field>
            <Field label="Consigo guardar por mês (R$)"><MoneyInput value={saving} onChange={(e) => setSaving(e.target.value)} /></Field>
            <Field label="Rendimento anual estimado (%)" hint="Premissa editável. Use a taxa atual de uma aplicação de baixo risco e liquidez diária."><input className="input" type="number" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} /></Field>
          </div>
        </Card>
        <div className="space-y-6 xl:col-span-2">
          <div className="grid gap-4 sm:grid-cols-3">
            {plan.map((p) => (
              <button key={p.coverageMonths} onClick={() => setMonths(p.coverageMonths)} className={`card text-left transition ${months === p.coverageMonths ? "ring-2 ring-emerald-500" : "hover:shadow-lg"}`}>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{p.coverageMonths} meses</div>
                <div className="mt-1 text-xl font-bold">{brl(p.target)}</div>
                <div className="mt-1 text-xs text-slate-500">{p.remaining ? `Faltam ${brl(p.remaining)}` : "Meta atingida! 🎉"}</div>
                <div className="mt-1 text-xs font-semibold text-emerald-700">{p.remaining ? `em ${fmtMonths(p.monthsToGoal)}` : ""}</div>
              </button>
            ))}
          </div>
          <Card title={`Meta escolhida: ${months} meses de despesas`}>
            <div className="mb-2 flex justify-between text-sm"><span>{brl(Number(current) || 0)} guardados</span><span className="font-semibold">{brl(chosen.target)}</span></div>
            <Progress value={chosen.target ? ((Number(current) || 0) / chosen.target) * 100 : 0} />
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <Stat label="Tempo para a meta" value={chosen.remaining ? fmtMonths(chosen.monthsToGoal) : "Concluída"} hint={`guardando ${brl(Number(saving) || 0)}/mês`} tone="emerald" />
              <Stat label="Para chegar em 12 meses" value={brl(chosen.requiredIn12)} hint="por mês" tone="gold" />
              <Stat label="Para chegar em 24 meses" value={brl(chosen.requiredIn24)} hint="por mês" tone="navy" />
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button className="btn-primary" onClick={saveGoal} disabled={!chosen.target}><Save size={16} /> {reserveGoal ? "Atualizar meta de reserva" : "Criar meta de reserva"}</button>
              {msg && <span className="text-sm text-emerald-700">{msg}</span>}
            </div>
            <Explain>
              <p><strong>Meta</strong> = custo de vida × meses de cobertura = {brl(Number(cost) || 0)} × {months} = {brl(chosen.target)}.</p>
              <p><strong>Tempo</strong>: n = ln((Meta × i + Aporte) ÷ (Guardado × i + Aporte)) ÷ ln(1 + i), com i = taxa mensal equivalente a {rate}% ao ano.</p>
              <p><strong>Aporte necessário</strong> em n meses: PMT = (Meta − Guardado × (1+i)ⁿ) × i ÷ ((1+i)ⁿ − 1).</p>
              <p>O rendimento é uma estimativa, sem garantia. Para a reserva, priorize segurança e liquidez acima da rentabilidade.</p>
            </Explain>
          </Card>
        </div>
      </div>
      <Card title={<span className="flex items-center gap-2"><PiggyBank size={18} className="text-gold-500" /> Onde estudar opções de baixo risco e alta liquidez</span>}>
        <Notice tone="info">
          A reserva deve ficar em aplicações de <strong>baixo risco</strong> e <strong>liquidez diária</strong>. Estude as opções nas fontes oficiais abaixo e compare custos, garantias e prazos de resgate. Esta plataforma não indica produtos específicos.
        </Notice>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SOURCES.map(([name, url, d]) => (
            <li key={url}>
              <a href={url} target="_blank" rel="noopener noreferrer" className="block h-full rounded-xl border border-slate-200 p-4 transition hover:border-emerald-400 hover:shadow-card">
                <div className="flex items-center gap-1.5 font-semibold text-navy-900">{name} <ExternalLink size={14} className="text-slate-400" /></div>
                <div className="mt-1 text-sm text-slate-600">{d}</div>
              </a>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

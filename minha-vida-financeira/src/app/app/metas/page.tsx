"use client";
import { useState } from "react";
import { Car, Home, Pencil, PiggyBank, Plane, Plus, Target, Trash2, TrendingUp, Wallet, HandCoins, Crown, Sparkles } from "lucide-react";
import { api, fmtDate, refresh, toDateInput, useData } from "@/lib/client";
import { annualToMonthly, brl, fmtMonths, monthsToReach, requiredMonthly } from "@/lib/finance";
import { GOAL_TYPES } from "@/lib/constants";
import { Card, Empty, Explain, Field, Modal, Notice, Progress } from "@/components/ui";
import { Guide, MoneyInput, formToObject } from "@/components/common";

interface Goal { id: string; name: string; type: string; targetAmount: number; currentAmount: number; targetDate: string; annualRate: number }
const ICONS: Record<string, typeof Target> = { HOUSE: Home, CAR: Car, TRAVEL: Plane, DEBT: HandCoins, SAVINGS: Wallet, WEALTH: TrendingUp, FREEDOM: Crown, EMERGENCY: PiggyBank, OTHER: Sparkles };

function monthsUntil(date: string) {
  const d = new Date(date);
  const now = new Date();
  return Math.max(0, (d.getUTCFullYear() - now.getFullYear()) * 12 + d.getUTCMonth() - now.getMonth());
}

export default function Metas() {
  const { rows } = useData<Goal>("goals");
  const [edit, setEdit] = useState<Partial<Goal> | null>(null);
  const [deposit, setDeposit] = useState<Goal | null>(null);
  const [error, setError] = useState("");
  const [fi, setFi] = useState({ cost: "4000", rate: "4" });

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = formToObject(e.currentTarget);
    try {
      if (edit?.id) await api(`/api/data/goals/${edit.id}`, { method: "PATCH", body });
      else await api("/api/data/goals", { method: "POST", body });
      setEdit(null);
      refresh("goals");
    } catch (err) {
      setError((err as Error).message);
    }
  }
  async function addDeposit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = Number(new FormData(e.currentTarget).get("value"));
    if (!deposit || !v) return;
    await api(`/api/data/goals/${deposit.id}`, { method: "PATCH", body: { currentAmount: Math.max(0, deposit.currentAmount + v) } });
    setDeposit(null);
    refresh("goals");
  }
  async function remove(id: string) {
    if (!confirm("Excluir esta meta?")) return;
    await api(`/api/data/goals/${id}`, { method: "DELETE" });
    refresh("goals");
  }
  const fiTarget = ((Number(fi.cost) || 0) * 12) / ((Number(fi.rate) || 4) / 100);
  const d10 = new Date();
  d10.setFullYear(d10.getFullYear() + 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Metas financeiras</h1>
          <p className="text-sm text-slate-500">Transforme sonhos em números: saiba exatamente quanto guardar por mês.</p>
        </div>
        <button className="btn-primary" onClick={() => { setError(""); setEdit({ type: "SAVINGS", annualRate: 10, targetDate: d10.toISOString() }); }}><Plus size={16} /> Nova meta</button>
      </div>
      <Guide
        steps={[
          "Crie uma meta escolhendo o tipo (casa, carro, viagem, independência...), o valor e a data desejada.",
          "Informe quanto já tem guardado e uma rentabilidade anual estimada (use 0 para dinheiro parado).",
          "A plataforma calcula quanto guardar por mês para chegar no prazo.",
          "Sempre que guardar dinheiro, clique em “+ Depositar” para atualizar o progresso.",
        ]}
      />
      {rows.length === 0 ? (
        <Card><Empty>Nenhuma meta ainda. Que tal começar pela reserva de emergência?</Empty></Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((g) => {
            const Icon = ICONS[g.type] ?? Target;
            const n = monthsUntil(g.targetDate);
            const im = annualToMonthly(g.annualRate);
            const pmt = requiredMonthly(g.targetAmount, g.currentAmount, im, n);
            const pct = g.targetAmount ? (g.currentAmount / g.targetAmount) * 100 : 0;
            const done = g.currentAmount >= g.targetAmount;
            return (
              <Card key={g.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-gold-50 p-2.5 text-gold-600"><Icon size={22} /></div>
                    <div>
                      <div className="font-bold text-navy-900">{g.name}</div>
                      <div className="text-xs text-slate-500">{GOAL_TYPES[g.type] ?? g.type} · até {fmtDate(g.targetDate)}</div>
                    </div>
                  </div>
                  <div className="flex">
                    <button className="btn-ghost btn-sm" onClick={() => setEdit(g)} aria-label="Editar"><Pencil size={15} /></button>
                    <button className="btn-ghost btn-sm text-rose-600" onClick={() => remove(g.id)} aria-label="Excluir"><Trash2 size={15} /></button>
                  </div>
                </div>
                <div className="mt-4 flex items-end justify-between text-sm">
                  <span className="text-2xl font-bold">{brl(g.currentAmount)}</span>
                  <span className="text-slate-500">de {brl(g.targetAmount)}</span>
                </div>
                <div className="mt-2"><Progress value={pct} tone={done ? "emerald" : "gold"} /></div>
                <div className="mt-1 text-xs text-slate-500">{pct.toFixed(0)}% concluído</div>
                <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm">
                  {done ? (
                    <span className="font-semibold text-emerald-700">🎉 Meta alcançada!</span>
                  ) : n === 0 ? (
                    <span className="text-rose-700">Prazo encerrado. Edite a data para recalcular.</span>
                  ) : (
                    <>Guarde <strong className="text-emerald-700">{brl(pmt)}/mês</strong> por {fmtMonths(n)} {g.annualRate > 0 && <span className="text-slate-500">(rendendo {g.annualRate}% a.a.)</span>}</>
                  )}
                </div>
                {!done && <button className="btn-outline mt-3 w-full" onClick={() => setDeposit(g)}>+ Depositar</button>}
              </Card>
            );
          })}
        </div>
      )}

      <Card title="Calculadora de independência financeira">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Custo de vida mensal desejado (R$)"><MoneyInput value={fi.cost} onChange={(e) => setFi({ ...fi, cost: e.target.value })} /></Field>
          <Field label="Taxa de retirada anual (%)" hint="Referência comum: 3% a 4%"><input className="input" type="number" step="0.1" value={fi.rate} onChange={(e) => setFi({ ...fi, rate: e.target.value })} /></Field>
          <div className="flex items-end">
            <button className="btn-gold w-full" onClick={() => setEdit({ name: "Independência financeira", type: "FREEDOM", targetAmount: Math.round(fiTarget), currentAmount: 0, annualRate: 5, targetDate: new Date(new Date().getFullYear() + 20, 0, 1).toISOString() })}>Criar meta de {brl(fiTarget)}</button>
          </div>
        </div>
        <Explain>
          <p>Patrimônio necessário ≈ custo de vida anual ÷ taxa de retirada = {brl((Number(fi.cost) || 0) * 12)} ÷ {fi.rate}% = <strong>{brl(fiTarget)}</strong>.</p>
          <p>Use uma rentabilidade <strong>real</strong> (acima da inflação) na meta para que o valor fique em dinheiro de hoje. Referência educacional, não garantia.</p>
          {Number(fi.cost) > 0 && <p>Exemplo: investindo {brl(2000)}/mês a 5% a.a. real, você chegaria lá em {fmtMonths(monthsToReach(fiTarget, 0, 2000, annualToMonthly(5)))}.</p>}
        </Explain>
      </Card>

      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Editar meta" : "Nova meta"}>
        {edit && (
          <form onSubmit={save} className="space-y-4">
            {error && <Notice tone="error">{error}</Notice>}
            <Field label="Tipo de objetivo">
              <select name="type" defaultValue={edit.type} className="input">{Object.entries(GOAL_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            </Field>
            <Field label="Nome da meta"><input name="name" defaultValue={edit.name} required className="input" placeholder="Ex.: Viagem para o Nordeste" /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Valor da meta (R$)"><MoneyInput name="targetAmount" defaultValue={edit.targetAmount} required /></Field>
              <Field label="Já tenho guardado (R$)"><MoneyInput name="currentAmount" defaultValue={edit.currentAmount ?? 0} /></Field>
              <Field label="Data desejada"><input type="date" name="targetDate" defaultValue={edit.targetDate ? toDateInput(edit.targetDate) : undefined} required className="input" /></Field>
              <Field label="Rentabilidade estimada (% a.a.)"><input type="number" step="0.1" min="0" name="annualRate" defaultValue={edit.annualRate ?? 0} className="input" /></Field>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className="btn-outline" onClick={() => setEdit(null)}>Cancelar</button>
              <button className="btn-primary">Salvar</button>
            </div>
          </form>
        )}
      </Modal>
      <Modal open={!!deposit} onClose={() => setDeposit(null)} title={`Depositar em “${deposit?.name ?? ""}”`}>
        <form onSubmit={addDeposit} className="space-y-4">
          <Field label="Valor (R$)" hint="Use um valor negativo para registrar uma retirada."><input name="value" type="number" step="0.01" required autoFocus className="input" /></Field>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-outline" onClick={() => setDeposit(null)}>Cancelar</button>
            <button className="btn-primary">Confirmar</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

"use client";
import { useMemo, useState } from "react";
import { Pencil, Plus, Save, Trash2, Trophy } from "lucide-react";
import { api, refresh, saveSimulation, useData } from "@/lib/client";
import { brl, fmtMonths, fmtPct, monthlyToAnnual, priceInstallment, simulatePayoff, type PayoffStrategy } from "@/lib/finance";
import { Card, Empty, Explain, Field, Modal, Notice, Stat, Tabs } from "@/components/ui";
import { Guide, MoneyInput, formToObject } from "@/components/common";
import { LinesChart } from "@/components/charts";

interface Debt { id: string; creditor: string; description: string; balance: number; monthlyRate: number; minPayment: number; dueDay: number }

const NAMES: Record<PayoffStrategy, string> = { avalanche: "Avalanche (maiores juros primeiro)", snowball: "Bola de neve (menor saldo primeiro)", minimum: "Só os pagamentos mínimos" };

export default function Dividas() {
  const { rows: debts } = useData<Debt>("debts");
  const [tab, setTab] = useState<"plano" | "parcelamento">("plano");
  const [edit, setEdit] = useState<Partial<Debt> | null>(null);
  const [error, setError] = useState("");
  const [budget, setBudget] = useState<string>("");
  const [saved, setSaved] = useState("");

  const total = debts.reduce((s, d) => s + d.balance, 0);
  const minTotal = debts.reduce((s, d) => s + d.minPayment, 0);
  const monthlyInterest = debts.reduce((s, d) => s + (d.balance * d.monthlyRate) / 100, 0);
  const pay = Math.max(Number(budget) || minTotal, minTotal);

  const sims = useMemo(() => {
    if (!debts.length) return null;
    const input = debts.map((d) => ({ id: d.id, name: d.creditor, balance: d.balance, monthlyRate: d.monthlyRate, minPayment: d.minPayment }));
    return {
      avalanche: simulatePayoff(input, pay, "avalanche"),
      snowball: simulatePayoff(input, pay, "snowball"),
      minimum: simulatePayoff(input, pay, "minimum"),
    };
  }, [debts, pay]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = formToObject(e.currentTarget);
    try {
      if (edit?.id) await api(`/api/data/debts/${edit.id}`, { method: "PATCH", body });
      else await api("/api/data/debts", { method: "POST", body });
      setEdit(null);
      refresh("debts");
    } catch (err) {
      setError((err as Error).message);
    }
  }
  async function remove(id: string) {
    if (!confirm("Excluir esta dívida? (Se você quitou, parabéns! 🎉)")) return;
    await api(`/api/data/debts/${id}`, { method: "DELETE" });
    refresh("debts");
  }

  const best = sims ? (sims.avalanche.totalInterest <= sims.snowball.totalInterest ? sims.avalanche : sims.snowball) : null;
  const shown = sims ? (["avalanche", "snowball", "minimum"] as const).filter((k) => sims[k].feasible) : [];
  const horizon = sims ? Math.min(120, Math.max(12, ...shown.map((k) => sims[k].months))) : 0;
  const chartData = sims
    ? Array.from({ length: horizon + 1 }, (_, m) => {
        const row: Record<string, number | string> = { mes: `${m}` };
        for (const k of shown) row[k] = sims[k].timeline[m]?.total ?? 0;
        return row;
      })
    : [];
  const SERIES = { avalanche: { name: "Avalanche", color: "#00b894" }, snowball: { name: "Bola de neve", color: "#257de0" }, minimum: { name: "Só mínimos", color: "#f47230" } };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Sair das dívidas</h1>
          <p className="text-sm text-slate-500">Cadastre suas dívidas, compare estratégias e siga um plano mês a mês.</p>
        </div>
        <button className="btn-primary" onClick={() => { setError(""); setEdit({ dueDay: 10 }); }}><Plus size={16} /> Nova dívida</button>
      </div>
      <Guide
        steps={[
          "Cadastre cada dívida com o saldo devedor atual, a taxa de juros MENSAL e a parcela mínima (consulte o app do banco ou o contrato).",
          "Informe quanto você consegue pagar por mês somando todas as dívidas (veja a sobra em Planejamento).",
          "Compare Avalanche (menos juros) e Bola de neve (vitórias rápidas) e escolha a sua estratégia.",
          "Siga o plano mensal. A cada mês, atualize os saldos aqui para manter o plano preciso.",
          "Negocie! Descontos à vista e troca por crédito mais barato reduzem muito o total.",
        ]}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total devido" value={brl(total)} tone="rose" />
        <Stat label="Parcelas mínimas" value={brl(minTotal)} hint="por mês" tone="navy" />
        <Stat label="Juros por mês hoje" value={brl(monthlyInterest)} hint="custo de manter as dívidas" tone="gold" />
        <Stat label="Taxa média ponderada" value={fmtPct(total ? (monthlyInterest / total) * 100 : 0)} hint={`a.m. · ${fmtPct(monthlyToAnnual(total ? (monthlyInterest / total) * 100 : 0), 1)} a.a.`} tone="navy" />
      </div>

      <Card title="Minhas dívidas">
        {debts.length === 0 ? (
          <Empty>Nenhuma dívida cadastrada. Se você não tem dívidas, ótimo — siga para a Reserva de emergência!</Empty>
        ) : (
          <div className="-mx-5 overflow-x-auto">
            <table className="table min-w-[620px]">
              <thead><tr><th className="pl-5">Credor</th><th className="text-right">Saldo</th><th className="text-right">Juros a.m.</th><th className="text-right">Juros a.a.</th><th className="text-right">Parcela mínima</th><th>Venc.</th><th className="pr-5" /></tr></thead>
              <tbody>
                {debts.map((d) => (
                  <tr key={d.id}>
                    <td className="pl-5"><div className="font-medium">{d.creditor}</div><div className="text-xs text-slate-500">{d.description}</div></td>
                    <td className="text-right font-semibold">{brl(d.balance)}</td>
                    <td className={`text-right ${d.monthlyRate >= 5 ? "font-semibold text-rose-700" : ""}`}>{fmtPct(d.monthlyRate)}</td>
                    <td className="text-right text-slate-500">{fmtPct(monthlyToAnnual(d.monthlyRate), 1)}</td>
                    <td className="text-right">{brl(d.minPayment)}</td>
                    <td>dia {d.dueDay}</td>
                    <td className="whitespace-nowrap pr-5 text-right">
                      <button className="btn-ghost btn-sm" onClick={() => setEdit(d)} aria-label="Editar"><Pencil size={15} /></button>
                      <button className="btn-ghost btn-sm text-rose-600" onClick={() => remove(d.id)} aria-label="Excluir"><Trash2 size={15} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Tabs tabs={[{ id: "plano", label: "Plano de quitação" }, { id: "parcelamento", label: "Simular parcelamento" }]} value={tab} onChange={setTab} />

      {tab === "plano" ? (
        !sims ? (
          <Card><Empty>Cadastre pelo menos uma dívida para montar o plano.</Empty></Card>
        ) : (
          <>
            <Card>
              <div className="flex flex-wrap items-end gap-4">
                <Field label="Quanto posso pagar por mês (total)" hint={`Mínimo: ${brl(minTotal)}`} className="w-64">
                  <MoneyInput value={budget} placeholder={String(minTotal.toFixed(2))} onChange={(e) => setBudget(e.target.value)} />
                </Field>
                <button
                  className="btn-outline"
                  onClick={async () => {
                    await saveSimulation("dividas", `Plano de quitação — ${brl(pay)}/mês`, { budget: pay, debts }, { avalanche: { months: sims.avalanche.months, interest: sims.avalanche.totalInterest }, snowball: { months: sims.snowball.months, interest: sims.snowball.totalInterest }, minimum: { months: sims.minimum.months, interest: sims.minimum.totalInterest } });
                    setSaved("Plano salvo no histórico de simulações.");
                  }}
                >
                  <Save size={16} /> Salvar plano
                </button>
              </div>
              {Number(budget) > 0 && Number(budget) < minTotal && <div className="mt-3"><Notice tone="warn">O valor informado é menor que a soma das parcelas mínimas; usamos o mínimo ({brl(minTotal)}).</Notice></div>}
              {saved && <div className="mt-3"><Notice tone="success">{saved}</Notice></div>}
              <div className="mt-5 grid gap-4 md:grid-cols-3">
                {(["avalanche", "snowball", "minimum"] as const).map((k) => {
                  const s = sims[k];
                  const isBest = best === s;
                  return (
                    <div key={k} className={`rounded-2xl border p-4 ${isBest ? "border-emerald-400 bg-emerald-50/50" : "border-slate-200"}`}>
                      <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">{isBest && <Trophy size={16} className="text-gold-500" />}{NAMES[k]}</div>
                      <dl className="mt-3 space-y-1 text-sm">
                        <div className="flex justify-between"><dt className="text-slate-500">Livre das dívidas em</dt><dd className="font-semibold">{s.feasible ? fmtMonths(s.months) : "não quita"}</dd></div>
                        <div className="flex justify-between"><dt className="text-slate-500">Total de juros</dt><dd className="font-semibold">{s.feasible ? brl(s.totalInterest) : "—"}</dd></div>
                        <div className="flex justify-between"><dt className="text-slate-500">Total pago</dt><dd className="font-semibold">{s.feasible ? brl(s.totalPaid) : "—"}</dd></div>
                      </dl>
                      {s.feasible && k !== "minimum" && sims.minimum.feasible && (
                        <div className="mt-3 rounded-lg bg-white px-3 py-2 text-xs text-emerald-800 ring-1 ring-emerald-200">
                          Economia de <strong>{brl(sims.minimum.totalInterest - s.totalInterest)}</strong> em juros e {sims.minimum.months - s.months} meses a menos que pagar só o mínimo.
                        </div>
                      )}
                      {!s.feasible && <div className="mt-3 text-xs text-rose-700">{k === "minimum" ? "Pagando só o mínimo, os juros de alguma dívida superam a parcela: ela nunca seria quitada." : "Com esse valor os juros crescem mais rápido do que os pagamentos. Aumente o valor mensal ou renegocie."}</div>}
                      {s.feasible && k !== "minimum" && !sims.minimum.feasible && <div className="mt-3 rounded-lg bg-white px-3 py-2 text-xs text-emerald-800 ring-1 ring-emerald-200">Pagando só o mínimo você <strong>nunca</strong> sairia das dívidas. Com este plano, fica livre em {fmtMonths(s.months)}.</div>}
                    </div>
                  );
                })}
              </div>
              <Explain>
                <p>A cada mês: (1) aplicamos os juros mensais sobre o saldo de cada dívida; (2) pagamos a parcela mínima de todas; (3) o restante do valor disponível vai para a dívida-alvo — a de <strong>maior taxa</strong> na Avalanche ou a de <strong>menor saldo</strong> na Bola de neve.</p>
                <p>Quando uma dívida termina, o valor que ia para ela é redirecionado para a próxima. Na comparação com “só os mínimos”, mostramos quanto de juros você deixa de pagar.</p>
                <p>Premissas: taxas constantes, sem novas compras, multas ou renegociações. Valores reais podem variar conforme contrato.</p>
              </Explain>
            </Card>
            <Card title="Evolução do saldo devedor">
              {shown.length ? <LinesChart data={chartData} xKey="mes" series={shown.map((k) => ({ key: k, ...SERIES[k] }))} /> : <Empty>Nenhuma estratégia quita as dívidas com esse valor mensal.</Empty>}
              <p className="mt-1 text-xs text-slate-500">Eixo horizontal: meses a partir de hoje.</p>
            </Card>
            {best && best.feasible && (
              <Card title={`Plano mensal recomendado — ${best.strategy === "avalanche" ? "Avalanche" : "Bola de neve"}`}>
                <p className="mb-3 text-sm text-slate-600">
                  Ordem de quitação: {best.order.map((o, i) => <span key={o.id}>{i > 0 && " → "}<strong>{o.name}</strong> (mês {o.month})</span>)}
                </p>
                <div className="-mx-5 max-h-96 overflow-auto">
                  <table className="table min-w-[560px]">
                    <thead className="sticky top-0 bg-white"><tr><th className="pl-5">Mês</th>{debts.map((d) => <th key={d.id} className="text-right">{d.creditor}</th>)}<th className="pr-5 text-right">Total</th></tr></thead>
                    <tbody>
                      {best.plan.map((p) => (
                        <tr key={p.month}>
                          <td className="pl-5">{p.month}</td>
                          {p.payments.map((x) => <td key={x.id} className="text-right">{x.paid ? brl(x.paid) : <span className="text-emerald-600">✓ quitada</span>}</td>)}
                          <td className="pr-5 text-right font-semibold">{brl(p.payments.reduce((s, x) => s + x.paid, 0))}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </>
        )
      ) : (
        <Parcelamento />
      )}

      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Editar dívida" : "Nova dívida"}>
        {edit && (
          <form onSubmit={save} className="space-y-4">
            {error && <Notice tone="error">{error}</Notice>}
            <Field label="Credor"><input name="creditor" defaultValue={edit.creditor} required className="input" placeholder="Ex.: Cartão Banco X" /></Field>
            <Field label="Descrição (opcional)"><input name="description" defaultValue={edit.description} className="input" placeholder="Ex.: rotativo, empréstimo pessoal" /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Saldo devedor atual (R$)"><MoneyInput name="balance" defaultValue={edit.balance} required /></Field>
              <Field label="Juros ao mês (%)" hint="Ex.: 12 para 12% a.m."><input type="number" step="0.01" min="0" name="monthlyRate" defaultValue={edit.monthlyRate} required className="input" /></Field>
              <Field label="Parcela mínima (R$)"><MoneyInput name="minPayment" defaultValue={edit.minPayment} required /></Field>
              <Field label="Dia de vencimento"><input type="number" min={1} max={31} name="dueDay" defaultValue={edit.dueDay} className="input" /></Field>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className="btn-outline" onClick={() => setEdit(null)}>Cancelar</button>
              <button className="btn-primary">Salvar</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

function Parcelamento() {
  const [v, setV] = useState({ principal: "5000", rate: "3", n: "12", cash: "" });
  const [res, setRes] = useState<ReturnType<typeof priceInstallment> | null>(null);
  const calc = () => setRes(priceInstallment(Number(v.principal), Number(v.rate), Math.max(1, Math.round(Number(v.n)))));
  return (
    <Card title="Simulador de parcelamento (Tabela Price)">
      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Valor financiado (R$)"><MoneyInput value={v.principal} onChange={(e) => setV({ ...v, principal: e.target.value })} /></Field>
        <Field label="Juros ao mês (%)"><input className="input" type="number" step="0.01" value={v.rate} onChange={(e) => setV({ ...v, rate: e.target.value })} /></Field>
        <Field label="Nº de parcelas"><input className="input" type="number" min={1} max={480} value={v.n} onChange={(e) => setV({ ...v, n: e.target.value })} /></Field>
        <Field label="Desconto à vista (R$, opcional)"><MoneyInput value={v.cash} onChange={(e) => setV({ ...v, cash: e.target.value })} /></Field>
      </div>
      <button className="btn-primary mt-4" onClick={calc}>Calcular</button>
      {res && (
        <div className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Parcela" value={brl(res.installment)} tone="navy" />
            <Stat label="Total pago" value={brl(res.total)} tone="gold" />
            <Stat label="Total de juros" value={brl(res.interest)} hint={`${fmtPct((res.interest / Number(v.principal)) * 100, 1)} do valor`} tone="rose" />
          </div>
          {Number(v.cash) > 0 && (
            <Notice tone={Number(v.cash) < res.total ? "success" : "info"}>
              Pagar à vista ({brl(Number(v.principal) - Number(v.cash))}) {Number(v.principal) - Number(v.cash) < res.total ? `economiza ${brl(res.total - (Number(v.principal) - Number(v.cash)))} em relação ao parcelamento.` : "não é vantajoso em relação ao parcelamento."}
            </Notice>
          )}
          <Explain>
            <p>Parcela fixa pela Tabela Price: <code>PMT = PV × i ÷ (1 − (1 + i)^−n)</code>.</p>
            <p>Com PV = {brl(Number(v.principal))}, i = {v.rate}% a.m. e n = {v.n}: parcela de {brl(res.installment)}. Em cada parcela, a parte de juros é o saldo × taxa e o restante amortiza a dívida.</p>
          </Explain>
          <div className="-mx-5 max-h-80 overflow-auto">
            <table className="table">
              <thead className="sticky top-0 bg-white"><tr><th className="pl-5">Nº</th><th className="text-right">Parcela</th><th className="text-right">Juros</th><th className="text-right">Amortização</th><th className="pr-5 text-right">Saldo</th></tr></thead>
              <tbody>{res.rows.map((r) => <tr key={r.n}><td className="pl-5">{r.n}</td><td className="text-right">{brl(r.payment)}</td><td className="text-right">{brl(r.interest)}</td><td className="text-right">{brl(r.amortization)}</td><td className="pr-5 text-right">{brl(r.balance)}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      )}
    </Card>
  );
}

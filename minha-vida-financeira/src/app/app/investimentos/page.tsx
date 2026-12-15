"use client";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { api, fmtDate, refresh, toDateInput, useData } from "@/lib/client";
import { brl, fmtPct } from "@/lib/finance";
import { INVESTMENT_TYPES } from "@/lib/constants";
import { Card, Empty, Field, Modal, Notice, Stat } from "@/components/ui";
import { Guide, MoneyInput, formToObject } from "@/components/common";
import { CategoryDonut } from "@/components/charts";

interface Inv { id: string; name: string; type: string; amountInvested: number; currentValue: number; date: string }

export default function Investimentos() {
  const { rows } = useData<Inv>("investments");
  const [edit, setEdit] = useState<Partial<Inv> | null>(null);
  const [error, setError] = useState("");
  const invested = rows.reduce((s, r) => s + r.amountInvested, 0);
  const current = rows.reduce((s, r) => s + r.currentValue, 0);
  const byType: Record<string, number> = {};
  for (const r of rows) byType[r.type] = (byType[r.type] ?? 0) + r.currentValue;

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = formToObject(e.currentTarget);
    try {
      if (edit?.id) await api(`/api/data/investments/${edit.id}`, { method: "PATCH", body });
      else await api("/api/data/investments", { method: "POST", body: { ...body, currentValue: body.currentValue ?? body.amountInvested } });
      setEdit(null);
      refresh("investments");
    } catch (err) {
      setError((err as Error).message);
    }
  }
  async function remove(id: string) {
    if (!confirm("Excluir este investimento?")) return;
    await api(`/api/data/investments/${id}`, { method: "DELETE" });
    refresh("investments");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Meus investimentos</h1>
          <p className="text-sm text-slate-500">Registre suas aplicações e acompanhe a evolução e a diversificação.</p>
        </div>
        <button className="btn-primary" onClick={() => { setError(""); setEdit({ date: new Date().toISOString() }); }}><Plus size={16} /> Novo investimento</button>
      </div>
      <Guide
        steps={[
          "Cadastre cada aplicação com o valor aplicado e a data.",
          "Uma vez por mês, consulte o extrato da corretora/banco e atualize o “valor atual” de cada aplicação.",
          "Acompanhe a rentabilidade acumulada e a distribuição por tipo para avaliar a diversificação.",
        ]}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Total aplicado" value={brl(invested)} />
        <Stat label="Valor atual" value={brl(current)} tone="emerald" />
        <Stat label="Resultado acumulado" value={brl(current - invested)} hint={invested ? fmtPct(((current - invested) / invested) * 100) : undefined} tone={current >= invested ? "emerald" : "rose"} />
      </div>
      <div className="grid gap-6 xl:grid-cols-5">
        <Card title="Aplicações" className="xl:col-span-3">
          {rows.length === 0 ? (
            <Empty>Nenhum investimento cadastrado.</Empty>
          ) : (
            <div className="-mx-5 overflow-x-auto">
              <table className="table min-w-[560px]">
                <thead><tr><th className="pl-5">Aplicação</th><th>Data</th><th className="text-right">Aplicado</th><th className="text-right">Atual</th><th className="text-right">Rent.</th><th className="pr-5" /></tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td className="pl-5"><div className="font-medium">{r.name}</div><div className="text-xs text-slate-500">{r.type}</div></td>
                      <td>{fmtDate(r.date)}</td>
                      <td className="text-right">{brl(r.amountInvested)}</td>
                      <td className="text-right font-semibold">{brl(r.currentValue)}</td>
                      <td className={`text-right ${r.currentValue >= r.amountInvested ? "text-emerald-700" : "text-rose-700"}`}>{r.amountInvested ? fmtPct(((r.currentValue - r.amountInvested) / r.amountInvested) * 100) : "—"}</td>
                      <td className="whitespace-nowrap pr-5 text-right">
                        <button className="btn-ghost btn-sm" onClick={() => setEdit(r)} aria-label="Editar"><Pencil size={15} /></button>
                        <button className="btn-ghost btn-sm text-rose-600" onClick={() => remove(r.id)} aria-label="Excluir"><Trash2 size={15} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
        <Card title="Distribuição por tipo" className="xl:col-span-2">
          {rows.length ? <CategoryDonut data={Object.entries(byType).map(([name, value]) => ({ name, value }))} /> : <Empty>Sem dados.</Empty>}
        </Card>
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Atualizar investimento" : "Novo investimento"}>
        {edit && (
          <form onSubmit={save} className="space-y-4">
            {error && <Notice tone="error">{error}</Notice>}
            <Field label="Nome / descrição"><input name="name" defaultValue={edit.name} required className="input" placeholder="Ex.: Tesouro Selic 2031" /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Tipo"><select name="type" defaultValue={edit.type ?? INVESTMENT_TYPES[0]} className="input">{INVESTMENT_TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
              <Field label="Data da aplicação"><input type="date" name="date" defaultValue={edit.date ? toDateInput(edit.date) : undefined} required className="input" /></Field>
              <Field label="Valor aplicado (R$)"><MoneyInput name="amountInvested" defaultValue={edit.amountInvested} required /></Field>
              <Field label="Valor atual (R$)" hint="Deixe vazio para usar o valor aplicado"><MoneyInput name="currentValue" defaultValue={edit.currentValue} /></Field>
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

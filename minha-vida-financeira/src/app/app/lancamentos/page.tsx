"use client";
import { useMemo, useState } from "react";
import { Copy, Pencil, Plus, Trash2 } from "lucide-react";
import { api, fmtDate, monthKey, refresh, toDateInput, useData } from "@/lib/client";
import { brl } from "@/lib/finance";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/lib/constants";
import { Card, Empty, Field, Modal, Notice, Stat } from "@/components/ui";
import { Guide, MonthPicker, MoneyInput, formToObject } from "@/components/common";
import type { Tx } from "@/lib/types";

interface CardRow { id: string; name: string }

export default function Lancamentos() {
  const [month, setMonth] = useState(monthKey());
  const { rows, isLoading } = useData<Tx>("transactions", `month=${month}`);
  const { rows: cards } = useData<CardRow>("cards");
  const [edit, setEdit] = useState<Partial<Tx> | null>(null);
  const [filter, setFilter] = useState<"ALL" | "INCOME" | "EXPENSE">("ALL");
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const list = rows.filter((r) => filter === "ALL" || r.type === filter);
  const totals = useMemo(() => {
    const inc = rows.filter((r) => r.type === "INCOME").reduce((s, r) => s + r.amount, 0);
    const exp = rows.filter((r) => r.type === "EXPENSE").reduce((s, r) => s + r.amount, 0);
    return { inc, exp, fixed: rows.filter((r) => r.type === "EXPENSE" && r.kind === "FIXED").reduce((s, r) => s + r.amount, 0) };
  }, [rows]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const body = formToObject(e.currentTarget);
    try {
      if (edit?.id) await api(`/api/data/transactions/${edit.id}`, { method: "PATCH", body: { ...body, cardId: body.cardId ?? null } });
      else await api("/api/data/transactions", { method: "POST", body });
      setEdit(null);
      refresh("transactions");
    } catch (err) {
      setError((err as Error).message);
    }
  }
  async function remove(id: string) {
    if (!confirm("Excluir este lançamento?")) return;
    await api(`/api/data/transactions/${id}`, { method: "DELETE" });
    refresh("transactions");
  }
  async function copyFixed() {
    const [y, m] = month.split("-").map(Number);
    const prev = `${m === 1 ? y - 1 : y}-${String(m === 1 ? 12 : m - 1).padStart(2, "0")}`;
    const prevRows = await api<Tx[]>(`/api/data/transactions?month=${prev}`);
    const fixed = prevRows.filter((r) => r.kind === "FIXED");
    const existing = new Set(rows.map((r) => `${r.description}|${r.amount}`));
    let n = 0;
    for (const r of fixed) {
      if (existing.has(`${r.description}|${r.amount}`)) continue;
      const d = new Date(r.date);
      const day = Math.min(d.getUTCDate(), new Date(y, m, 0).getDate());
      await api("/api/data/transactions", { method: "POST", body: { type: r.type, kind: "FIXED", description: r.description, category: r.category, amount: r.amount, date: `${month}-${String(day).padStart(2, "0")}`, cardId: r.cardId } });
      n++;
    }
    setMsg(n ? `${n} lançamento(s) fixo(s) copiados do mês anterior.` : "Nenhum lançamento fixo novo para copiar.");
    refresh("transactions");
  }

  const type = edit?.type ?? "EXPENSE";
  const cats = type === "INCOME" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Lançamentos</h1>
          <p className="text-sm text-slate-500">Salário, rendas, despesas fixas, variáveis e gastos do dia a dia.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <MonthPicker value={month} onChange={setMonth} />
          <button className="btn-outline" onClick={copyFixed} title="Copia receitas e despesas fixas do mês anterior"><Copy size={16} /> Copiar fixos</button>
          <button className="btn-primary" onClick={() => setEdit({ type: "EXPENSE", kind: "VARIABLE", date: `${month}-${String(Math.min(new Date().getDate(), 28)).padStart(2, "0")}` })}><Plus size={16} /> Novo</button>
        </div>
      </div>

      <Guide
        steps={[
          <>Cadastre seu <strong>salário</strong> e outras rendas como <em>Receita</em> do tipo <em>Fixa</em> (se vier todo mês) ou <em>Variável</em> (freelas, vendas).</>,
          <>Cadastre as <strong>despesas fixas</strong>: aluguel, escola, internet, plano de saúde, assinaturas.</>,
          <>Registre os <strong>gastos diários</strong> (mercado, transporte, lanches) assim que acontecerem — leva 10 segundos e é o que faz o controle funcionar.</>,
          <>Compras no cartão: selecione o <strong>cartão</strong> no lançamento para acompanhar a fatura em <em>Cartões de crédito</em>.</>,
          <>No início de cada mês, use <strong>Copiar fixos</strong> para trazer as receitas e despesas fixas do mês anterior.</>,
        ]}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Receitas" value={brl(totals.inc)} tone="emerald" />
        <Stat label="Despesas" value={brl(totals.exp)} hint={`${brl(totals.fixed)} fixas · ${brl(totals.exp - totals.fixed)} variáveis`} tone="rose" />
        <Stat label="Resultado do mês" value={<span className={totals.inc - totals.exp >= 0 ? "text-emerald-700" : "text-rose-700"}>{brl(totals.inc - totals.exp)}</span>} tone="gold" />
      </div>

      {msg && <Notice tone="success">{msg}</Notice>}

      <Card
        title="Movimentações"
        action={
          <select className="input w-auto py-1.5" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} aria-label="Filtrar por tipo">
            <option value="ALL">Todas</option>
            <option value="INCOME">Receitas</option>
            <option value="EXPENSE">Despesas</option>
          </select>
        }
      >
        {isLoading ? (
          <p className="text-sm text-slate-500">Carregando…</p>
        ) : list.length === 0 ? (
          <Empty>Nenhum lançamento neste mês.</Empty>
        ) : (
          <div className="-mx-5 overflow-x-auto">
            <table className="table min-w-[640px]">
              <thead>
                <tr><th className="pl-5">Data</th><th>Descrição</th><th>Categoria</th><th>Tipo</th><th className="text-right">Valor</th><th className="pr-5" /></tr>
              </thead>
              <tbody>
                {list.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="pl-5 text-slate-500">{fmtDate(r.date)}</td>
                    <td className="font-medium">
                      {r.description}
                      {r.cardId && <span className="badge ml-2 bg-navy-50 text-navy-600">{cards.find((c) => c.id === r.cardId)?.name ?? "Cartão"}</span>}
                    </td>
                    <td className="text-slate-600">{r.category}</td>
                    <td><span className={`badge ${r.kind === "FIXED" ? "bg-gold-50 text-gold-700" : "bg-slate-100 text-slate-600"}`}>{r.kind === "FIXED" ? "Fixa" : "Variável"}</span></td>
                    <td className={`text-right font-semibold ${r.type === "INCOME" ? "text-emerald-700" : "text-navy-900"}`}>{r.type === "INCOME" ? "+" : "−"}{brl(r.amount)}</td>
                    <td className="pr-5 text-right whitespace-nowrap">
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

      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Editar lançamento" : "Novo lançamento"}>
        {edit && (
          <form onSubmit={save} className="space-y-4" key={edit.id ?? "new"}>
            {error && <Notice tone="error">{error}</Notice>}
            <div className="grid grid-cols-2 gap-2">
              {(["EXPENSE", "INCOME"] as const).map((t) => (
                <label key={t} className={`btn cursor-pointer ${type === t ? (t === "INCOME" ? "bg-emerald-600 text-white" : "bg-navy-800 text-white") : "btn-outline"}`}>
                  <input type="radio" name="type" value={t} checked={type === t} onChange={() => setEdit({ ...edit, type: t, category: undefined })} className="sr-only" />
                  {t === "INCOME" ? "Receita" : "Despesa"}
                </label>
              ))}
            </div>
            <Field label="Descrição"><input name="description" defaultValue={edit.description} required className="input" placeholder={type === "INCOME" ? "Ex.: Salário" : "Ex.: Mercado do mês"} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Valor (R$)"><MoneyInput name="amount" defaultValue={edit.amount} required /></Field>
              <Field label="Data"><input type="date" name="date" defaultValue={edit.date ? toDateInput(edit.date) : undefined} required className="input" /></Field>
              <Field label="Categoria">
                <select key={type} name="category" defaultValue={edit.category ?? cats[0]} className="input">
                  {cats.map((c) => <option key={c}>{c}</option>)}
                  {edit.category && !cats.includes(edit.category) && <option>{edit.category}</option>}
                </select>
              </Field>
              <Field label="Frequência">
                <select name="kind" defaultValue={edit.kind ?? "VARIABLE"} className="input">
                  <option value="FIXED">Fixa (todo mês)</option>
                  <option value="VARIABLE">Variável</option>
                </select>
              </Field>
            </div>
            {type === "EXPENSE" && (
              <Field label="Cartão de crédito (opcional)">
                <select name="cardId" defaultValue={edit.cardId ?? ""} className="input">
                  <option value="">Não foi no cartão</option>
                  {cards.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
            )}
            <Field label="Observações"><input name="notes" defaultValue={edit.notes ?? ""} className="input" /></Field>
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

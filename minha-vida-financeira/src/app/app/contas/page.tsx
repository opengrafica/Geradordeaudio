"use client";
import { useState } from "react";
import { Check, Pencil, Plus, RefreshCw, Trash2 } from "lucide-react";
import { api, fmtDate, refresh, toDateInput, useData } from "@/lib/client";
import { brl } from "@/lib/finance";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/lib/constants";
import { Card, Empty, Field, Modal, Notice, Stat, Tabs } from "@/components/ui";
import { Guide, MoneyInput, formToObject } from "@/components/common";

interface Bill { id: string; type: "PAYABLE" | "RECEIVABLE"; description: string; category: string; amount: number; dueDate: string; status: "OPEN" | "PAID"; paidAt: string | null }

export default function Contas() {
  const { rows } = useData<Bill>("bills");
  const [tab, setTab] = useState<"PAYABLE" | "RECEIVABLE">("PAYABLE");
  const [showPaid, setShowPaid] = useState(false);
  const [edit, setEdit] = useState<Partial<Bill> | null>(null);
  const [error, setError] = useState("");
  const today = new Date(new Date().toISOString().slice(0, 10));

  const list = rows.filter((b) => b.type === tab && (showPaid || b.status === "OPEN"));
  const open = rows.filter((b) => b.status === "OPEN");
  const sum = (t: Bill["type"]) => open.filter((b) => b.type === t).reduce((s, b) => s + b.amount, 0);
  const overdue = open.filter((b) => b.type === "PAYABLE" && new Date(b.dueDate) < today);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = formToObject(e.currentTarget);
    const repeat = Number(body.repeat ?? 1);
    delete body.repeat;
    try {
      if (edit?.id) await api(`/api/data/bills/${edit.id}`, { method: "PATCH", body });
      else {
        const base = new Date(body.dueDate);
        for (let i = 0; i < Math.min(Math.max(repeat, 1), 36); i++) {
          const d = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + i, base.getUTCDate()));
          await api("/api/data/bills", { method: "POST", body: { ...body, type: tab, dueDate: d.toISOString().slice(0, 10), description: repeat > 1 ? `${body.description} (${i + 1}/${repeat})` : body.description } });
        }
      }
      setEdit(null);
      refresh("bills");
    } catch (err) {
      setError((err as Error).message);
    }
  }
  async function markPaid(b: Bill) {
    const register = confirm(`Marcar "${b.description}" como ${b.type === "PAYABLE" ? "paga" : "recebida"}.\n\nDeseja também registrar o valor nos Lançamentos?`);
    await api(`/api/data/bills/${b.id}`, { method: "PATCH", body: { status: "PAID", paidAt: new Date().toISOString() } });
    if (register)
      await api("/api/data/transactions", {
        method: "POST",
        body: { type: b.type === "PAYABLE" ? "EXPENSE" : "INCOME", kind: "VARIABLE", description: b.description, category: b.category, amount: b.amount, date: new Date().toISOString().slice(0, 10) },
      });
    refresh("bills");
    refresh("transactions");
  }
  async function reopen(b: Bill) {
    await api(`/api/data/bills/${b.id}`, { method: "PATCH", body: { status: "OPEN", paidAt: null } });
    refresh("bills");
  }
  async function remove(id: string) {
    if (!confirm("Excluir esta conta?")) return;
    await api(`/api/data/bills/${id}`, { method: "DELETE" });
    refresh("bills");
  }
  const cats = tab === "PAYABLE" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Contas a pagar e a receber</h1>
          <p className="text-sm text-slate-500">Nunca mais perca um vencimento nem esqueça um valor a receber.</p>
        </div>
        <button className="btn-primary" onClick={() => { setError(""); setEdit({}); }}><Plus size={16} /> Nova conta</button>
      </div>
      <Guide
        steps={[
          "Cadastre boletos, faturas e parcelas futuras em 'A pagar', e valores que alguém te deve em 'A receber'.",
          "Para parcelas, informe a quantidade de repetições: a plataforma cria uma conta por mês.",
          "Quando pagar ou receber, clique no ✓. Você pode registrar automaticamente o valor nos Lançamentos.",
          "Contas vencidas aparecem em destaque aqui e no Painel.",
        ]}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Total a pagar" value={brl(sum("PAYABLE"))} tone="rose" />
        <Stat label="Total a receber" value={brl(sum("RECEIVABLE"))} tone="emerald" />
        <Stat label="Contas vencidas" value={overdue.length} hint={overdue.length ? brl(overdue.reduce((s, b) => s + b.amount, 0)) : "Tudo em dia"} tone="gold" />
      </div>
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Tabs tabs={[{ id: "PAYABLE", label: "A pagar" }, { id: "RECEIVABLE", label: "A receber" }]} value={tab} onChange={setTab} />
          <label className="mb-5 flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={showPaid} onChange={(e) => setShowPaid(e.target.checked)} className="accent-emerald-600" /> Mostrar quitadas</label>
        </div>
        {list.length === 0 ? (
          <Empty>Nenhuma conta {tab === "PAYABLE" ? "a pagar" : "a receber"}.</Empty>
        ) : (
          <div className="-mx-5 overflow-x-auto">
            <table className="table min-w-[600px]">
              <thead><tr><th className="pl-5">Vencimento</th><th>Descrição</th><th>Categoria</th><th>Situação</th><th className="text-right">Valor</th><th className="pr-5" /></tr></thead>
              <tbody>
                {list.map((b) => {
                  const late = b.status === "OPEN" && new Date(b.dueDate) < today;
                  return (
                    <tr key={b.id} className={late ? "bg-rose-50/50" : "hover:bg-slate-50"}>
                      <td className="pl-5">{fmtDate(b.dueDate)}</td>
                      <td className="font-medium">{b.description}</td>
                      <td className="text-slate-600">{b.category}</td>
                      <td>
                        {b.status === "PAID" ? <span className="badge bg-emerald-50 text-emerald-700">{tab === "PAYABLE" ? "Paga" : "Recebida"}</span> : late ? <span className="badge bg-rose-100 text-rose-700">Vencida</span> : <span className="badge bg-slate-100 text-slate-600">Em aberto</span>}
                      </td>
                      <td className="text-right font-semibold">{brl(b.amount)}</td>
                      <td className="whitespace-nowrap pr-5 text-right">
                        {b.status === "OPEN" ? (
                          <button className="btn-ghost btn-sm text-emerald-700" onClick={() => markPaid(b)} aria-label="Marcar como quitada"><Check size={16} /></button>
                        ) : (
                          <button className="btn-ghost btn-sm" onClick={() => reopen(b)} aria-label="Reabrir"><RefreshCw size={15} /></button>
                        )}
                        <button className="btn-ghost btn-sm" onClick={() => setEdit(b)} aria-label="Editar"><Pencil size={15} /></button>
                        <button className="btn-ghost btn-sm text-rose-600" onClick={() => remove(b.id)} aria-label="Excluir"><Trash2 size={15} /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Editar conta" : tab === "PAYABLE" ? "Nova conta a pagar" : "Nova conta a receber"}>
        {edit && (
          <form onSubmit={save} className="space-y-4">
            {error && <Notice tone="error">{error}</Notice>}
            <Field label="Descrição"><input name="description" defaultValue={edit.description} required className="input" /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Valor (R$)"><MoneyInput name="amount" defaultValue={edit.amount} required /></Field>
              <Field label="Vencimento"><input type="date" name="dueDate" defaultValue={edit.dueDate ? toDateInput(edit.dueDate) : undefined} required className="input" /></Field>
              <Field label="Categoria">
                <select name="category" defaultValue={edit.category ?? cats[0]} className="input">{cats.map((c) => <option key={c}>{c}</option>)}</select>
              </Field>
              {!edit.id && <Field label="Repetir por (meses)" hint="Use para parcelas ou contas mensais"><input type="number" name="repeat" min={1} max={36} defaultValue={1} className="input" /></Field>}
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

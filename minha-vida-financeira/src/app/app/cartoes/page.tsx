"use client";
import { useState } from "react";
import { CreditCard, Pencil, Plus, Trash2 } from "lucide-react";
import { api, fmtDate, monthKey, refresh, useData } from "@/lib/client";
import { brl, fmtPct } from "@/lib/finance";
import { Card, Empty, Field, Modal, Notice, Progress } from "@/components/ui";
import { Guide, MonthPicker, MoneyInput, formToObject } from "@/components/common";
import type { Tx } from "@/lib/types";

interface CardRow { id: string; name: string; limit: number; closingDay: number; dueDay: number }

/** Período da fatura que vence no mês informado: compras entre o fechamento anterior e o atual. */
function invoicePeriod(month: string, c: CardRow) {
  const [y, m] = month.split("-").map(Number);
  const dueMonth = m - 1; // 0-based
  const closeMonth = c.closingDay >= c.dueDay ? dueMonth - 1 : dueMonth;
  const close = new Date(Date.UTC(y, closeMonth, c.closingDay));
  const open = new Date(Date.UTC(y, closeMonth - 1, c.closingDay));
  return { start: open, end: close, due: new Date(Date.UTC(y, dueMonth, c.dueDay)) };
}

export default function Cartoes() {
  const [month, setMonth] = useState(monthKey());
  const { rows: cards } = useData<CardRow>("cards");
  const [y, m] = month.split("-").map(Number);
  const from = new Date(Date.UTC(y, m - 4, 1)).toISOString().slice(0, 10);
  const { rows: txs } = useData<Tx>("transactions", `from=${from}`);
  const [edit, setEdit] = useState<Partial<CardRow> | null>(null);
  const [error, setError] = useState("");

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = formToObject(e.currentTarget);
    try {
      if (edit?.id) await api(`/api/data/cards/${edit.id}`, { method: "PATCH", body });
      else await api("/api/data/cards", { method: "POST", body });
      setEdit(null);
      refresh("cards");
    } catch (err) {
      setError((err as Error).message);
    }
  }
  async function remove(id: string) {
    if (!confirm("Excluir o cartão? Os lançamentos continuam salvos, sem vínculo com o cartão.")) return;
    await api(`/api/data/cards/${id}`, { method: "DELETE" });
    refresh("cards");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Cartões de crédito</h1>
          <p className="text-sm text-slate-500">Acompanhe faturas, limite usado e evite o rotativo.</p>
        </div>
        <div className="flex gap-2">
          <MonthPicker value={month} onChange={setMonth} />
          <button className="btn-primary" onClick={() => { setError(""); setEdit({ closingDay: 1, dueDay: 10 }); }}><Plus size={16} /> Novo cartão</button>
        </div>
      </div>
      <Guide
        steps={[
          "Cadastre cada cartão com limite, dia de fechamento e dia de vencimento.",
          "Ao lançar uma despesa feita no cartão, selecione o cartão no lançamento.",
          "Aqui você vê a fatura que vence no mês escolhido (compras entre o fechamento anterior e o atual).",
          <>Mantenha o uso abaixo de <strong>30% do limite</strong> e sempre pague a <strong>fatura total</strong> — nunca apenas o mínimo.</>,
        ]}
      />
      {cards.length === 0 ? (
        <Card><Empty>Nenhum cartão cadastrado.</Empty></Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {cards.map((c) => {
            const p = invoicePeriod(month, c);
            const items = txs.filter((t) => t.cardId === c.id && new Date(t.date) > p.start && new Date(t.date) <= p.end);
            const total = items.reduce((s, t) => s + t.amount, 0);
            const usage = c.limit ? (total / c.limit) * 100 : 0;
            return (
              <Card key={c.id}>
                <div className="mb-4 rounded-2xl bg-gradient-to-br from-navy-800 to-navy-950 p-5 text-white">
                  <div className="flex items-start justify-between">
                    <CreditCard className="text-gold-300" />
                    <div className="flex gap-1">
                      <button className="rounded-lg p-1.5 hover:bg-white/10" onClick={() => setEdit(c)} aria-label="Editar"><Pencil size={15} /></button>
                      <button className="rounded-lg p-1.5 hover:bg-white/10" onClick={() => remove(c.id)} aria-label="Excluir"><Trash2 size={15} /></button>
                    </div>
                  </div>
                  <div className="mt-6 text-lg font-bold">{c.name}</div>
                  <div className="text-xs text-slate-300">Fecha dia {c.closingDay} · vence dia {c.dueDay} · limite {brl(c.limit)}</div>
                </div>
                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-xs uppercase tracking-wide text-slate-500">Fatura com vencimento em {fmtDate(p.due)}</div>
                    <div className="text-2xl font-bold">{brl(total)}</div>
                  </div>
                  <div className={`text-sm font-semibold ${usage > 30 ? "text-gold-700" : "text-emerald-700"}`}>{fmtPct(usage, 0)} do limite</div>
                </div>
                <div className="mt-2"><Progress value={usage} tone={usage > 80 ? "rose" : usage > 30 ? "gold" : "emerald"} /></div>
                {usage > 30 && <p className="mt-2 text-xs text-gold-700">Uso acima de 30% do limite: revise os gastos deste cartão.</p>}
                <ul className="mt-4 max-h-56 divide-y divide-slate-100 overflow-y-auto text-sm">
                  {items.length === 0 && <li className="py-2 text-slate-500">Sem compras nesta fatura.</li>}
                  {items.map((t) => (
                    <li key={t.id} className="flex justify-between py-2">
                      <span><span className="text-slate-500">{fmtDate(t.date)}</span> · {t.description}</span>
                      <span className="font-medium">{brl(t.amount)}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Editar cartão" : "Novo cartão"}>
        {edit && (
          <form onSubmit={save} className="space-y-4">
            {error && <Notice tone="error">{error}</Notice>}
            <Field label="Nome do cartão"><input name="name" defaultValue={edit.name} required className="input" placeholder="Ex.: Nubank, Itaú Visa" /></Field>
            <Field label="Limite (R$)"><MoneyInput name="limit" defaultValue={edit.limit} required /></Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Dia de fechamento"><input type="number" min={1} max={31} name="closingDay" defaultValue={edit.closingDay} required className="input" /></Field>
              <Field label="Dia de vencimento"><input type="number" min={1} max={31} name="dueDay" defaultValue={edit.dueDay} required className="input" /></Field>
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

"use client";
import useSWR from "swr";
import { useState } from "react";
import { Plus } from "lucide-react";
import { api } from "@/lib/client";
import { Card, Empty, Field, Modal, Notice } from "@/components/ui";
import { ST, TicketThread, type Ticket } from "@/components/TicketThread";

export default function Suporte() {
  const { data = [], mutate } = useSWR<Ticket[]>("/api/support", (u: string) => api<never>(u));
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const [err, setErr] = useState("");
  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    try {
      await api("/api/support", { method: "POST", body: { subject: fd.get("subject"), message: fd.get("message") } });
      setOpen(false);
      mutate();
    } catch (er) {
      setErr((er as Error).message);
    }
  }
  const t = data.find((x) => x.id === sel);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Suporte</h1>
          <p className="text-sm text-slate-500">Abra um chamado e acompanhe as respostas da nossa equipe.</p>
        </div>
        <button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> Novo chamado</button>
      </div>
      <div className="grid gap-6 lg:grid-cols-5">
        <Card title="Meus chamados" className="lg:col-span-2">
          {data.length === 0 ? <Empty>Nenhum chamado aberto.</Empty> : (
            <ul className="space-y-2">
              {data.map((x) => (
                <li key={x.id}>
                  <button onClick={() => setSel(x.id)} className={`w-full rounded-xl border p-3 text-left text-sm ${sel === x.id ? "border-emerald-500 bg-emerald-50/40" : "border-slate-200 hover:bg-slate-50"}`}>
                    <div className="font-semibold">{x.subject}</div>
                    <div className="mt-1 flex items-center justify-between text-xs text-slate-500"><span>{new Date(x.updatedAt).toLocaleDateString("pt-BR")}</span><span className={`badge ${ST[x.status][1]}`}>{ST[x.status][0]}</span></div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title={t ? t.subject : "Conversa"} className="lg:col-span-3">
          {t ? <TicketThread t={t} onReply={() => mutate()} /> : <Empty>Selecione um chamado para ver a conversa.</Empty>}
        </Card>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Novo chamado">
        <form onSubmit={create} className="space-y-4">
          {err && <Notice tone="error">{err}</Notice>}
          <Field label="Assunto"><input name="subject" required minLength={3} className="input" /></Field>
          <Field label="Mensagem"><textarea name="message" required minLength={3} className="input min-h-32" /></Field>
          <div className="flex justify-end gap-2"><button type="button" className="btn-outline" onClick={() => setOpen(false)}>Cancelar</button><button className="btn-primary">Enviar</button></div>
        </form>
      </Modal>
    </div>
  );
}

"use client";
import useSWR from "swr";
import { useState } from "react";
import { api } from "@/lib/client";
import { Card, Empty } from "@/components/ui";
import { ST, TicketThread, type Ticket } from "@/components/TicketThread";

type AdminTicket = Ticket & { user: { name: string; email: string } };

export default function AdminSuporte() {
  const { data = [], mutate } = useSWR<AdminTicket[]>("/api/admin/tickets", (u: string) => api<never>(u));
  const [sel, setSel] = useState<string | null>(null);
  const t = data.find((x) => x.id === sel);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Suporte ao cliente</h1>
        <p className="text-sm text-slate-500">Responda os chamados dos clientes. Chamados abertos aparecem primeiro.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-5">
        <Card title={`Chamados (${data.filter((x) => x.status === "OPEN").length} aguardando)`} className="lg:col-span-2">
          {data.length === 0 ? <Empty>Nenhum chamado.</Empty> : (
            <ul className="max-h-[70vh] space-y-2 overflow-y-auto">
              {data.map((x) => (
                <li key={x.id}>
                  <button onClick={() => setSel(x.id)} className={`w-full rounded-xl border p-3 text-left text-sm ${sel === x.id ? "border-emerald-500 bg-emerald-50/40" : "border-slate-200 hover:bg-slate-50"}`}>
                    <div className="font-semibold">{x.subject}</div>
                    <div className="text-xs text-slate-500">{x.user.name} · {x.user.email}</div>
                    <div className="mt-1 flex items-center justify-between text-xs text-slate-500"><span>{new Date(x.updatedAt).toLocaleString("pt-BR")}</span><span className={`badge ${ST[x.status][1]}`}>{ST[x.status][0]}</span></div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title={t ? `${t.subject} — ${t.user.name}` : "Conversa"} className="lg:col-span-3">
          {t ? <TicketThread t={t} onReply={() => mutate()} staff /> : <Empty>Selecione um chamado.</Empty>}
        </Card>
      </div>
    </div>
  );
}

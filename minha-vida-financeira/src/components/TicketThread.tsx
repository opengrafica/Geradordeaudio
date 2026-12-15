"use client";
import { useState } from "react";
import { api } from "@/lib/client";

export interface Ticket { id: string; subject: string; status: "OPEN" | "ANSWERED" | "CLOSED"; updatedAt: string; messages: { id: string; body: string; fromStaff: boolean; createdAt: string }[] }
export const ST = { OPEN: ["Aguardando suporte", "bg-gold-50 text-gold-700"], ANSWERED: ["Respondido", "bg-emerald-50 text-emerald-700"], CLOSED: ["Encerrado", "bg-slate-100 text-slate-600"] } as const;

export function TicketThread({ t, onReply, staff }: { t: Ticket; onReply: () => void; staff?: boolean }) {
  const [text, setText] = useState("");
  async function send(close = false) {
    await api(`/api/support/${t.id}`, { method: "POST", body: { message: text || undefined, close } });
    setText("");
    onReply();
  }
  return (
    <div>
      <ul className="space-y-3">
        {t.messages.map((m) => (
          <li key={m.id} className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${m.fromStaff ? "bg-navy-50 text-navy-900" : "ml-auto bg-emerald-50 text-emerald-900"}`}>
            <div className="mb-0.5 text-[11px] font-semibold opacity-70">{m.fromStaff ? "Suporte" : staff ? "Cliente" : "Você"} · {new Date(m.createdAt).toLocaleString("pt-BR")}</div>
            <div className="whitespace-pre-wrap">{m.body}</div>
          </li>
        ))}
      </ul>
      {t.status !== "CLOSED" && (
        <div className="mt-4 space-y-2">
          <textarea className="input min-h-24" value={text} onChange={(e) => setText(e.target.value)} placeholder="Escreva sua mensagem…" />
          <div className="flex justify-end gap-2">
            <button className="btn-outline btn-sm" onClick={() => send(true)}>Encerrar chamado</button>
            <button className="btn-primary btn-sm" disabled={!text.trim()} onClick={() => send(false)}>Enviar</button>
          </div>
        </div>
      )}
    </div>
  );
}


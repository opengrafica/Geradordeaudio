"use client";
import { useState } from "react";
import { Download, Trash2 } from "lucide-react";
import { api, fmtDate, refresh, useData } from "@/lib/client";
import { Card, Empty, Field, Modal, Notice } from "@/components/ui";
import { formToObject } from "@/components/common";

export function ProfileForms({ name, email, phone, consentAt }: { name: string; email: string; phone: string; consentAt: string | null }) {
  const [msg, setMsg] = useState<{ t: "success" | "error"; m: string } | null>(null);
  const [del, setDel] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>, kind: "data" | "password") {
    e.preventDefault();
    const form = e.currentTarget;
    const body = formToObject(form);
    if (kind === "password" && body.newPassword !== body.confirm) return setMsg({ t: "error", m: "As senhas não conferem." });
    delete body.confirm;
    try {
      await api("/api/account", { method: "PATCH", body });
      setMsg({ t: "success", m: kind === "password" ? "Senha alterada com sucesso." : "Dados atualizados." });
      if (kind === "password") form.reset();
    } catch (err) {
      setMsg({ t: "error", m: (err as Error).message });
    }
  }
  async function deleteAccount(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      await api("/api/account", { method: "DELETE", body: { password: new FormData(e.currentTarget).get("password") } });
      window.location.href = "/";
    } catch (err) {
      setMsg({ t: "error", m: (err as Error).message });
      setDel(false);
    }
  }
  return (
    <>
      {msg && <Notice tone={msg.t}>{msg.m}</Notice>}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Dados pessoais">
          <form onSubmit={(e) => submit(e, "data")} className="space-y-4">
            <Field label="Nome"><input name="name" defaultValue={name} required className="input" /></Field>
            <Field label="E-mail" hint="Para alterar o e-mail, fale com o suporte."><input value={email} disabled className="input bg-slate-50" /></Field>
            <Field label="Celular"><input name="phone" defaultValue={phone} className="input" /></Field>
            <button className="btn-primary">Salvar</button>
          </form>
        </Card>
        <Card title="Alterar senha">
          <form onSubmit={(e) => submit(e, "password")} className="space-y-4">
            <Field label="Senha atual"><input name="currentPassword" type="password" required autoComplete="current-password" className="input" /></Field>
            <Field label="Nova senha"><input name="newPassword" type="password" minLength={8} required autoComplete="new-password" className="input" /></Field>
            <Field label="Confirmar nova senha"><input name="confirm" type="password" minLength={8} required autoComplete="new-password" className="input" /></Field>
            <button className="btn-primary">Alterar senha</button>
          </form>
        </Card>
      </div>
      <Card title="Privacidade e seus dados (LGPD)">
        <p className="text-sm text-slate-600">Consentimento registrado em {consentAt ? fmtDate(consentAt) : "—"}. Você pode baixar uma cópia de todos os seus dados ou excluir sua conta definitivamente a qualquer momento.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href="/api/account/export" className="btn-outline"><Download size={16} /> Exportar meus dados (JSON)</a>
          <button className="btn-danger" onClick={() => setDel(true)}><Trash2 size={16} /> Excluir minha conta</button>
        </div>
      </Card>
      <Modal open={del} onClose={() => setDel(false)} title="Excluir conta definitivamente">
        <form onSubmit={deleteAccount} className="space-y-4">
          <Notice tone="error">Todos os seus dados financeiros, metas, simulações e progresso serão apagados de forma permanente. Esta ação não pode ser desfeita.</Notice>
          <Field label="Confirme sua senha"><input name="password" type="password" required className="input" /></Field>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-outline" onClick={() => setDel(false)}>Cancelar</button>
            <button className="btn-danger">Excluir tudo</button>
          </div>
        </form>
      </Modal>
    </>
  );
}

interface Sim { id: string; kind: string; title: string; createdAt: string; result: Record<string, unknown> }
const KINDS: Record<string, string> = { simulador: "Simulador", dividas: "Dívidas", reserva: "Reserva", "juros-simples": "Juros simples", "juros-compostos": "Juros compostos", aportes: "Aportes", rendimento: "Rendimento", inflacao: "Inflação", "rentabilidade-real": "Rentab. real", meta: "Meta", "prazo-patrimonio": "Prazo", comparacao: "Comparação" };

export function SimulationHistory() {
  const { rows } = useData<Sim>("simulations");
  async function remove(id: string) {
    await api(`/api/data/simulations/${id}`, { method: "DELETE" });
    refresh("simulations");
  }
  return (
    <Card title="Histórico de simulações">
      {rows.length === 0 ? (
        <Empty>Use “Salvar” nas calculadoras, no simulador, no plano de dívidas ou na reserva para guardar simulações aqui.</Empty>
      ) : (
        <ul className="divide-y divide-slate-100">
          {rows.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <div className="min-w-0">
                <span className="badge mr-2 bg-navy-50 text-navy-700">{KINDS[s.kind] ?? s.kind}</span>
                <span className="font-medium">{s.title}</span>
                <div className="text-xs text-slate-500">{new Date(s.createdAt).toLocaleString("pt-BR")}</div>
              </div>
              <button className="btn-ghost btn-sm text-rose-600" onClick={() => remove(s.id)} aria-label="Excluir simulação"><Trash2 size={15} /></button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

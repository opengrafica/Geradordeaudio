"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { api } from "@/lib/client";
import { Field, Modal, Notice } from "@/components/ui";

export function ClientActions({ id, name, status, role, hasAccess }: { id: string; name: string; status: string; role: string; hasAccess: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function act(body: object, confirmMsg?: string) {
    if (confirmMsg && !confirm(confirmMsg)) return;
    setBusy(true);
    try {
      await api(`/api/admin/users/${id}`, { method: "PATCH", body });
      router.refresh();
    } catch (e) {
      alert((e as Error).message);
    }
    setBusy(false);
  }
  async function onSelect(v: string) {
    if (v === "grant1") return act({ grantMonths: 1 });
    if (v === "grant6") return act({ grantMonths: 6 });
    if (v === "grant12") return act({ grantMonths: 12 });
    if (v === "grant7d") return act({ grantDays: 7 });
    if (v === "revoke") return act({ revokeAccess: true }, `Revogar o acesso de ${name}?`);
    if (v === "block") return act({ status: "BLOCKED" }, `Bloquear ${name}? O cliente não conseguirá mais entrar.`);
    if (v === "unblock") return act({ status: "ACTIVE" });
    if (v === "admin") return act({ role: "ADMIN" }, `Tornar ${name} administrador?`);
    if (v === "user") return act({ role: "USER" }, `Remover privilégios de administrador de ${name}?`);
    if (v === "password") {
      const pw = prompt(`Nova senha para ${name} (mínimo 8 caracteres):`);
      if (pw) return act({ newPassword: pw });
    }
    if (v === "delete") {
      if (!confirm(`Excluir DEFINITIVAMENTE ${name} e todos os seus dados?`)) return;
      await api(`/api/admin/users/${id}`, { method: "DELETE" }).catch((e) => alert(e.message));
      router.refresh();
    }
  }
  return (
    <select disabled={busy} className="input w-auto py-1.5 text-xs" value="" onChange={(e) => onSelect(e.target.value)} aria-label={`Ações para ${name}`}>
      <option value="" disabled>Ações…</option>
      <optgroup label="Acesso">
        <option value="grant7d">Liberar +7 dias</option>
        <option value="grant1">Liberar +1 mês</option>
        <option value="grant6">Liberar +6 meses</option>
        <option value="grant12">Liberar +12 meses</option>
        {hasAccess && <option value="revoke">Revogar acesso</option>}
      </optgroup>
      <optgroup label="Conta">
        {status === "BLOCKED" ? <option value="unblock">Desbloquear</option> : <option value="block">Bloquear</option>}
        <option value="password">Redefinir senha</option>
        {role === "ADMIN" ? <option value="user">Remover admin</option> : <option value="admin">Tornar admin</option>}
        <option value="delete">Excluir cliente</option>
      </optgroup>
    </select>
  );
}

export function NewClient() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    try {
      await api("/api/admin/users", { method: "POST", body: { name: fd.get("name"), email: fd.get("email"), phone: fd.get("phone") || undefined, password: fd.get("password"), months: Number(fd.get("months")), role: fd.get("role") } });
      setOpen(false);
      router.refresh();
    } catch (er) {
      setErr((er as Error).message);
    }
  }
  return (
    <>
      <button className="btn-primary" onClick={() => setOpen(true)}><Plus size={16} /> Cadastrar cliente</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Cadastrar cliente">
        <form onSubmit={submit} className="space-y-4">
          {err && <Notice tone="error">{err}</Notice>}
          <Field label="Nome"><input name="name" required className="input" /></Field>
          <Field label="E-mail"><input name="email" type="email" required className="input" /></Field>
          <Field label="Celular"><input name="phone" className="input" /></Field>
          <Field label="Senha inicial" hint="Informe ao cliente e peça para trocar no perfil."><input name="password" required minLength={8} className="input" /></Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Liberar acesso por">
              <select name="months" className="input" defaultValue="1"><option value="0">Não liberar</option><option value="1">1 mês</option><option value="6">6 meses</option><option value="12">12 meses</option></select>
            </Field>
            <Field label="Perfil"><select name="role" className="input"><option value="USER">Cliente</option><option value="ADMIN">Administrador</option></select></Field>
          </div>
          <div className="flex justify-end gap-2"><button type="button" className="btn-outline" onClick={() => setOpen(false)}>Cancelar</button><button className="btn-primary">Cadastrar</button></div>
        </form>
      </Modal>
    </>
  );
}

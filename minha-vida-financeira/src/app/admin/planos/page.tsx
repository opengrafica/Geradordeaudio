"use client";
import useSWR from "swr";
import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/client";
import { brl } from "@/lib/finance";
import { Card, Field, Modal, Notice } from "@/components/ui";

interface Plan { id: string; slug: string; name: string; interval: string; months: number; priceCents: number; description: string; features: string[]; highlight: boolean; active: boolean }

export default function Planos() {
  const { data = [], mutate } = useSWR<Plan[]>("/api/admin/plans", (u: string) => api<never>(u));
  const [edit, setEdit] = useState<Partial<Plan> | null>(null);
  const [err, setErr] = useState("");
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = {
      slug: fd.get("slug"), name: fd.get("name"), interval: fd.get("interval"), months: Number(fd.get("months")),
      priceCents: Math.round(Number(fd.get("price")) * 100), description: fd.get("description") ?? "",
      features: String(fd.get("features") ?? "").split("\n").map((s) => s.trim()).filter(Boolean),
      highlight: fd.get("highlight") === "on", active: fd.get("active") === "on",
    };
    try {
      if (edit?.id) await api(`/api/admin/plans/${edit.id}`, { method: "PATCH", body });
      else await api("/api/admin/plans", { method: "POST", body });
      setEdit(null);
      mutate();
    } catch (er) {
      setErr((er as Error).message);
    }
  }
  async function remove(p: Plan) {
    if (!confirm(`Excluir o plano ${p.name}?`)) return;
    try {
      await api(`/api/admin/plans/${p.id}`, { method: "DELETE" });
      mutate();
    } catch (er) {
      alert((er as Error).message);
    }
  }
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Planos e preços</h1>
          <p className="text-sm text-slate-500">Os planos ativos aparecem automaticamente na página de vendas.</p>
        </div>
        <button className="btn-primary" onClick={() => { setErr(""); setEdit({ interval: "MONTHLY", months: 1, active: true, features: [] }); }}><Plus size={16} /> Novo plano</button>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {data.map((p) => (
          <Card key={p.id}>
            <div className="flex items-start justify-between">
              <div>
                <div className="text-lg font-bold">{p.name} {p.highlight && <span className="badge bg-gold-100 text-gold-700">destaque</span>}</div>
                <div className="text-xs text-slate-500">/{p.slug} · {p.months} {p.months === 1 ? "mês" : "meses"}</div>
              </div>
              <span className={`badge ${p.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{p.active ? "Ativo" : "Inativo"}</span>
            </div>
            <div className="mt-3 text-3xl font-extrabold">{brl(p.priceCents / 100)}</div>
            <p className="mt-2 text-sm text-slate-600">{p.description}</p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            <div className="mt-4 flex gap-2">
              <button className="btn-outline btn-sm" onClick={() => { setErr(""); setEdit(p); }}><Pencil size={14} /> Editar</button>
              <button className="btn-ghost btn-sm text-rose-600" onClick={() => remove(p)}><Trash2 size={14} /> Excluir</button>
            </div>
          </Card>
        ))}
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Editar plano" : "Novo plano"}>
        {edit && (
          <form onSubmit={save} className="space-y-4">
            {err && <Notice tone="error">{err}</Notice>}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nome"><input name="name" defaultValue={edit.name} required className="input" /></Field>
              <Field label="Identificador (URL)"><input name="slug" defaultValue={edit.slug} required pattern="[a-z0-9-]+" className="input" /></Field>
              <Field label="Periodicidade">
                <select name="interval" defaultValue={edit.interval} className="input"><option value="MONTHLY">Mensal</option><option value="SEMIANNUAL">Semestral</option><option value="ANNUAL">Anual</option></select>
              </Field>
              <Field label="Meses de acesso"><input name="months" type="number" min={1} max={60} defaultValue={edit.months} required className="input" /></Field>
              <Field label="Preço (R$)"><input name="price" type="number" step="0.01" min="1" defaultValue={edit.priceCents ? edit.priceCents / 100 : undefined} required className="input" /></Field>
            </div>
            <Field label="Descrição"><input name="description" defaultValue={edit.description} className="input" /></Field>
            <Field label="Benefícios (um por linha)"><textarea name="features" defaultValue={edit.features?.join("\n")} className="input min-h-28" /></Field>
            <div className="flex gap-6 text-sm">
              <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={edit.active} className="accent-emerald-600" /> Ativo</label>
              <label className="flex items-center gap-2"><input type="checkbox" name="highlight" defaultChecked={edit.highlight} className="accent-emerald-600" /> Destacar como “mais escolhido”</label>
            </div>
            <div className="flex justify-end gap-2"><button type="button" className="btn-outline" onClick={() => setEdit(null)}>Cancelar</button><button className="btn-primary">Salvar</button></div>
          </form>
        )}
      </Modal>
    </div>
  );
}

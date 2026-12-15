"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/client";
import { Field, Modal, Notice } from "@/components/ui";

interface Lesson { id?: string; module: number; order: number; slug: string; title: string; summary: string; content: string; exercises: unknown[]; activity: string; published: boolean }
const EMPTY: Lesson = { module: 11, order: 1, slug: "", title: "", summary: "", content: "## Introdução\n\nEscreva o conteúdo da aula em Markdown.", exercises: [], activity: "", published: true };
const EX_EXAMPLE = `[\n  {\n    "question": "Pergunta?",\n    "options": ["Opção A", "Opção B", "Opção C"],\n    "answer": 1,\n    "explanation": "Por que a B está correta."\n  }\n]`;

export function LessonEditor({ id }: { id?: string }) {
  const router = useRouter();
  const [l, setL] = useState<Lesson | null>(null);
  const [ex, setEx] = useState("");
  const [err, setErr] = useState("");
  async function open() {
    setErr("");
    const data = id ? await api<Lesson>(`/api/admin/lessons/${id}`) : EMPTY;
    setL(data);
    setEx(data.exercises.length ? JSON.stringify(data.exercises, null, 2) : "[]");
  }
  async function save() {
    if (!l) return;
    let exercises: unknown;
    try {
      exercises = JSON.parse(ex || "[]");
    } catch {
      return setErr("Exercícios: JSON inválido. Veja o exemplo.");
    }
    const body = { module: Number(l.module), order: Number(l.order), slug: l.slug, title: l.title, summary: l.summary, content: l.content, exercises, activity: l.activity, published: l.published };
    try {
      if (id) await api(`/api/admin/lessons/${id}`, { method: "PATCH", body });
      else await api("/api/admin/lessons", { method: "POST", body });
      setL(null);
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
    }
  }
  async function remove() {
    if (!id || !confirm("Excluir esta aula e o progresso dos alunos nela?")) return;
    await api(`/api/admin/lessons/${id}`, { method: "DELETE" });
    setL(null);
    router.refresh();
  }
  return (
    <>
      {id ? <button className="btn-ghost btn-sm" onClick={open}><Pencil size={15} /> Editar</button> : <button className="btn-primary" onClick={open}><Plus size={16} /> Nova aula</button>}
      <Modal open={!!l} onClose={() => setL(null)} title={id ? "Editar aula" : "Nova aula"} wide>
        {l && (
          <div className="space-y-4">
            {err && <Notice tone="error">{err}</Notice>}
            <div className="grid gap-4 sm:grid-cols-4">
              <Field label="Módulo"><input type="number" min={1} className="input" value={l.module} onChange={(e) => setL({ ...l, module: Number(e.target.value) })} /></Field>
              <Field label="Ordem"><input type="number" min={1} className="input" value={l.order} onChange={(e) => setL({ ...l, order: Number(e.target.value) })} /></Field>
              <Field label="Identificador (URL)" className="sm:col-span-2"><input className="input" value={l.slug} onChange={(e) => setL({ ...l, slug: e.target.value })} placeholder="ex.: previdencia-privada" /></Field>
            </div>
            <Field label="Título"><input className="input" value={l.title} onChange={(e) => setL({ ...l, title: e.target.value })} /></Field>
            <Field label="Resumo"><input className="input" value={l.summary} onChange={(e) => setL({ ...l, summary: e.target.value })} /></Field>
            <Field label="Conteúdo (Markdown: ## títulos, **negrito**, listas, tabelas)"><textarea className="input min-h-64 font-mono text-xs" value={l.content} onChange={(e) => setL({ ...l, content: e.target.value })} /></Field>
            <Field label="Atividade prática"><textarea className="input min-h-20" value={l.activity} onChange={(e) => setL({ ...l, activity: e.target.value })} /></Field>
            <Field label="Exercícios (JSON)" hint={<>“answer” é o índice da opção correta, começando em 0. Exemplo: <pre className="mt-1 overflow-x-auto rounded bg-slate-50 p-2">{EX_EXAMPLE}</pre></>}>
              <textarea className="input min-h-40 font-mono text-xs" value={ex} onChange={(e) => setEx(e.target.value)} />
            </Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={l.published} onChange={(e) => setL({ ...l, published: e.target.checked })} className="accent-emerald-600" /> Publicada (visível aos clientes)</label>
            <div className="flex justify-between gap-2">
              {id ? <button className="btn-ghost text-rose-600" onClick={remove}><Trash2 size={16} /> Excluir</button> : <span />}
              <div className="flex gap-2"><button className="btn-outline" onClick={() => setL(null)}>Cancelar</button><button className="btn-primary" onClick={save}>Salvar aula</button></div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

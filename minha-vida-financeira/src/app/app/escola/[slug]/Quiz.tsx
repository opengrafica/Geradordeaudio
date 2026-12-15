"use client";
import { useState } from "react";
import { clsx } from "clsx";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client";

export interface Exercise { question: string; options: string[]; answer: number; explanation: string }

export function Quiz({ lessonId, exercises, previousScore }: { lessonId: string; exercises: Exercise[]; previousScore: number | null }) {
  const router = useRouter();
  const [answers, setAnswers] = useState<(number | null)[]>(exercises.map(() => null));
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const correct = exercises.filter((e, i) => answers[i] === e.answer).length;
  const score = exercises.length ? Math.round((correct / exercises.length) * 100) : 100;

  async function finish() {
    setChecked(true);
    setSaving(true);
    await api(`/api/lessons/${lessonId}/complete`, { method: "POST", body: { score } }).catch(() => null);
    setSaving(false);
    router.refresh();
  }

  if (!exercises.length)
    return (
      <div className="card flex items-center justify-between">
        <span className="text-sm text-slate-600">{previousScore !== null ? "Aula concluída ✓" : "Terminou a leitura?"}</span>
        <button className="btn-primary" onClick={finish} disabled={saving}>Marcar como concluída</button>
      </div>
    );

  return (
    <div className="card">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold">Exercícios</h2>
        {previousScore !== null && <span className="badge bg-emerald-50 text-emerald-700">Concluída · {previousScore}%</span>}
      </div>
      <ol className="space-y-6">
        {exercises.map((e, i) => (
          <li key={i}>
            <div className="font-semibold text-navy-900">{i + 1}. {e.question}</div>
            <div className="mt-2 space-y-2">
              {e.options.map((o, j) => {
                const chosen = answers[i] === j;
                const right = checked && j === e.answer;
                const wrong = checked && chosen && j !== e.answer;
                return (
                  <label key={j} className={clsx("flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm transition", right ? "border-emerald-500 bg-emerald-50" : wrong ? "border-rose-400 bg-rose-50" : chosen ? "border-navy-400 bg-navy-50" : "border-slate-200 hover:bg-slate-50")}>
                    <input type="radio" name={`q${i}`} checked={chosen} disabled={checked} onChange={() => setAnswers(answers.map((a, k) => (k === i ? j : a)))} className="accent-emerald-600" />
                    {o}
                  </label>
                );
              })}
            </div>
            {checked && <p className={clsx("mt-2 text-sm", answers[i] === e.answer ? "text-emerald-700" : "text-rose-700")}>{answers[i] === e.answer ? "✓ Correto! " : "✗ Não foi dessa vez. "}<span className="text-slate-600">{e.explanation}</span></p>}
          </li>
        ))}
      </ol>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {!checked ? (
          <button className="btn-primary" disabled={answers.some((a) => a === null)} onClick={finish}>Corrigir e concluir aula</button>
        ) : (
          <>
            <span className="text-sm font-semibold">Você acertou {correct} de {exercises.length} ({score}%). {saving ? "Salvando…" : "Progresso salvo!"}</span>
            <button className="btn-outline" onClick={() => { setChecked(false); setAnswers(exercises.map(() => null)); }}>Refazer</button>
          </>
        )}
      </div>
    </div>
  );
}

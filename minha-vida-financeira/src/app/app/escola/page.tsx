import Link from "next/link";
import { CircleCheck, PlayCircle } from "lucide-react";
import { requirePageUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Progress } from "@/components/ui";
import { temVideo } from "@/lib/videoaulas";

export const metadata = { title: "Escola financeira" };

export default async function Escola() {
  const user = await requirePageUser();
  const [lessons, progress] = await Promise.all([
    prisma.lesson.findMany({ where: { published: true }, orderBy: [{ module: "asc" }, { order: "asc" }], select: { id: true, module: true, order: true, slug: true, title: true, summary: true } }),
    prisma.lessonProgress.findMany({ where: { userId: user.id } }),
  ]);
  const done = new Map(progress.map((p) => [p.lessonId, p]));
  const pct = lessons.length ? (progress.filter((p) => lessons.some((l) => l.id === p.lessonId)).length / lessons.length) * 100 : 0;
  const next = lessons.find((l) => !done.has(l.id));
  return (
    <div className="space-y-6">
      <div className="card bg-gradient-to-br from-navy-800 to-navy-950 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">Escola de Educação Financeira</h1>
            <p className="mt-1 text-slate-300">{lessons.length} aulas com exemplos, exercícios e atividades práticas.</p>
          </div>
          {next && <Link href={`/app/escola/${next.slug}`} className="btn-gold"><PlayCircle size={18} /> {pct ? "Continuar" : "Começar"}: Módulo {next.module}</Link>}
        </div>
        <div className="mt-5">
          <div className="mb-1 flex justify-between text-sm text-slate-300"><span>Seu progresso</span><span>{Math.round(pct)}%</span></div>
          <Progress value={pct} tone="gold" />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {lessons.map((l) => {
          const p = done.get(l.id);
          return (
            <Link key={l.id} href={`/app/escola/${l.slug}`} className="card flex gap-4 transition hover:-translate-y-0.5 hover:shadow-lg">
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg font-extrabold ${p ? "bg-emerald-600 text-white" : "bg-navy-800 text-gold-300"}`}>
                {p ? <CircleCheck /> : l.module}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold uppercase tracking-wide text-gold-600">Módulo {l.module}{l.order > 1 ? ` · Aula ${l.order}` : ""}</div>
                <div className="font-bold text-navy-900">{l.title}</div>
                <p className="mt-1 line-clamp-2 text-sm text-slate-600">{l.summary}</p>
                {temVideo(l.slug) && <div className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-navy-700"><PlayCircle size={14} /> Videoaula</div>}
                {p && <div className="mt-1 text-xs font-semibold text-emerald-700">Concluída · {p.score}% de acertos</div>}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

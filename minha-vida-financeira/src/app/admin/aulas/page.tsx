import { prisma } from "@/lib/db";
import { Card } from "@/components/ui";
import { LessonEditor } from "./LessonEditor";

export const metadata = { title: "Aulas" };

export default async function Aulas() {
  const [lessons, counts] = await Promise.all([
    prisma.lesson.findMany({ orderBy: [{ module: "asc" }, { order: "asc" }], select: { id: true, module: true, order: true, slug: true, title: true, published: true } }),
    prisma.lessonProgress.groupBy({ by: ["lessonId"], _count: true, _avg: { score: true } }),
  ]);
  const stats = new Map(counts.map((c) => [c.lessonId, c]));
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Cadastro de aulas</h1>
          <p className="text-sm text-slate-500">Crie e edite aulas da Escola de Educação Financeira (conteúdo em Markdown).</p>
        </div>
        <LessonEditor />
      </div>
      <Card>
        <div className="-mx-5 overflow-x-auto">
          <table className="table min-w-[640px]">
            <thead><tr><th className="pl-5">Módulo</th><th>Aula</th><th>Situação</th><th className="text-right">Concluíram</th><th className="text-right">Média de acertos</th><th className="pr-5 text-right" /></tr></thead>
            <tbody>
              {lessons.map((l) => {
                const s = stats.get(l.id);
                return (
                  <tr key={l.id}>
                    <td className="pl-5">{l.module}.{l.order}</td>
                    <td><div className="font-medium">{l.title}</div><div className="text-xs text-slate-500">/{l.slug}</div></td>
                    <td>{l.published ? <span className="badge bg-emerald-50 text-emerald-700">Publicada</span> : <span className="badge bg-slate-100 text-slate-500">Rascunho</span>}</td>
                    <td className="text-right">{s?._count ?? 0}</td>
                    <td className="text-right">{s?._avg.score != null ? `${Math.round(s._avg.score)}%` : "—"}</td>
                    <td className="pr-5 text-right"><LessonEditor id={l.id} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

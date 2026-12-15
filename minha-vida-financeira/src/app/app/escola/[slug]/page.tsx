import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowLeft, ArrowRight, ClipboardList } from "lucide-react";
import { requirePageUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { videoDaAula } from "@/lib/videoaulas";
import { Quiz, type Exercise } from "./Quiz";

export default async function Aula({ params }: { params: Promise<{ slug: string }> }) {
  const user = await requirePageUser();
  const { slug } = await params;
  const lesson = await prisma.lesson.findFirst({ where: { slug, published: true } });
  if (!lesson) notFound();
  const [all, progress] = await Promise.all([
    prisma.lesson.findMany({ where: { published: true }, orderBy: [{ module: "asc" }, { order: "asc" }], select: { slug: true, title: true } }),
    prisma.lessonProgress.findUnique({ where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } } }),
  ]);
  const idx = all.findIndex((l) => l.slug === slug);
  const prev = all[idx - 1];
  const next = all[idx + 1];
  const video = videoDaAula(lesson.slug);
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/app/escola" className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-navy-800"><ArrowLeft size={16} /> Escola</Link>
      <div>
        <div className="text-xs font-semibold uppercase tracking-wide text-gold-600">Módulo {lesson.module}</div>
        <h1 className="page-title mt-1">{lesson.title}</h1>
        <p className="mt-2 text-slate-600">{lesson.summary}</p>
      </div>
      {video && (
        <div className="overflow-hidden rounded-2xl bg-navy-950 shadow-lg">
          <video src={video.src} poster={video.poster} controls playsInline preload="metadata" className="aspect-video w-full">
            Seu navegador não suporta vídeo.
          </video>
        </div>
      )}
      <article className="card prose-mvf">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{lesson.content}</ReactMarkdown>
      </article>
      {lesson.activity && (
        <div className="card border-emerald-200 bg-emerald-50/50">
          <div className="flex items-center gap-2 font-bold text-emerald-800"><ClipboardList size={18} /> Atividade prática</div>
          <div className="prose-mvf mt-2"><ReactMarkdown remarkPlugins={[remarkGfm]}>{lesson.activity}</ReactMarkdown></div>
        </div>
      )}
      <Quiz lessonId={lesson.id} exercises={lesson.exercises as unknown as Exercise[]} previousScore={progress?.score ?? null} />
      <div className="flex justify-between gap-3">
        {prev ? <Link href={`/app/escola/${prev.slug}`} className="btn-outline"><ArrowLeft size={16} /> Anterior</Link> : <span />}
        {next && <Link href={`/app/escola/${next.slug}`} className="btn-navy">Próxima aula <ArrowRight size={16} /></Link>}
      </div>
    </div>
  );
}

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export function LegalPage({ title, updated, md }: { title: string; updated: string; md: string }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="page-title">{title}</h1>
      <p className="mt-2 text-sm text-slate-500">Última atualização: {updated}</p>
      <article className="prose-mvf mt-6">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{md}</ReactMarkdown>
      </article>
    </div>
  );
}

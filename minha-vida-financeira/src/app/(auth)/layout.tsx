import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-navy-900 p-10 text-white md:flex">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,.25),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(212,171,53,.2),transparent_50%)]" />
        <div className="relative"><Logo light /></div>
        <div className="relative">
          <p className="text-3xl font-extrabold leading-snug">“Não é sobre quanto você ganha. É sobre o que você faz com o que ganha.”</p>
          <p className="mt-4 text-slate-300">Organize suas finanças, saia das dívidas e construa seu patrimônio passo a passo.</p>
        </div>
        <p className="relative text-xs text-slate-400">Plataforma educacional. Não fazemos recomendação individual de investimentos.</p>
      </div>
      <div className="flex flex-col items-center justify-center px-4 py-10">
        <div className="mb-8 md:hidden"><Logo /></div>
        <div className="w-full max-w-md">{children}</div>
        <Link href="/" className="mt-8 text-sm text-slate-500 hover:text-navy-800">← Voltar ao site</Link>
      </div>
    </div>
  );
}

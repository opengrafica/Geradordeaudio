import Link from "next/link";
import { Logo } from "./Logo";
import { DISCLAIMER } from "@/lib/constants";
import { currentUser } from "@/lib/auth";

export async function PublicHeader() {
  const user = await currentUser();
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-900/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Logo light />
        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-200 md:flex">
          <Link href="/#recursos" className="hover:text-white">Recursos</Link>
          <Link href="/#escola" className="hover:text-white">Escola</Link>
          <Link href="/planos" className="hover:text-white">Planos</Link>
          <Link href="/contato" className="hover:text-white">Suporte</Link>
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <Link href={user.role === "ADMIN" ? "/admin" : "/app"} className="btn-gold btn-sm sm:btn">Acessar painel</Link>
          ) : (
            <>
              <Link href="/login" className="btn btn-sm text-white hover:bg-white/10 sm:btn">Entrar</Link>
              <Link href="/cadastro" className="btn-primary btn-sm sm:btn">Começar agora</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="bg-navy-950 text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-md text-sm leading-6 text-slate-400">{DISCLAIMER}</p>
        </div>
        <div className="text-sm">
          <div className="mb-3 font-semibold text-white">Plataforma</div>
          <ul className="space-y-2">
            <li><Link href="/planos" className="hover:text-white">Planos e preços</Link></li>
            <li><Link href="/cadastro" className="hover:text-white">Criar conta</Link></li>
            <li><Link href="/login" className="hover:text-white">Área do cliente</Link></li>
            <li><Link href="/contato" className="hover:text-white">Suporte</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <div className="mb-3 font-semibold text-white">Legal</div>
          <ul className="space-y-2">
            <li><Link href="/termos" className="hover:text-white">Termos de uso</Link></li>
            <li><Link href="/privacidade" className="hover:text-white">Política de privacidade (LGPD)</Link></li>
            <li><Link href="/aviso-legal" className="hover:text-white">Aviso legal</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-slate-500">© {new Date().getFullYear()} Minha Vida Financeira. Todos os direitos reservados.</div>
    </footer>
  );
}

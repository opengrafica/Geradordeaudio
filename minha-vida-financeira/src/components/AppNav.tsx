"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { clsx } from "clsx";
import {
  BookOpen, Calculator, ChartLine, CreditCard, FileText, HandCoins, LayoutDashboard, LifeBuoy, LogOut, Menu, PiggyBank, Receipt,
  Scale, Shield, Target, UserRound, Wallet, X, CalendarClock, Landmark, Users, BarChart3, Banknote, Settings,
} from "lucide-react";
import { Logo } from "./Logo";

type Item = { href: string; label: string; icon: typeof Wallet };
export const CLIENT_NAV: { group: string; items: Item[] }[] = [
  { group: "", items: [{ href: "/app", label: "Painel", icon: LayoutDashboard }] },
  {
    group: "Organização",
    items: [
      { href: "/app/lancamentos", label: "Lançamentos", icon: Receipt },
      { href: "/app/cartoes", label: "Cartões de crédito", icon: CreditCard },
      { href: "/app/contas", label: "Contas a pagar/receber", icon: CalendarClock },
      { href: "/app/planejamento", label: "Planejamento mensal", icon: Scale },
    ],
  },
  {
    group: "Proteção",
    items: [
      { href: "/app/dividas", label: "Sair das dívidas", icon: HandCoins },
      { href: "/app/reserva", label: "Reserva de emergência", icon: PiggyBank },
    ],
  },
  {
    group: "Crescimento",
    items: [
      { href: "/app/metas", label: "Metas", icon: Target },
      { href: "/app/investimentos", label: "Meus investimentos", icon: Landmark },
      { href: "/app/simulador", label: "Simulador", icon: ChartLine },
      { href: "/app/calculadoras", label: "Calculadoras", icon: Calculator },
    ],
  },
  {
    group: "Aprender e acompanhar",
    items: [
      { href: "/app/escola", label: "Escola financeira", icon: BookOpen },
      { href: "/app/relatorios", label: "Relatórios", icon: FileText },
    ],
  },
  {
    group: "Conta",
    items: [
      { href: "/app/perfil", label: "Meu perfil", icon: UserRound },
      { href: "/app/suporte", label: "Suporte", icon: LifeBuoy },
    ],
  },
];

export const ADMIN_NAV: { group: string; items: Item[] }[] = [
  { group: "", items: [{ href: "/admin", label: "Visão geral", icon: BarChart3 }] },
  {
    group: "Gestão",
    items: [
      { href: "/admin/clientes", label: "Clientes e acessos", icon: Users },
      { href: "/admin/pagamentos", label: "Pagamentos e vendas", icon: Banknote },
      { href: "/admin/planos", label: "Planos", icon: Settings },
      { href: "/admin/aulas", label: "Aulas", icon: BookOpen },
      { href: "/admin/suporte", label: "Suporte", icon: LifeBuoy },
    ],
  },
  { group: "Atalhos", items: [{ href: "/app", label: "Área do cliente", icon: Shield }] },
];

export function Sidebar({ nav, user, isAdmin, footer }: { nav: typeof CLIENT_NAV; user: { name: string; email: string }; isAdmin: boolean; footer?: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === "/app" || href === "/admin" ? path === href : path.startsWith(href));
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }
  const content = (
    <div className="flex h-full flex-col">
      <div className="px-4 py-5"><Logo light href={isAdmin && path.startsWith("/admin") ? "/admin" : "/app"} /></div>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-4">
        {nav.map((g) => (
          <div key={g.group || "main"}>
            {g.group && <div className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-navy-300">{g.group}</div>}
            <ul className="space-y-0.5">
              {g.items.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={() => setOpen(false)}
                    className={clsx(
                      "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition",
                      isActive(href) ? "bg-emerald-600 text-white shadow" : "text-slate-300 hover:bg-white/5 hover:text-white",
                    )}
                  >
                    <Icon size={18} className={isActive(href) ? "text-white" : "text-gold-400"} />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {isAdmin && !path.startsWith("/admin") && (
          <Link href="/admin" className="flex items-center gap-3 rounded-xl border border-gold-400/40 px-3 py-2 text-sm font-semibold text-gold-300 hover:bg-gold-400/10">
            <Shield size={18} /> Painel administrativo
          </Link>
        )}
      </nav>
      {footer}
      <div className="border-t border-white/10 p-4">
        <div className="truncate text-sm font-semibold text-white">{user.name}</div>
        <div className="truncate text-xs text-slate-400">{user.email}</div>
        <button onClick={logout} className="mt-3 flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white">
          <LogOut size={14} /> Sair
        </button>
      </div>
    </div>
  );
  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between bg-navy-900 px-4 py-3 lg:hidden">
        <Logo light href="/app" />
        <button onClick={() => setOpen(true)} className="rounded-lg p-2 text-white hover:bg-white/10" aria-label="Abrir menu"><Menu /></button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy-950/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-navy-900">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-5 rounded-lg p-1.5 text-white hover:bg-white/10" aria-label="Fechar menu"><X /></button>
            {content}
          </aside>
        </div>
      )}
      <aside className="fixed inset-y-0 left-0 hidden w-64 bg-navy-900 lg:block">{content}</aside>
    </>
  );
}

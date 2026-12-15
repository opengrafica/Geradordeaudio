import Link from "next/link";
import { requirePageUser, activeSubscription } from "@/lib/auth";
import { Sidebar, CLIENT_NAV } from "@/components/AppNav";
import { DISCLAIMER } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageUser();
  const sub = await activeSubscription(user.id);
  const daysLeft = sub ? Math.ceil((sub.endsAt.getTime() - Date.now()) / 86400_000) : null;
  const footer = sub ? (
    <div className="mx-3 mb-3 rounded-xl bg-white/5 p-3 text-xs text-slate-300">
      <div className="font-semibold text-gold-300">{sub.status === "TRIAL" ? "Teste grátis" : `Plano ${sub.plan?.name ?? "liberado"}`}</div>
      <div>Válido até {sub.endsAt.toLocaleDateString("pt-BR")}</div>
      {daysLeft !== null && daysLeft <= 7 && <Link href="/assinar" className="mt-2 inline-block font-semibold text-emerald-400">Renovar agora →</Link>}
    </div>
  ) : null;
  return (
    <div className="min-h-screen">
      <Sidebar nav={CLIENT_NAV} user={{ name: user.name, email: user.email }} isAdmin={user.role === "ADMIN"} footer={footer} />
      <div className="lg:pl-64">
        {sub?.status === "TRIAL" && (
          <div className="bg-gold-100 px-4 py-2 text-center text-sm text-gold-700">
            Você está no teste grátis ({daysLeft} {daysLeft === 1 ? "dia restante" : "dias restantes"}). <Link href="/assinar" className="font-semibold underline">Assine e mantenha seu acesso</Link>
          </div>
        )}
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">{children}</main>
        <footer className="mx-auto max-w-7xl px-4 pb-8 text-[11px] leading-5 text-slate-400 sm:px-6">{DISCLAIMER}</footer>
      </div>
    </div>
  );
}

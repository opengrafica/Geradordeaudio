import Link from "next/link";
import { Banknote, CircleCheck, Clock, LifeBuoy, TrendingUp, Users, Ban, Repeat } from "lucide-react";
import { adminStats } from "@/lib/adminStats";
import { prisma } from "@/lib/db";
import { brl, fmtPct } from "@/lib/finance";
import { Card, Stat } from "@/components/ui";
import { AdminRevenueChart } from "./AdminCharts";

export const metadata = { title: "Administração" };

export default async function AdminHome() {
  const s = await adminStats();
  const recent = await prisma.payment.findMany({ orderBy: { createdAt: "desc" }, take: 8, include: { user: { select: { name: true, email: true } }, plan: true } });
  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Visão geral do negócio</h1>
        <p className="text-sm text-slate-500">Indicadores de clientes, assinaturas e faturamento.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Faturamento do mês" value={brl(s.revenueMonth)} icon={<Banknote size={20} />} tone="emerald" />
        <Stat label="Receita recorrente (MRR)" value={brl(s.mrr)} hint={`ARR estimado ${brl(s.arr)}`} icon={<Repeat size={20} />} tone="gold" />
        <Stat label="Faturamento 12 meses" value={brl(s.revenue12)} hint={`Ticket médio ${brl(s.ticket)}`} icon={<TrendingUp size={20} />} tone="navy" />
        <Stat label="Pagamentos pendentes" value={s.pendingCount} icon={<Clock size={20} />} tone="gold" />
        <Stat label="Clientes cadastrados" value={s.users} icon={<Users size={20} />} tone="navy" />
        <Stat label="Assinantes ativos" value={s.active} hint={`${fmtPct(s.conversion, 1)} dos clientes`} icon={<CircleCheck size={20} />} tone="emerald" />
        <Stat label="Em teste grátis" value={s.trial} icon={<Clock size={20} />} tone="gold" />
        <Stat label="Bloqueados · chamados abertos" value={`${s.blocked} · ${s.openTickets}`} icon={<Ban size={20} />} tone="rose" />
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <Card title="Faturamento mensal (pagamentos aprovados)" className="xl:col-span-2">
          <AdminRevenueChart data={s.months} />
        </Card>
        <Card title="Vendas por plano (12 meses)">
          <ul className="space-y-3">
            {s.byPlan.map((p) => (
              <li key={p.name} className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-sm">
                <div><div className="font-semibold">{p.name}</div><div className="text-xs text-slate-500">{p.sales} vendas</div></div>
                <div className="font-bold">{brl(p.revenue)}</div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <Card title="Pagamentos recentes" action={<Link href="/admin/pagamentos" className="text-sm font-semibold text-emerald-700">Ver todos</Link>}>
        <div className="-mx-5 overflow-x-auto">
          <table className="table min-w-[600px]">
            <thead><tr><th className="pl-5">Data</th><th>Cliente</th><th>Plano</th><th>Status</th><th className="pr-5 text-right">Valor</th></tr></thead>
            <tbody>
              {recent.map((p) => (
                <tr key={p.id}>
                  <td className="pl-5">{p.createdAt.toLocaleDateString("pt-BR")}</td>
                  <td><div className="font-medium">{p.user.name}</div><div className="text-xs text-slate-500">{p.user.email}</div></td>
                  <td>{p.plan.name}</td>
                  <td>{p.status}</td>
                  <td className="pr-5 text-right font-semibold">{brl(p.amountCents / 100)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <div className="flex flex-wrap gap-3">
        <Link href="/admin/suporte" className="btn-outline"><LifeBuoy size={16} /> Chamados de suporte</Link>
        <Link href="/admin/clientes" className="btn-outline"><Users size={16} /> Gerenciar clientes</Link>
      </div>
    </div>
  );
}

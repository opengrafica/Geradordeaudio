import Link from "next/link";
import { prisma } from "@/lib/db";
import { brl } from "@/lib/finance";
import { mercadoPagoEnabled } from "@/lib/billing";
import { adminStats } from "@/lib/adminStats";
import { Card, Notice, Stat } from "@/components/ui";
import { PaymentActions } from "./PaymentActions";

export const metadata = { title: "Pagamentos" };
const ST: Record<string, [string, string]> = {
  PENDING: ["Pendente", "bg-gold-50 text-gold-700"], APPROVED: ["Aprovado", "bg-emerald-50 text-emerald-700"], REJECTED: ["Recusado", "bg-rose-50 text-rose-700"],
  REFUNDED: ["Reembolsado", "bg-slate-100 text-slate-600"], CANCELED: ["Cancelado", "bg-slate-100 text-slate-600"],
};

export default async function Pagamentos({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { s = "ALL" } = await searchParams;
  const [payments, stats] = await Promise.all([
    prisma.payment.findMany({ where: s !== "ALL" ? { status: s as "PENDING" } : {}, orderBy: { createdAt: "desc" }, take: 300, include: { user: { select: { name: true, email: true } }, plan: true } }),
    adminStats(),
  ]);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Pagamentos e relatório de vendas</h1>
        <p className="text-sm text-slate-500">Confirme pagamentos manuais (Pix), registre reembolsos e acompanhe as vendas.</p>
      </div>
      {!mercadoPagoEnabled() && <Notice tone="warn">Mercado Pago não configurado: os pedidos ficam pendentes até você aprová-los manualmente aqui. Configure MERCADOPAGO_ACCESS_TOKEN para liberação automática.</Notice>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Faturamento do mês" value={brl(stats.revenueMonth)} tone="emerald" />
        <Stat label="Faturamento 12 meses" value={brl(stats.revenue12)} tone="navy" />
        <Stat label="Ticket médio" value={brl(stats.ticket)} tone="gold" />
        <Stat label="Pendentes" value={stats.pendingCount} tone="gold" />
      </div>
      <Card title="Vendas por mês">
        <div className="-mx-5 overflow-x-auto">
          <table className="table min-w-[500px]">
            <thead><tr><th className="pl-5">Mês</th><th className="text-right">Vendas</th><th className="pr-5 text-right">Faturamento</th></tr></thead>
            <tbody>{stats.months.slice().reverse().map((m) => <tr key={m.label}><td className="pl-5">{m.label}</td><td className="text-right">{m.sales}</td><td className="pr-5 text-right font-semibold">{brl(m.revenue)}</td></tr>)}</tbody>
          </table>
        </div>
      </Card>
      <Card title="Pagamentos">
        <div className="mb-4 flex flex-wrap gap-2">
          {[["ALL", "Todos"], ...Object.entries(ST).map(([k, v]) => [k, v[0]])].map(([k, l]) => (
            <Link key={k} href={`/admin/pagamentos?s=${k}`} className={`rounded-full px-3 py-1 text-xs font-semibold ${s === k ? "bg-navy-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{l}</Link>
          ))}
        </div>
        <div className="-mx-5 overflow-x-auto">
          <table className="table min-w-[820px]">
            <thead><tr><th className="pl-5">Data</th><th>Pedido</th><th>Cliente</th><th>Plano</th><th>Meio</th><th>Status</th><th className="text-right">Valor</th><th className="pr-5 text-right">Ações</th></tr></thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="pl-5">{p.createdAt.toLocaleDateString("pt-BR")}</td>
                  <td className="font-mono text-xs text-slate-500">{p.id}</td>
                  <td><div className="font-medium">{p.user.name}</div><div className="text-xs text-slate-500">{p.user.email}</div></td>
                  <td>{p.plan.name}</td>
                  <td className="capitalize">{p.provider}</td>
                  <td><span className={`badge ${ST[p.status][1]}`}>{ST[p.status][0]}</span></td>
                  <td className="text-right font-semibold">{brl(p.amountCents / 100)}</td>
                  <td className="pr-5 text-right"><PaymentActions id={p.id} status={p.status} /></td>
                </tr>
              ))}
              {payments.length === 0 && <tr><td colSpan={8} className="py-6 text-center text-slate-500">Nenhum pagamento.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

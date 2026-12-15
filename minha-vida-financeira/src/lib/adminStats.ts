import "server-only";
import { prisma } from "./db";
import { monthLabel } from "./stats";

export async function adminStats() {
  const now = new Date();
  const start12 = new Date(now.getFullYear(), now.getMonth() - 11, 1);
  const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const [users, blocked, activeSubs, approved, pendingCount, openTickets, plans] = await Promise.all([
    prisma.user.count({ where: { role: "USER" } }),
    prisma.user.count({ where: { status: "BLOCKED" } }),
    prisma.subscription.findMany({ where: { status: { in: ["ACTIVE", "TRIAL"] }, endsAt: { gt: now }, user: { role: "USER" } }, include: { plan: true } }),
    prisma.payment.findMany({ where: { status: "APPROVED", paidAt: { gte: start12 } }, include: { plan: true } }),
    prisma.payment.count({ where: { status: "PENDING" } }),
    prisma.supportTicket.count({ where: { status: "OPEN" } }),
    prisma.plan.findMany(),
  ]);
  const activeUsers = new Set(activeSubs.filter((s) => s.status === "ACTIVE").map((s) => s.userId));
  const trialUsers = new Set(activeSubs.filter((s) => s.status === "TRIAL" && !activeUsers.has(s.userId)).map((s) => s.userId));
  // receita recorrente mensal: assinaturas pagas vigentes, preço ÷ meses do plano (uma por cliente)
  const mrrByUser = new Map<string, number>();
  for (const s of activeSubs) if (s.status === "ACTIVE" && s.plan && s.startsAt <= now) mrrByUser.set(s.userId, s.plan.priceCents / s.plan.months / 100);
  const mrr = [...mrrByUser.values()].reduce((a, b) => a + b, 0);

  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
    const e = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    const ps = approved.filter((p) => p.paidAt! >= d && p.paidAt! < e);
    return { label: monthLabel(d.getFullYear(), d.getMonth()), revenue: ps.reduce((s, p) => s + p.amountCents / 100, 0), sales: ps.length };
  });
  const byPlan = plans.map((pl) => {
    const ps = approved.filter((p) => p.planId === pl.id);
    return { name: pl.name, sales: ps.length, revenue: ps.reduce((s, p) => s + p.amountCents / 100, 0) };
  });
  const revenueMonth = approved.filter((p) => p.paidAt! >= startMonth).reduce((s, p) => s + p.amountCents / 100, 0);
  const revenue12 = approved.reduce((s, p) => s + p.amountCents / 100, 0);
  return {
    users, blocked, active: activeUsers.size, trial: trialUsers.size, mrr, arr: mrr * 12, revenueMonth, revenue12, pendingCount, openTickets, months, byPlan,
    ticket: approved.length ? revenue12 / approved.length : 0,
    conversion: users ? (activeUsers.size / users) * 100 : 0,
  };
}

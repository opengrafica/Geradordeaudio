import "server-only";
import { prisma } from "./db";

const n = (v: unknown) => Number(v ?? 0);
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export const monthLabel = (y: number, m: number) => `${MONTHS[m]}/${String(y).slice(2)}`;

/** Agregados financeiros do usuário (painel e relatórios). */
export async function getOverview(userId: string, monthsBack = 12) {
  const now = new Date();
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (monthsBack - 1), 1));
  const [txs, before, debts, investments, goals, bills, cards] = await Promise.all([
    prisma.transaction.findMany({ where: { userId, date: { gte: start } }, orderBy: { date: "asc" } }),
    prisma.transaction.groupBy({ by: ["type"], where: { userId, date: { lt: start } }, _sum: { amount: true } }),
    prisma.debt.findMany({ where: { userId } }),
    prisma.investment.findMany({ where: { userId } }),
    prisma.goal.findMany({ where: { userId }, orderBy: { targetDate: "asc" } }),
    prisma.bill.findMany({ where: { userId, status: "OPEN" }, orderBy: { dueDate: "asc" }, take: 50 }),
    prisma.creditCard.findMany({ where: { userId } }),
  ]);
  let cash = n(before.find((b) => b.type === "INCOME")?._sum.amount) - n(before.find((b) => b.type === "EXPENSE")?._sum.amount);

  const months: { key: string; label: string; income: number; expense: number; fixed: number; balance: number; cash: number; invested: number; netWorth: number; byCategory: Record<string, number> }[] = [];
  for (let i = 0; i < monthsBack; i++) {
    const d = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + i, 1));
    const y = d.getUTCFullYear();
    const m = d.getUTCMonth();
    const end = new Date(Date.UTC(y, m + 1, 1));
    const mt = txs.filter((t) => t.date >= d && t.date < end);
    const income = mt.filter((t) => t.type === "INCOME").reduce((s, t) => s + n(t.amount), 0);
    const expenseTx = mt.filter((t) => t.type === "EXPENSE");
    const expense = expenseTx.reduce((s, t) => s + n(t.amount), 0);
    const fixed = expenseTx.filter((t) => t.kind === "FIXED").reduce((s, t) => s + n(t.amount), 0);
    const byCategory: Record<string, number> = {};
    for (const t of expenseTx) byCategory[t.category] = (byCategory[t.category] ?? 0) + n(t.amount);
    cash += income - expense;
    const invested = investments.filter((v) => v.date < end).reduce((s, v) => s + n(v.currentValue), 0);
    months.push({ key: `${y}-${String(m + 1).padStart(2, "0")}`, label: monthLabel(y, m), income, expense, fixed, balance: income - expense, cash, invested, netWorth: cash + invested, byCategory });
  }
  const cur = months[months.length - 1];
  const totalDebt = debts.reduce((s, d) => s + n(d.balance), 0);
  const totalInvested = investments.reduce((s, v) => s + n(v.currentValue), 0);
  const investedPrincipal = investments.reduce((s, v) => s + n(v.amountInvested), 0);
  const minPayments = debts.reduce((s, d) => s + n(d.minPayment), 0);
  const withData = months.filter((m) => m.income || m.expense);
  const avgExpense = withData.length ? withData.reduce((s, m) => s + m.expense, 0) / withData.length : 0;
  const avgIncome = withData.length ? withData.reduce((s, m) => s + m.income, 0) / withData.length : 0;
  const emergency = goals.filter((g) => g.type === "EMERGENCY").reduce((s, g) => s + n(g.currentAmount), 0);
  const cardLimit = cards.reduce((s, c) => s + n(c.limit), 0);
  const cardUsedMonth = txs.filter((t) => t.cardId && t.date >= new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))).reduce((s, t) => s + n(t.amount), 0);

  return {
    months,
    current: cur,
    balance: cur.cash,
    totalDebt,
    totalInvested,
    investedPrincipal,
    netWorth: cur.cash + totalInvested - totalDebt,
    available: Math.max(0, cur.income - cur.expense),
    indicators: {
      savingsRate: cur.income ? ((cur.income - cur.expense) / cur.income) * 100 : 0,
      fixedRatio: cur.income ? (cur.fixed / cur.income) * 100 : 0,
      debtToIncome: avgIncome ? (minPayments / avgIncome) * 100 : 0,
      emergencyMonths: avgExpense ? emergency / avgExpense : 0,
      cardUsage: cardLimit ? (cardUsedMonth / cardLimit) * 100 : 0,
      investmentReturn: investedPrincipal ? ((totalInvested - investedPrincipal) / investedPrincipal) * 100 : 0,
    },
    avgExpense,
    avgIncome,
    goals: goals.map((g) => ({ id: g.id, name: g.name, type: g.type, target: n(g.targetAmount), current: n(g.currentAmount), targetDate: g.targetDate.toISOString() })),
    upcomingBills: bills.slice(0, 6).map((b) => ({ id: b.id, type: b.type, description: b.description, amount: n(b.amount), dueDate: b.dueDate.toISOString() })),
    overdue: bills.filter((b) => b.type === "PAYABLE" && b.dueDate < now).length,
  };
}

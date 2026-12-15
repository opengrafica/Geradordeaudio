import Link from "next/link";
import { ArrowRight, Gauge, HandCoins, Landmark, PiggyBank, TrendingDown, TrendingUp, Wallet, TriangleAlert, Sparkles } from "lucide-react";
import { requirePageUser } from "@/lib/auth";
import { getOverview } from "@/lib/stats";
import { brl, fmtPct } from "@/lib/finance";
import { Card, Empty, Notice, Progress, Stat } from "@/components/ui";
import { CategoryDonut, GrowthChart, IncomeExpenseChart, C } from "@/components/charts";

export const metadata = { title: "Painel" };

function Indicator({ label, value, good, help }: { label: string; value: string; good: boolean | null; help: string }) {
  return (
    <div className="rounded-xl border border-slate-200 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</span>
        {good !== null && (
          <span className={`badge ${good ? "bg-emerald-50 text-emerald-700" : "bg-gold-50 text-gold-700"}`}>{good ? "✓ Saudável" : "! Atenção"}</span>
        )}
      </div>
      <div className="mt-1 text-lg font-bold text-navy-900">{value}</div>
      <div className="text-xs text-slate-500">{help}</div>
    </div>
  );
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ bemvindo?: string }> }) {
  const user = await requirePageUser();
  const o = await getOverview(user.id);
  const sp = await searchParams;
  const cur = o.current;
  const hasData = o.months.some((m) => m.income || m.expense);
  const cats = Object.entries(cur.byCategory).map(([name, value]) => ({ name, value }));
  const ind = o.indicators;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title">Olá, {user.name.split(" ")[0]} 👋</h1>
          <p className="text-sm text-slate-500">Resumo de {cur.label} · seu patrimônio líquido estimado é <strong className="text-navy-900">{brl(o.netWorth)}</strong></p>
        </div>
        <Link href="/app/lancamentos" className="btn-primary">+ Novo lançamento</Link>
      </div>

      {sp.bemvindo && (
        <Notice tone="success">
          <strong>Bem-vindo(a)!</strong> Comece em 3 passos: <Link href="/app/lancamentos" className="underline">1) cadastre sua renda e despesas</Link>, <Link href="/app/dividas" className="underline">2) liste suas dívidas</Link> e <Link href="/app/escola" className="underline">3) faça a primeira aula</Link>.
        </Notice>
      )}
      {o.overdue > 0 && (
        <Notice tone="warn"><TriangleAlert size={16} className="mr-1 inline" /> Você tem {o.overdue} conta(s) vencida(s). <Link href="/app/contas" className="font-semibold underline">Ver contas</Link></Notice>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat label="Saldo financeiro atual" value={brl(o.balance)} hint="Receitas − despesas acumuladas" icon={<Wallet size={20} />} tone="navy" />
        <Stat label="Receitas do mês" value={brl(cur.income)} icon={<TrendingUp size={20} />} tone="emerald" />
        <Stat label="Despesas do mês" value={brl(cur.expense)} hint={`${brl(cur.fixed)} fixas`} icon={<TrendingDown size={20} />} tone="rose" />
        <Stat label="Disponível para economizar" value={brl(o.available)} hint="Sobra do mês" icon={<PiggyBank size={20} />} tone="gold" />
        <Stat label="Total de dívidas" value={brl(o.totalDebt)} icon={<HandCoins size={20} />} tone="rose" />
        <Stat label="Total investido" value={brl(o.totalInvested)} hint={o.investedPrincipal ? `${fmtPct(ind.investmentReturn)} sobre o aplicado` : undefined} icon={<Landmark size={20} />} tone="emerald" />
      </div>

      {!hasData ? (
        <Card>
          <Empty>
            Ainda não há lançamentos. <Link href="/app/lancamentos" className="font-semibold text-emerald-700">Cadastre sua renda e suas despesas</Link> para ver gráficos e indicadores.
          </Empty>
        </Card>
      ) : (
        <div className="grid gap-6 xl:grid-cols-5">
          <Card title="Receitas x despesas (12 meses)" className="xl:col-span-3">
            <IncomeExpenseChart data={o.months.map((m) => ({ label: m.label, income: m.income, expense: m.expense }))} />
          </Card>
          <Card title={`Despesas por categoria — ${cur.label}`} className="xl:col-span-2">
            {cats.length ? <CategoryDonut data={cats} /> : <Empty>Sem despesas neste mês.</Empty>}
          </Card>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-5">
        <Card title="Evolução do patrimônio" className="xl:col-span-3">
          <GrowthChart
            data={o.months.map((m) => ({ label: m.label, netWorth: Math.round(m.netWorth), invested: Math.round(m.invested) }))}
            xKey="label"
            series={[
              { key: "netWorth", name: "Saldo + investimentos", color: C.expense },
              { key: "invested", name: "Investimentos", color: C.income },
            ]}
          />
          <p className="mt-2 text-xs text-slate-500">Considera saldo acumulado dos lançamentos e o valor atual dos investimentos cadastrados. Dívidas atuais ({brl(o.totalDebt)}) são descontadas do patrimônio líquido.</p>
        </Card>
        <Card title={<span className="flex items-center gap-2"><Gauge size={18} className="text-gold-500" /> Indicadores de desempenho</span>} className="xl:col-span-2">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
            <Indicator label="Taxa de poupança" value={fmtPct(ind.savingsRate, 1)} good={cur.income ? ind.savingsRate >= 10 : null} help="Ideal: 10% a 20% ou mais da renda" />
            <Indicator label="Despesas fixas / renda" value={fmtPct(ind.fixedRatio, 1)} good={cur.income ? ind.fixedRatio <= 50 : null} help="Ideal: até 50%" />
            <Indicator label="Parcelas de dívidas / renda" value={fmtPct(ind.debtToIncome, 1)} good={o.avgIncome ? ind.debtToIncome <= 30 : null} help="Ideal: até 30% da renda média" />
            <Indicator label="Reserva de emergência" value={`${ind.emergencyMonths.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} meses`} good={o.avgExpense ? ind.emergencyMonths >= 3 : null} help="Meta mínima: 3 a 6 meses de despesas" />
            <Indicator label="Uso do limite do cartão" value={fmtPct(ind.cardUsage, 1)} good={ind.cardUsage ? ind.cardUsage <= 30 : null} help="Ideal: até 30% do limite" />
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Metas financeiras" action={<Link href="/app/metas" className="text-sm font-semibold text-emerald-700">Ver todas <ArrowRight size={14} className="inline" /></Link>}>
          {o.goals.length ? (
            <ul className="space-y-4">
              {o.goals.slice(0, 5).map((g) => {
                const p = g.target ? (g.current / g.target) * 100 : 0;
                return (
                  <li key={g.id}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="font-medium text-navy-900">{g.name}</span>
                      <span className="text-slate-500">{brl(g.current)} de {brl(g.target)}</span>
                    </div>
                    <Progress value={p} tone={p >= 100 ? "emerald" : "gold"} />
                  </li>
                );
              })}
            </ul>
          ) : (
            <Empty>Nenhuma meta ainda. <Link href="/app/metas" className="font-semibold text-emerald-700">Crie sua primeira meta</Link>.</Empty>
          )}
        </Card>
        <Card title="Próximas contas" action={<Link href="/app/contas" className="text-sm font-semibold text-emerald-700">Gerenciar <ArrowRight size={14} className="inline" /></Link>}>
          {o.upcomingBills.length ? (
            <ul className="divide-y divide-slate-100">
              {o.upcomingBills.map((b) => (
                <li key={b.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <div className="font-medium text-navy-900">{b.description}</div>
                    <div className="text-xs text-slate-500">{b.type === "PAYABLE" ? "A pagar" : "A receber"} · vence {new Date(b.dueDate).toLocaleDateString("pt-BR", { timeZone: "UTC" })}</div>
                  </div>
                  <span className={b.type === "PAYABLE" ? "font-semibold text-navy-900" : "font-semibold text-emerald-700"}>{b.type === "PAYABLE" ? "−" : "+"}{brl(b.amount)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>Nenhuma conta em aberto.</Empty>
          )}
        </Card>
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-4">
          <Sparkles className="text-gold-500" />
          <div className="flex-1">
            <div className="font-semibold text-navy-900">Próximo passo sugerido</div>
            <div className="text-sm text-slate-600">
              {o.totalDebt > 0
                ? "Você tem dívidas cadastradas: monte seu plano de quitação e veja quanto economiza em juros."
                : ind.emergencyMonths < 3
                  ? "Priorize sua reserva de emergência antes de investir em ativos de maior risco."
                  : "Com reserva formada, estude investimentos e simule cenários de longo prazo."}
            </div>
          </div>
          <Link href={o.totalDebt > 0 ? "/app/dividas" : ind.emergencyMonths < 3 ? "/app/reserva" : "/app/simulador"} className="btn-navy">Ir agora</Link>
        </div>
      </Card>
    </div>
  );
}

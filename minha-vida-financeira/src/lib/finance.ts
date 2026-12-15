/**
 * Biblioteca de matemática financeira da plataforma.
 * Todas as taxas recebidas pelas funções públicas estão em PERCENTUAL (ex.: 1 = 1%).
 * Os resultados são estimativas educacionais e não representam garantia de rentabilidade.
 */

export const pct = (v: number) => v / 100;
export const round2 = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100;

/** Converte taxa anual efetiva (%) em taxa mensal equivalente (%). */
export function annualToMonthly(annualPct: number): number {
  return (Math.pow(1 + pct(annualPct), 1 / 12) - 1) * 100;
}

/** Converte taxa mensal (%) em taxa anual equivalente (%). */
export function monthlyToAnnual(monthlyPct: number): number {
  return (Math.pow(1 + pct(monthlyPct), 12) - 1) * 100;
}

// ---------------------------------------------------------------- Juros simples
export function simpleInterest(principal: number, ratePct: number, periods: number) {
  const interest = principal * pct(ratePct) * periods;
  return { principal, interest: round2(interest), total: round2(principal + interest), formula: "J = C × i × t; M = C + J" };
}

// ---------------------------------------------------------------- Juros compostos
export function compoundInterest(principal: number, ratePct: number, periods: number) {
  const total = principal * Math.pow(1 + pct(ratePct), periods);
  const series = Array.from({ length: Math.max(0, Math.floor(periods)) + 1 }, (_, k) => ({
    period: k,
    simple: round2(principal * (1 + pct(ratePct) * k)),
    compound: round2(principal * Math.pow(1 + pct(ratePct), k)),
  }));
  return { principal, interest: round2(total - principal), total: round2(total), series, formula: "M = C × (1 + i)^t" };
}

// ---------------------------------------------------------------- Aportes mensais
export interface ScheduleRow {
  month: number;
  deposited: number;
  interest: number;
  balance: number;
}

/**
 * Evolução de um saldo com valor inicial e aportes mensais no FINAL de cada mês.
 * Saldo_k = Saldo_{k-1} × (1 + i) + PMT
 */
export function contributionSchedule(initial: number, monthly: number, monthlyRatePct: number, months: number): ScheduleRow[] {
  const i = pct(monthlyRatePct);
  const rows: ScheduleRow[] = [{ month: 0, deposited: initial, interest: 0, balance: initial }];
  let balance = initial;
  let deposited = initial;
  for (let m = 1; m <= months; m++) {
    balance = balance * (1 + i) + monthly;
    deposited += monthly;
    rows.push({ month: m, deposited: round2(deposited), interest: round2(balance - deposited), balance: round2(balance) });
  }
  return rows;
}

/** Valor futuro fechado: VF = VP(1+i)^n + PMT × [((1+i)^n − 1) / i] */
export function futureValue(initial: number, monthly: number, monthlyRatePct: number, months: number): number {
  const i = pct(monthlyRatePct);
  if (i === 0) return initial + monthly * months;
  const f = Math.pow(1 + i, months);
  return initial * f + monthly * ((f - 1) / i);
}

/** Aporte mensal necessário para chegar a um objetivo. PMT = (VF − VP(1+i)^n) × i / ((1+i)^n − 1) */
export function requiredMonthly(target: number, initial: number, monthlyRatePct: number, months: number): number {
  if (months <= 0) return Math.max(0, target - initial);
  const i = pct(monthlyRatePct);
  if (i === 0) return Math.max(0, (target - initial) / months);
  const f = Math.pow(1 + i, months);
  const pmt = ((target - initial * f) * i) / (f - 1);
  return Math.max(0, pmt);
}

/** Número de meses para atingir um patrimônio. Retorna Infinity se não for possível. */
export function monthsToReach(target: number, initial: number, monthly: number, monthlyRatePct: number): number {
  if (initial >= target) return 0;
  const i = pct(monthlyRatePct);
  if (i === 0) return monthly > 0 ? Math.ceil((target - initial) / monthly) : Infinity;
  const num = target * i + monthly;
  const den = initial * i + monthly;
  if (den <= 0 || num <= 0) return Infinity;
  const n = Math.log(num / den) / Math.log(1 + i);
  return Number.isFinite(n) ? Math.ceil(n - 1e-9) : Infinity;
}

// ---------------------------------------------------------------- Rendimento
export function yieldCalc(amount: number, ratePct: number, ratePeriod: "month" | "year") {
  const monthly = ratePeriod === "month" ? ratePct : annualToMonthly(ratePct);
  const annual = ratePeriod === "year" ? ratePct : monthlyToAnnual(ratePct);
  return {
    monthlyRate: monthly,
    annualRate: annual,
    monthlyIncome: round2(amount * pct(monthly)),
    annualIncome: round2(amount * pct(annual)),
  };
}

// ---------------------------------------------------------------- Inflação
/** Corrige um valor pela inflação acumulada de um período. */
export function inflationAdjust(value: number, annualInflationPct: number, years: number) {
  const factor = Math.pow(1 + pct(annualInflationPct), years);
  return {
    accumulatedPct: (factor - 1) * 100,
    futureCost: round2(value * factor),
    purchasingPower: round2(value / factor),
    lossPct: (1 - 1 / factor) * 100,
  };
}

/** Taxa real pela equação de Fisher: (1 + nominal) / (1 + inflação) − 1 */
export function realRate(nominalPct: number, inflationPct: number): number {
  return ((1 + pct(nominalPct)) / (1 + pct(inflationPct)) - 1) * 100;
}

// ---------------------------------------------------------------- Imposto de renda
export type TaxMode = "regressive" | "exempt" | "flat15" | "flat20" | "custom";

/** Tabela regressiva do IR para renda fixa e fundos (em dias corridos). */
export function regressiveRate(days: number): number {
  if (days <= 180) return 22.5;
  if (days <= 360) return 20;
  if (days <= 720) return 17.5;
  return 15;
}

export function taxRateFor(mode: TaxMode, days: number, customPct = 0): number {
  switch (mode) {
    case "regressive":
      return regressiveRate(days);
    case "exempt":
      return 0;
    case "flat15":
      return 15;
    case "flat20":
      return 20;
    case "custom":
      return customPct;
  }
}

// ---------------------------------------------------------------- Simulador de investimentos
export interface InvestmentInput {
  initial: number;
  monthly: number;
  months: number;
  /** Taxa bruta anual esperada (%) */
  annualRate: number;
  /** Taxa de administração/custódia anual (%) descontada da rentabilidade */
  annualFee: number;
  inflation: number;
  taxMode: TaxMode;
  customTax?: number;
}

export interface InvestmentResult {
  totalDeposited: number;
  grossBalance: number;
  grossInterest: number;
  tax: number;
  netBalance: number;
  netInterest: number;
  realBalance: number;
  effectiveAnnualRate: number;
  monthlyRate: number;
  effectiveTaxRate: number;
  schedule: { month: number; deposited: number; gross: number; real: number }[];
}

/**
 * Simula um investimento com aportes mensais. Premissas:
 * - Taxa líquida de custos = taxa bruta − taxa de administração/custódia (aproximação usual).
 * - Taxa capitalizada mensalmente pela equivalência (1 + a)^(1/12) − 1.
 * - IR calculado por aporte, considerando o prazo de permanência de cada um (tabela regressiva quando aplicável),
 *   cobrado sobre o ganho somente no resgate final. Não considera IOF (resgates < 30 dias) nem come-cotas.
 * - Poder de compra: saldo líquido deflacionado pela inflação estimada.
 */
export function simulateInvestment(input: InvestmentInput): InvestmentResult {
  const months = Math.max(0, Math.round(input.months));
  const effAnnual = input.annualRate - input.annualFee;
  const im = pct(annualToMonthly(effAnnual));
  const infM = pct(annualToMonthly(input.inflation));

  const schedule: InvestmentResult["schedule"] = [];
  let balance = input.initial;
  let deposited = input.initial;
  schedule.push({ month: 0, deposited: round2(deposited), gross: round2(balance), real: round2(balance) });
  for (let m = 1; m <= months; m++) {
    balance = balance * (1 + im) + input.monthly;
    deposited += input.monthly;
    schedule.push({ month: m, deposited: round2(deposited), gross: round2(balance), real: round2(balance / Math.pow(1 + infM, m)) });
  }

  // IR por aporte
  let tax = 0;
  const contributions: { amount: number; heldMonths: number }[] = [];
  if (input.initial > 0) contributions.push({ amount: input.initial, heldMonths: months });
  for (let k = 1; k <= months; k++) if (input.monthly > 0) contributions.push({ amount: input.monthly, heldMonths: months - k });
  for (const c of contributions) {
    const gain = c.amount * (Math.pow(1 + im, c.heldMonths) - 1);
    if (gain > 0) tax += gain * pct(taxRateFor(input.taxMode, c.heldMonths * 30, input.customTax));
  }

  const grossInterest = balance - deposited;
  const netBalance = balance - tax;
  return {
    totalDeposited: round2(deposited),
    grossBalance: round2(balance),
    grossInterest: round2(grossInterest),
    tax: round2(tax),
    netBalance: round2(netBalance),
    netInterest: round2(netBalance - deposited),
    realBalance: round2(netBalance / Math.pow(1 + infM, months)),
    effectiveAnnualRate: effAnnual,
    monthlyRate: im * 100,
    effectiveTaxRate: grossInterest > 0 ? (tax / grossInterest) * 100 : 0,
    schedule,
  };
}

// ---------------------------------------------------------------- Parcelamento (Tabela Price)
export function priceInstallment(principal: number, monthlyRatePct: number, n: number) {
  const i = pct(monthlyRatePct);
  const pmt = i === 0 ? principal / n : (principal * i) / (1 - Math.pow(1 + i, -n));
  const rows: { n: number; payment: number; interest: number; amortization: number; balance: number }[] = [];
  let bal = principal;
  for (let k = 1; k <= n; k++) {
    const interest = bal * i;
    const amort = pmt - interest;
    bal = Math.max(0, bal - amort);
    rows.push({ n: k, payment: round2(pmt), interest: round2(interest), amortization: round2(amort), balance: round2(bal) });
  }
  return { installment: round2(pmt), total: round2(pmt * n), interest: round2(pmt * n - principal), rows };
}

// ---------------------------------------------------------------- Quitação de dívidas
export interface DebtInput {
  id: string;
  name: string;
  balance: number;
  monthlyRate: number; // %
  minPayment: number;
}

export type PayoffStrategy = "avalanche" | "snowball" | "minimum";

export interface PayoffResult {
  strategy: PayoffStrategy;
  months: number;
  totalInterest: number;
  totalPaid: number;
  feasible: boolean;
  order: { id: string; name: string; month: number }[];
  timeline: { month: number; total: number }[];
  plan: { month: number; payments: { id: string; name: string; paid: number; remaining: number }[] }[];
}

/**
 * Simula a quitação mensal das dívidas.
 * avalanche: valor extra vai para a dívida de MAIOR juros; snowball: para a de MENOR saldo; minimum: só mínimos.
 * Quando uma dívida termina, o pagamento que ia para ela é redirecionado (efeito bola de neve).
 */
export function simulatePayoff(debts: DebtInput[], monthlyBudget: number, strategy: PayoffStrategy, maxMonths = 600): PayoffResult {
  const list = debts.filter((d) => d.balance > 0).map((d) => ({ ...d, bal: d.balance }));
  const totalMin = list.reduce((s, d) => s + d.minPayment, 0);
  const budget = strategy === "minimum" ? totalMin : Math.max(monthlyBudget, totalMin);
  let month = 0;
  let totalInterest = 0;
  let totalPaid = 0;
  const order: PayoffResult["order"] = [];
  const timeline: PayoffResult["timeline"] = [{ month: 0, total: round2(list.reduce((s, d) => s + d.bal, 0)) }];
  const plan: PayoffResult["plan"] = [];

  const sortTargets = () => {
    const open = list.filter((d) => d.bal > 0.005);
    if (strategy === "snowball") open.sort((a, b) => a.bal - b.bal || b.monthlyRate - a.monthlyRate);
    else open.sort((a, b) => b.monthlyRate - a.monthlyRate || a.bal - b.bal);
    return open;
  };

  while (list.some((d) => d.bal > 0.005) && month < maxMonths) {
    month++;
    // juros do mês
    for (const d of list) {
      if (d.bal > 0.005) {
        const j = d.bal * pct(d.monthlyRate);
        d.bal += j;
        totalInterest += j;
      }
    }
    let available = budget;
    const paidThisMonth = new Map<string, number>();
    // mínimos
    for (const d of list) {
      if (d.bal <= 0.005) continue;
      const p = Math.min(d.minPayment, d.bal, available);
      d.bal -= p;
      available -= p;
      paidThisMonth.set(d.id, (paidThisMonth.get(d.id) ?? 0) + p);
    }
    // extra segundo a estratégia
    if (strategy !== "minimum") {
      for (const d of sortTargets()) {
        if (available <= 0.005) break;
        const p = Math.min(d.bal, available);
        d.bal -= p;
        available -= p;
        paidThisMonth.set(d.id, (paidThisMonth.get(d.id) ?? 0) + p);
      }
    }
    const spent = budget - available;
    totalPaid += spent;
    for (const d of list) {
      if (d.bal <= 0.005 && !order.find((o) => o.id === d.id)) {
        d.bal = 0;
        order.push({ id: d.id, name: d.name, month });
      }
    }
    timeline.push({ month, total: round2(list.reduce((s, d) => s + d.bal, 0)) });
    if (month <= 120) {
      plan.push({
        month,
        payments: list.map((d) => ({ id: d.id, name: d.name, paid: round2(paidThisMonth.get(d.id) ?? 0), remaining: round2(d.bal) })),
      });
    }
  }
  const feasible = !list.some((d) => d.bal > 0.005);
  return { strategy, months: month, totalInterest: round2(totalInterest), totalPaid: round2(totalPaid), feasible, order, timeline, plan };
}

// ---------------------------------------------------------------- Reserva de emergência
export function emergencyPlan(monthlyCost: number, current: number, monthlySaving: number, annualRatePct = 0) {
  const im = annualToMonthly(annualRatePct);
  return [3, 6, 12].map((m) => {
    const target = monthlyCost * m;
    const remaining = Math.max(0, target - current);
    const months = monthsToReach(target, current, monthlySaving, im);
    return {
      coverageMonths: m,
      target: round2(target),
      remaining: round2(remaining),
      monthsToGoal: months,
      requiredIn12: round2(requiredMonthly(target, current, im, 12)),
      requiredIn24: round2(requiredMonthly(target, current, im, 24)),
    };
  });
}

// ---------------------------------------------------------------- Formatação
export const brl = (v: number) =>
  (Number.isFinite(v) ? v : 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const fmtPct = (v: number, digits = 2) =>
  `${(Number.isFinite(v) ? v : 0).toLocaleString("pt-BR", { minimumFractionDigits: digits, maximumFractionDigits: digits })}%`;
export const fmtMonths = (m: number) => {
  if (!Number.isFinite(m)) return "não alcançável com esses valores";
  const y = Math.floor(m / 12);
  const r = m % 12;
  const parts = [];
  if (y) parts.push(`${y} ${y === 1 ? "ano" : "anos"}`);
  if (r || !y) parts.push(`${r} ${r === 1 ? "mês" : "meses"}`);
  return parts.join(" e ");
};

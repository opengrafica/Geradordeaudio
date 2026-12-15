import { describe, it, expect } from "vitest";
import * as f from "../src/lib/finance";

describe("juros", () => {
  it("simples: 1000 a 2% por 10 meses = 1200", () => {
    expect(f.simpleInterest(1000, 2, 10).total).toBe(1200);
  });
  it("compostos: 1000 a 1% por 12 meses = 1126.83", () => {
    expect(f.compoundInterest(1000, 1, 12).total).toBe(1126.83);
  });
  it("conversão de taxas é inversa", () => {
    expect(f.monthlyToAnnual(f.annualToMonthly(12))).toBeCloseTo(12, 8);
    expect(f.annualToMonthly(12.682503)).toBeCloseTo(1, 5);
  });
});

describe("aportes", () => {
  it("valor futuro fechado = cronograma", () => {
    const fv = f.futureValue(1000, 200, 0.8, 60);
    const sched = f.contributionSchedule(1000, 200, 0.8, 60);
    expect(sched.at(-1)!.balance).toBeCloseTo(fv, 1);
  });
  it("sem juros soma simples", () => {
    expect(f.futureValue(100, 50, 0, 10)).toBe(600);
  });
  it("aporte necessário atinge o alvo", () => {
    const pmt = f.requiredMonthly(100000, 5000, 0.9, 120);
    expect(f.futureValue(5000, pmt, 0.9, 120)).toBeCloseTo(100000, 4);
  });
  it("prazo para patrimônio é consistente", () => {
    const n = f.monthsToReach(50000, 0, 500, 0.8);
    expect(f.futureValue(0, 500, 0.8, n)).toBeGreaterThanOrEqual(50000);
    expect(f.futureValue(0, 500, 0.8, n - 1)).toBeLessThan(50000);
    expect(f.monthsToReach(100, 0, 0, 0)).toBe(Infinity);
  });
});

describe("inflação e taxa real", () => {
  it("Fisher: 10% nominal com 4% inflação = 5.769%", () => {
    expect(f.realRate(10, 4)).toBeCloseTo(5.7692, 3);
  });
  it("poder de compra", () => {
    const r = f.inflationAdjust(1000, 5, 2);
    expect(r.futureCost).toBe(1102.5);
    expect(r.purchasingPower).toBeCloseTo(907.03, 2);
  });
});

describe("IR", () => {
  it("tabela regressiva", () => {
    expect(f.regressiveRate(100)).toBe(22.5);
    expect(f.regressiveRate(181)).toBe(20);
    expect(f.regressiveRate(400)).toBe(17.5);
    expect(f.regressiveRate(721)).toBe(15);
  });
  it("aplicação única 2 anos +: 15% sobre o ganho", () => {
    const r = f.simulateInvestment({ initial: 10000, monthly: 0, months: 36, annualRate: 10, annualFee: 0, inflation: 0, taxMode: "regressive" });
    expect(r.grossBalance).toBeCloseTo(10000 * 1.1 ** 3, 0);
    expect(r.tax).toBeCloseTo(r.grossInterest * 0.15, 1);
    expect(r.netBalance).toBeCloseTo(r.grossBalance - r.tax, 2);
  });
  it("isento não cobra imposto", () => {
    const r = f.simulateInvestment({ initial: 1000, monthly: 100, months: 24, annualRate: 9, annualFee: 0, inflation: 4, taxMode: "exempt" });
    expect(r.tax).toBe(0);
    expect(r.realBalance).toBeLessThan(r.netBalance);
  });
});

describe("dívidas", () => {
  const debts = [
    { id: "a", name: "Cartão", balance: 3000, monthlyRate: 12, minPayment: 300 },
    { id: "b", name: "Empréstimo", balance: 5000, monthlyRate: 3, minPayment: 250 },
    { id: "c", name: "Loja", balance: 800, monthlyRate: 5, minPayment: 80 },
  ];
  it("avalanche paga menos juros que snowball e quita tudo", () => {
    const av = f.simulatePayoff(debts, 1200, "avalanche");
    const sb = f.simulatePayoff(debts, 1200, "snowball");
    expect(av.feasible).toBe(true);
    expect(sb.feasible).toBe(true);
    expect(av.totalInterest).toBeLessThanOrEqual(sb.totalInterest);
    expect(sb.order[0].id).toBe("c");
    expect(av.order[0].id).toBe("a");
  });
  it("pagamento total = saldo + juros", () => {
    const av = f.simulatePayoff(debts, 1200, "avalanche");
    expect(av.totalPaid).toBeCloseTo(8800 + av.totalInterest, 0);
  });
  it("Price: 10000 a 2% em 12x", () => {
    const p = f.priceInstallment(10000, 2, 12);
    expect(p.installment).toBeCloseTo(945.6, 1);
    expect(p.rows.at(-1)!.balance).toBeCloseTo(0, 1);
  });
});

describe("reserva", () => {
  it("metas 3/6/12 meses", () => {
    const r = f.emergencyPlan(3000, 3000, 500, 0);
    expect(r.map((x) => x.target)).toEqual([9000, 18000, 36000]);
    expect(r[0].monthsToGoal).toBe(12);
  });
});

import { Prisma } from "@prisma/client";
import { plain } from "../src/lib/db";
describe("serialização", () => {
  it("Decimal vira number", () => {
    const r = plain({ a: new Prisma.Decimal("12.50"), b: [{ c: new Prisma.Decimal("1.1") }], d: new Date("2026-01-01T00:00:00Z") });
    expect(r).toEqual({ a: 12.5, b: [{ c: 1.1 }], d: "2026-01-01T00:00:00.000Z" });
  });
});

describe("dívidas — viabilidade", () => {
  const debts = [
    { id: "a", name: "Cartão", balance: 3000, monthlyRate: 12, minPayment: 300 },
    { id: "b", name: "Empréstimo", balance: 5000, monthlyRate: 3, minPayment: 250 },
    { id: "c", name: "Loja", balance: 800, monthlyRate: 5, minPayment: 80 },
  ];
  it("só mínimos com mínimo abaixo dos juros do cartão: inviável", () => {
    expect(f.simulatePayoff(debts, 0, "minimum").feasible).toBe(false);
  });
  it("orçamento apertado mas suficiente quita", () => {
    const r = f.simulatePayoff(debts, 700, "avalanche");
    expect(r.feasible).toBe(true);
    expect(r.months).toBeGreaterThan(12);
  });
});

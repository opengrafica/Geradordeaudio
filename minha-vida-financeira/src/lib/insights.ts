import { DISCRETIONARY } from "./constants";
import { brl } from "./finance";

export interface InsightTx { type: "INCOME" | "EXPENSE"; kind: "FIXED" | "VARIABLE"; description: string; category: string; amount: number; cardId?: string | null }
export interface Insight { level: "alta" | "media" | "baixa"; title: string; detail: string; potential: number }

/** Identifica desperdícios e pontos de atenção em um mês de lançamentos. */
export function findWaste(txs: InsightTx[], budgets: Record<string, number> = {}): Insight[] {
  const income = txs.filter((t) => t.type === "INCOME").reduce((s, t) => s + t.amount, 0);
  const exp = txs.filter((t) => t.type === "EXPENSE");
  const expense = exp.reduce((s, t) => s + t.amount, 0);
  const byCat: Record<string, number> = {};
  for (const t of exp) byCat[t.category] = (byCat[t.category] ?? 0) + t.amount;
  const out: Insight[] = [];

  if (income > 0 && expense > income)
    out.push({ level: "alta", title: "Você gastou mais do que ganhou", detail: `As despesas superaram as receitas em ${brl(expense - income)}. Isso normalmente gera dívidas ou consome reservas.`, potential: expense - income });

  for (const [cat, planned] of Object.entries(budgets)) {
    const spent = byCat[cat] ?? 0;
    if (planned > 0 && spent > planned)
      out.push({ level: spent > planned * 1.3 ? "alta" : "media", title: `Orçamento estourado em ${cat}`, detail: `Planejado ${brl(planned)}, gasto ${brl(spent)} (+${Math.round((spent / planned - 1) * 100)}%).`, potential: spent - planned });
  }

  const disc = DISCRETIONARY.reduce((s, c) => s + (byCat[c] ?? 0), 0);
  if (income > 0 && disc > income * 0.3)
    out.push({ level: "media", title: "Gastos com desejos acima de 30% da renda", detail: `Lazer, delivery, assinaturas, vestuário e afins somaram ${brl(disc)} (${Math.round((disc / income) * 100)}% da renda).`, potential: disc - income * 0.3 });

  const delivery = byCat["Delivery e restaurantes"] ?? 0;
  const market = (byCat["Mercado"] ?? 0) + (byCat["Alimentação"] ?? 0);
  if (delivery > 0 && delivery > market * 0.5 && delivery > 150)
    out.push({ level: "media", title: "Delivery e restaurantes pesando no orçamento", detail: `${brl(delivery)} no mês. Cozinhar em casa 2 a 3 vezes a mais por semana pode reduzir esse valor pela metade.`, potential: delivery * 0.5 });

  const subs = exp.filter((t) => t.category === "Assinaturas");
  if (subs.length >= 3)
    out.push({ level: "baixa", title: `${subs.length} assinaturas ativas`, detail: `Somam ${brl(subs.reduce((s, t) => s + t.amount, 0))}/mês. Cancele as que não usou nos últimos 30 dias.`, potential: subs.reduce((s, t) => s + t.amount, 0) * 0.3 });

  const small = exp.filter((t) => t.kind === "VARIABLE" && t.amount <= 30);
  const smallSum = small.reduce((s, t) => s + t.amount, 0);
  if (small.length >= 10 && smallSum > 150)
    out.push({ level: "baixa", title: "Muitos pequenos gastos", detail: `${small.length} compras de até R$ 30 somaram ${brl(smallSum)}. São os "gastos invisíveis" — café, lanches, corridas.`, potential: smallSum * 0.4 });

  const fees = (byCat["Tarifas bancárias"] ?? 0) + (byCat["Dívidas e juros"] ?? 0);
  if (fees > 0)
    out.push({ level: fees > 100 ? "alta" : "media", title: "Pagamento de juros e tarifas", detail: `${brl(fees)} foram para juros, multas ou tarifas — dinheiro que não volta. Busque conta sem tarifa e evite atrasos e o rotativo.`, potential: fees });

  const fixed = exp.filter((t) => t.kind === "FIXED").reduce((s, t) => s + t.amount, 0);
  if (income > 0 && fixed > income * 0.6)
    out.push({ level: "media", title: "Despesas fixas muito altas", detail: `As despesas fixas consomem ${Math.round((fixed / income) * 100)}% da renda. Renegocie aluguel, planos, seguros e serviços.`, potential: fixed - income * 0.6 });

  const order = { alta: 0, media: 1, baixa: 2 };
  return out.sort((a, b) => order[a.level] - order[b.level] || b.potential - a.potential);
}

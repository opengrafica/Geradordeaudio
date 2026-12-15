import { z } from "zod";

const money = z.coerce.number().finite().min(0).max(1e11);
const text = (max = 200) => z.string().trim().min(1, "obrigatório").max(max);
const day = z.coerce.number().int().min(1).max(31);

/** Recursos financeiros do cliente: todos são sempre filtrados pelo userId da sessão. */
export const RESOURCES = {
  transactions: {
    model: "transaction",
    orderBy: { date: "desc" },
    dateField: "date",
    schema: z.object({
      type: z.enum(["INCOME", "EXPENSE"]),
      kind: z.enum(["FIXED", "VARIABLE"]).default("VARIABLE"),
      description: text(),
      category: text(80),
      amount: money,
      date: z.coerce.date(),
      cardId: z.string().nullish().transform((v) => v || null),
      notes: z.string().max(1000).nullish(),
    }),
  },
  bills: {
    model: "bill",
    orderBy: { dueDate: "asc" },
    dateField: "dueDate",
    schema: z.object({
      type: z.enum(["PAYABLE", "RECEIVABLE"]),
      description: text(),
      category: z.string().max(80).default("Outros"),
      amount: money,
      dueDate: z.coerce.date(),
      status: z.enum(["OPEN", "PAID"]).default("OPEN"),
      paidAt: z.coerce.date().nullish(),
    }),
  },
  cards: {
    model: "creditCard",
    orderBy: { name: "asc" },
    schema: z.object({ name: text(80), limit: money, closingDay: day, dueDay: day }),
  },
  debts: {
    model: "debt",
    orderBy: { monthlyRate: "desc" },
    schema: z.object({
      creditor: text(120),
      description: z.string().max(300).default(""),
      balance: money,
      monthlyRate: z.coerce.number().min(0).max(100),
      minPayment: money,
      dueDay: day.default(10),
    }),
  },
  goals: {
    model: "goal",
    orderBy: { targetDate: "asc" },
    schema: z.object({
      name: text(120),
      type: z.string().max(30).default("SAVINGS"),
      targetAmount: money,
      currentAmount: money.default(0),
      targetDate: z.coerce.date(),
      annualRate: z.coerce.number().min(0).max(100).default(0),
    }),
  },
  investments: {
    model: "investment",
    orderBy: { date: "desc" },
    dateField: "date",
    schema: z.object({ name: text(120), type: text(60), amountInvested: money, currentValue: money, date: z.coerce.date() }),
  },
  budgets: {
    model: "budget",
    orderBy: { category: "asc" },
    schema: z.object({ month: z.string().regex(/^\d{4}-\d{2}$/), category: text(80), amount: money }),
  },
  simulations: {
    model: "simulation",
    orderBy: { createdAt: "desc" },
    schema: z.object({ kind: text(60), title: text(160), input: z.record(z.string(), z.unknown()), result: z.record(z.string(), z.unknown()) }),
  },
} as const;

export type ResourceName = keyof typeof RESOURCES;
export const isResource = (r: string): r is ResourceName => r in RESOURCES;

import { Prisma, PrismaClient } from "@prisma/client";

const g = globalThis as unknown as { prisma?: PrismaClient };
export const prisma = g.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.prisma = prisma;

/** Converte Decimals do Prisma em number (recursivamente) para enviar ao cliente. */
export function plain<T>(data: T): T {
  const walk = (v: unknown): unknown => {
    if (v === null || v === undefined) return v;
    if (Prisma.Decimal.isDecimal(v)) return Number(v);
    if (v instanceof Date) return v.toISOString();
    if (Array.isArray(v)) return v.map(walk);
    if (typeof v === "object") return Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  return walk(data) as T;
}

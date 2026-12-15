import { prisma, plain } from "@/lib/db";
import { apiUser, handle, HttpError, json, parse } from "@/lib/api";
import { RESOURCES, isResource } from "@/lib/resources";

type Ctx = { params: Promise<{ resource: string }> };

function monthRange(month: string) {
  const [y, m] = month.split("-").map(Number);
  return { gte: new Date(Date.UTC(y, m - 1, 1)), lt: new Date(Date.UTC(y, m, 1)) };
}

export const GET = handle<Ctx>(async (req, { params }) => {
  const user = await apiUser();
  const { resource } = await params;
  if (!isResource(resource)) throw new HttpError(404, "Recurso inexistente");
  const cfg = RESOURCES[resource];
  const url = new URL(req.url);
  const where: Record<string, unknown> = { userId: user.id };
  const month = url.searchParams.get("month");
  if (month && /^\d{4}-\d{2}$/.test(month)) {
    if (resource === "budgets") where.month = month;
    else if ("dateField" in cfg) where[cfg.dateField] = monthRange(month);
  }
  const from = url.searchParams.get("from");
  if (from && "dateField" in cfg) where[cfg.dateField] = { gte: new Date(from) };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rows = await (prisma as any)[cfg.model].findMany({ where, orderBy: cfg.orderBy, take: 2000 });
  return json(plain(rows));
});

export const POST = handle<Ctx>(async (req, { params }) => {
  const user = await apiUser();
  const { resource } = await params;
  if (!isResource(resource)) throw new HttpError(404, "Recurso inexistente");
  const cfg = RESOURCES[resource];
  const data = await parse(req, cfg.schema as unknown as import("zod").ZodType<Record<string, unknown>>);
  if (resource === "transactions" && data.cardId) {
    const card = await prisma.creditCard.findFirst({ where: { id: String(data.cardId), userId: user.id } });
    if (!card) throw new HttpError(400, "Cartão inválido");
  }
  if (resource === "budgets") {
    const row = await prisma.budget.upsert({
      where: { userId_month_category: { userId: user.id, month: String(data.month), category: String(data.category) } },
      create: { ...(data as { month: string; category: string; amount: number }), userId: user.id },
      update: { amount: Number(data.amount) },
    });
    return json(plain(row), 201);
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const row = await (prisma as any)[cfg.model].create({ data: { ...data, userId: user.id } });
  return json(plain(row), 201);
});

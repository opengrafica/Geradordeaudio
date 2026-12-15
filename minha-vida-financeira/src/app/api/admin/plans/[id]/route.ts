import { prisma } from "@/lib/db";
import { apiAdmin, handle, HttpError, json, parsePatch } from "@/lib/api";
import { planSchema } from "../schema";

type Ctx = { params: Promise<{ id: string }> };
export const PATCH = handle<Ctx>(async (req, { params }) => {
  await apiAdmin();
  const { id } = await params;
  return json(await prisma.plan.update({ where: { id }, data: await parsePatch(req, planSchema.partial()) }));
});
export const DELETE = handle<Ctx>(async (_req, { params }) => {
  await apiAdmin();
  const { id } = await params;
  const used = await prisma.payment.count({ where: { planId: id } });
  if (used) throw new HttpError(400, "Plano com vendas registradas não pode ser excluído; desative-o.");
  await prisma.plan.delete({ where: { id } });
  return json({ ok: true });
});

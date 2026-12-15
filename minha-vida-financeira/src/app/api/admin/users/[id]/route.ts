import { z } from "zod";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { apiAdmin, handle, HttpError, json, parse } from "@/lib/api";
import { addMonths } from "@/lib/billing";

type Ctx = { params: Promise<{ id: string }> };

export const PATCH = handle<Ctx>(async (req, { params }) => {
  const admin = await apiAdmin();
  const { id } = await params;
  const data = await parse(
    req,
    z.object({
      status: z.enum(["ACTIVE", "BLOCKED"]).optional(),
      role: z.enum(["USER", "ADMIN"]).optional(),
      grantMonths: z.coerce.number().int().min(1).max(60).optional(),
      grantDays: z.coerce.number().int().min(1).max(365).optional(),
      revokeAccess: z.boolean().optional(),
      newPassword: z.string().min(8).max(100).optional(),
    }),
  );
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new HttpError(404, "Cliente não encontrado");
  if (id === admin.id && (data.status === "BLOCKED" || data.role === "USER")) throw new HttpError(400, "Você não pode bloquear ou rebaixar a si mesmo");
  await prisma.user.update({
    where: { id },
    data: { status: data.status, role: data.role, passwordHash: data.newPassword ? await hashPassword(data.newPassword) : undefined },
  });
  if (data.grantMonths || data.grantDays) {
    const current = await prisma.subscription.findFirst({ where: { userId: id, status: "ACTIVE", endsAt: { gt: new Date() } }, orderBy: { endsAt: "desc" } });
    const start = current?.endsAt ?? new Date();
    const end = data.grantMonths ? addMonths(start, data.grantMonths) : new Date(start.getTime() + data.grantDays! * 86400_000);
    await prisma.subscription.create({ data: { userId: id, status: "ACTIVE", startsAt: start, endsAt: end } });
  }
  if (data.revokeAccess) {
    await prisma.subscription.updateMany({ where: { userId: id, status: { in: ["ACTIVE", "TRIAL"] } }, data: { status: "CANCELED", endsAt: new Date() } });
  }
  return json({ ok: true });
});

export const DELETE = handle<Ctx>(async (_req, { params }) => {
  const admin = await apiAdmin();
  const { id } = await params;
  if (id === admin.id) throw new HttpError(400, "Você não pode excluir a si mesmo");
  await prisma.user.delete({ where: { id } });
  return json({ ok: true });
});

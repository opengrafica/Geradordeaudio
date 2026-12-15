import { z } from "zod";
import { prisma } from "@/lib/db";
import { checkPassword, clearSessionCookie, hashPassword } from "@/lib/auth";
import { apiUser, handle, HttpError, json, parse } from "@/lib/api";

const schema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(30).optional(),
  currentPassword: z.string().max(100).optional(),
  newPassword: z.string().min(8).max(100).optional(),
});

export const PATCH = handle(async (req) => {
  const user = await apiUser({ subscription: false });
  const data = await parse(req, schema);
  const update: Record<string, unknown> = {};
  if (data.name) update.name = data.name;
  if (data.phone !== undefined) update.phone = data.phone;
  if (data.newPassword) {
    if (!data.currentPassword || !(await checkPassword(data.currentPassword, user.passwordHash))) throw new HttpError(400, "Senha atual incorreta");
    update.passwordHash = await hashPassword(data.newPassword);
  }
  await prisma.user.update({ where: { id: user.id }, data: update });
  return json({ ok: true });
});

/** LGPD: exclusão definitiva da conta e de todos os dados pessoais e financeiros. */
export const DELETE = handle(async (req) => {
  const user = await apiUser({ subscription: false });
  const { password } = await parse(req, z.object({ password: z.string().min(1) }));
  if (!(await checkPassword(password, user.passwordHash))) throw new HttpError(400, "Senha incorreta");
  if (user.role === "ADMIN" && (await prisma.user.count({ where: { role: "ADMIN" } })) <= 1) throw new HttpError(400, "Não é possível excluir o único administrador");
  await prisma.user.delete({ where: { id: user.id } });
  await clearSessionCookie();
  return json({ ok: true });
});

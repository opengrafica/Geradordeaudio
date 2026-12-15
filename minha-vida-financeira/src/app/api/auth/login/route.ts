import { z } from "zod";
import { prisma } from "@/lib/db";
import { checkPassword, createSessionCookie } from "@/lib/auth";
import { clientIp, handle, HttpError, json, parse, rateLimit } from "@/lib/api";

const schema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1).max(100) });

export const POST = handle(async (req) => {
  const data = await parse(req, schema);
  rateLimit(`login:${clientIp(req)}:${data.email}`, 10);
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user || !(await checkPassword(data.password, user.passwordHash))) throw new HttpError(401, "E-mail ou senha incorretos");
  if (user.status === "BLOCKED") throw new HttpError(403, "Acesso bloqueado. Fale com o suporte.");
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await createSessionCookie(user);
  return json({ ok: true, role: user.role });
});

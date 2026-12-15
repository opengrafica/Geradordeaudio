import { z } from "zod";
import { prisma } from "@/lib/db";
import { createSessionCookie, hashPassword } from "@/lib/auth";
import { clientIp, handle, HttpError, json, parse, rateLimit } from "@/lib/api";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email(),
  phone: z.string().trim().max(30).optional(),
  password: z.string().min(8, "mínimo 8 caracteres").max(100),
  consent: z.literal(true, { message: "É necessário aceitar os termos e a política de privacidade" }),
});

export const POST = handle(async (req) => {
  rateLimit(`register:${clientIp(req)}`, 8);
  const data = await parse(req, schema);
  if (await prisma.user.findUnique({ where: { email: data.email } })) throw new HttpError(409, "E-mail já cadastrado");
  const trialDays = Number(process.env.TRIAL_DAYS ?? 7);
  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      passwordHash: await hashPassword(data.password),
      lgpdConsentAt: new Date(),
      lastLoginAt: new Date(),
      subscriptions:
        trialDays > 0
          ? { create: { status: "TRIAL", endsAt: new Date(Date.now() + trialDays * 86400_000) } }
          : undefined,
    },
  });
  await createSessionCookie(user);
  return json({ ok: true, trial: trialDays > 0 }, 201);
});

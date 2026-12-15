import { z } from "zod";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import { apiAdmin, handle, HttpError, json, parse } from "@/lib/api";
import { addMonths } from "@/lib/billing";

export const POST = handle(async (req) => {
  await apiAdmin();
  const data = await parse(
    req,
    z.object({
      name: z.string().trim().min(2).max(120),
      email: z.string().trim().toLowerCase().email(),
      phone: z.string().max(30).optional(),
      password: z.string().min(8).max(100),
      role: z.enum(["USER", "ADMIN"]).default("USER"),
      months: z.coerce.number().int().min(0).max(60).default(0),
    }),
  );
  if (await prisma.user.findUnique({ where: { email: data.email } })) throw new HttpError(409, "E-mail já cadastrado");
  const user = await prisma.user.create({
    data: {
      name: data.name, email: data.email, phone: data.phone, role: data.role,
      passwordHash: await hashPassword(data.password),
      subscriptions: data.months > 0 ? { create: { status: "ACTIVE", endsAt: addMonths(new Date(), data.months) } } : undefined,
    },
  });
  return json({ id: user.id }, 201);
});

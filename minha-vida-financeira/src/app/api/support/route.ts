import { z } from "zod";
import { prisma } from "@/lib/db";
import { apiUser, handle, json, parse } from "@/lib/api";

export const GET = handle(async () => {
  const user = await apiUser({ subscription: false });
  return json(await prisma.supportTicket.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" }, include: { messages: { orderBy: { createdAt: "asc" } } } }));
});

export const POST = handle(async (req) => {
  const user = await apiUser({ subscription: false });
  const data = await parse(req, z.object({ subject: z.string().trim().min(3).max(150), message: z.string().trim().min(3).max(5000) }));
  const t = await prisma.supportTicket.create({
    data: { userId: user.id, subject: data.subject, messages: { create: { authorId: user.id, body: data.message } } },
  });
  return json(t, 201);
});

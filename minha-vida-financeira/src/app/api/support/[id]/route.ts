import { z } from "zod";
import { prisma } from "@/lib/db";
import { apiUser, handle, HttpError, json, parse } from "@/lib/api";

/** Resposta em um chamado. Cliente só responde os próprios; administrador responde qualquer um. */
export const POST = handle<{ params: Promise<{ id: string }> }>(async (req, { params }) => {
  const user = await apiUser({ subscription: false });
  const { id } = await params;
  const data = await parse(req, z.object({ message: z.string().trim().min(1).max(5000).optional(), close: z.boolean().optional() }));
  const isAdmin = user.role === "ADMIN";
  const ticket = await prisma.supportTicket.findFirst({ where: isAdmin ? { id } : { id, userId: user.id } });
  if (!ticket) throw new HttpError(404, "Chamado não encontrado");
  if (data.message) await prisma.ticketMessage.create({ data: { ticketId: id, authorId: user.id, body: data.message, fromStaff: isAdmin } });
  const status = data.close ? "CLOSED" : data.message ? (isAdmin ? "ANSWERED" : "OPEN") : ticket.status;
  await prisma.supportTicket.update({ where: { id }, data: { status } });
  return json({ ok: true });
});

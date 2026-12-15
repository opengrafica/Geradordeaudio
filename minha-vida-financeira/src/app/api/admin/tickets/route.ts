import { prisma } from "@/lib/db";
import { apiAdmin, handle, json } from "@/lib/api";

export const GET = handle(async () => {
  await apiAdmin();
  return json(
    await prisma.supportTicket.findMany({
      orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
      take: 200,
      include: { user: { select: { name: true, email: true } }, messages: { orderBy: { createdAt: "asc" } } },
    }),
  );
});

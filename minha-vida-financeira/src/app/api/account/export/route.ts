import { prisma, plain } from "@/lib/db";
import { apiUser, handle } from "@/lib/api";

/** LGPD: portabilidade — exporta todos os dados do titular em JSON. */
export const GET = handle(async () => {
  const user = await apiUser({ subscription: false });
  const data = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      name: true, email: true, phone: true, createdAt: true, lgpdConsentAt: true,
      transactions: true, bills: true, cards: true, debts: true, goals: true, investments: true, budgets: true,
      simulations: true, lessonProgress: true, subscriptions: true, payments: true,
      tickets: { include: { messages: true } },
    },
  });
  return new Response(JSON.stringify(plain(data), null, 2), {
    headers: { "Content-Type": "application/json", "Content-Disposition": `attachment; filename="meus-dados-minha-vida-financeira.json"` },
  });
});

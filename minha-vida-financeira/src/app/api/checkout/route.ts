import { z } from "zod";
import { prisma } from "@/lib/db";
import { apiUser, handle, HttpError, json, parse } from "@/lib/api";
import { createMercadoPagoCheckout, mercadoPagoEnabled } from "@/lib/billing";

export const POST = handle(async (req) => {
  const user = await apiUser({ subscription: false });
  const { plan: slug } = await parse(req, z.object({ plan: z.string().min(1).max(60) }));
  const plan = await prisma.plan.findFirst({ where: { slug, active: true } });
  if (!plan) throw new HttpError(404, "Plano não encontrado");
  const payment = await prisma.payment.create({
    data: { userId: user.id, planId: plan.id, amountCents: plan.priceCents, provider: mercadoPagoEnabled() ? "mercadopago" : "manual" },
  });
  if (!mercadoPagoEnabled()) return json({ mode: "manual", paymentId: payment.id });
  const pref = await createMercadoPagoCheckout({
    paymentId: payment.id,
    title: `Minha Vida Financeira — ${plan.name}`,
    amountCents: plan.priceCents,
    payerEmail: user.email,
    payerName: user.name,
  });
  await prisma.payment.update({ where: { id: payment.id }, data: { checkoutUrl: pref.init_point, providerRef: pref.id } });
  return json({ mode: "mercadopago", url: pref.init_point, paymentId: payment.id });
});

export const GET = handle(async (req) => {
  const user = await apiUser({ subscription: false });
  const ref = new URL(req.url).searchParams.get("ref") ?? "";
  const p = await prisma.payment.findFirst({ where: { id: ref, userId: user.id }, select: { id: true, status: true } });
  if (!p) throw new HttpError(404, "Pagamento não encontrado");
  return json(p);
});

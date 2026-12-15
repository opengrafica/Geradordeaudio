import "server-only";
import { prisma } from "./db";

export const addMonths = (d: Date, m: number) => {
  const r = new Date(d);
  r.setMonth(r.getMonth() + m);
  return r;
};

/** Aprova um pagamento e libera/estende a assinatura. Idempotente. */
export async function approvePayment(paymentId: string, providerRef?: string) {
  return prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({ where: { id: paymentId }, include: { plan: true } });
    if (!payment) throw new Error("Pagamento não encontrado");
    if (payment.status === "APPROVED") return payment;
    const current = await tx.subscription.findFirst({
      where: { userId: payment.userId, status: { in: ["ACTIVE", "TRIAL"] }, endsAt: { gt: new Date() } },
      orderBy: { endsAt: "desc" },
    });
    // período pago começa ao fim de uma assinatura paga vigente (renovação antecipada); teste grátis é substituído
    const start = current && current.status === "ACTIVE" ? current.endsAt : new Date();
    if (current?.status === "TRIAL") await tx.subscription.update({ where: { id: current.id }, data: { status: "EXPIRED", endsAt: new Date() } });
    const sub = await tx.subscription.create({
      data: { userId: payment.userId, planId: payment.planId, status: "ACTIVE", startsAt: start, endsAt: addMonths(start, payment.plan.months) },
    });
    return tx.payment.update({
      where: { id: payment.id },
      data: { status: "APPROVED", paidAt: new Date(), subscriptionId: sub.id, providerRef: providerRef ?? payment.providerRef },
    });
  });
}

export async function setPaymentStatus(paymentId: string, status: "REJECTED" | "CANCELED" | "REFUNDED") {
  const p = await prisma.payment.update({ where: { id: paymentId }, data: { status } });
  if (status === "REFUNDED" && p.subscriptionId) {
    await prisma.subscription.update({ where: { id: p.subscriptionId }, data: { status: "CANCELED", endsAt: new Date() } });
  }
  return p;
}

// ----------------------------------------------------------- Mercado Pago
const MP = "https://api.mercadopago.com";
export const mercadoPagoEnabled = () => Boolean(process.env.MERCADOPAGO_ACCESS_TOKEN);

export async function createMercadoPagoCheckout(opts: {
  paymentId: string;
  title: string;
  amountCents: number;
  payerEmail: string;
  payerName: string;
}) {
  const base = process.env.APP_URL ?? "http://localhost:3000";
  const res = await fetch(`${MP}/checkout/preferences`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}`, "Content-Type": "application/json", "X-Idempotency-Key": opts.paymentId },
    body: JSON.stringify({
      items: [{ id: opts.paymentId, title: opts.title, quantity: 1, currency_id: "BRL", unit_price: opts.amountCents / 100 }],
      payer: { email: opts.payerEmail, name: opts.payerName },
      external_reference: opts.paymentId,
      notification_url: `${base}/api/webhooks/mercadopago`,
      back_urls: {
        success: `${base}/checkout/retorno?status=success&ref=${opts.paymentId}`,
        pending: `${base}/checkout/retorno?status=pending&ref=${opts.paymentId}`,
        failure: `${base}/checkout/retorno?status=failure&ref=${opts.paymentId}`,
      },
      auto_return: "approved",
      statement_descriptor: "MINHAVIDAFIN",
    }),
  });
  if (!res.ok) throw new Error(`Mercado Pago: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as { id: string; init_point: string };
  return data;
}

export async function fetchMercadoPagoPayment(id: string) {
  const res = await fetch(`${MP}/v1/payments/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${process.env.MERCADOPAGO_ACCESS_TOKEN}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Mercado Pago: ${res.status}`);
  return (await res.json()) as { id: number; status: string; external_reference: string | null; transaction_amount: number };
}

/** Sincroniza o status de um pagamento do Mercado Pago com o banco. */
export async function syncMercadoPagoPayment(mpPaymentId: string) {
  const mp = await fetchMercadoPagoPayment(mpPaymentId);
  if (!mp.external_reference) return null;
  const payment = await prisma.payment.findUnique({ where: { id: mp.external_reference } });
  if (!payment) return null;
  if (mp.status === "approved") {
    if (Math.round(mp.transaction_amount * 100) < payment.amountCents) throw new Error("Valor pago divergente");
    return approvePayment(payment.id, String(mp.id));
  }
  if (["rejected", "cancelled"].includes(mp.status) && payment.status === "PENDING")
    return setPaymentStatus(payment.id, mp.status === "rejected" ? "REJECTED" : "CANCELED");
  if (["refunded", "charged_back"].includes(mp.status)) return setPaymentStatus(payment.id, "REFUNDED");
  return payment;
}

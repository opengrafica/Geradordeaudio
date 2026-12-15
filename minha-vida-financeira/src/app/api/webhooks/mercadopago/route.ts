import crypto from "node:crypto";
import { handle, json } from "@/lib/api";
import { mercadoPagoEnabled, syncMercadoPagoPayment } from "@/lib/billing";

/**
 * Webhook do Mercado Pago. O status é sempre confirmado consultando a API do Mercado Pago
 * com o token privado (nunca confiamos apenas no corpo recebido). Se MERCADOPAGO_WEBHOOK_SECRET
 * estiver definido, a assinatura x-signature também é validada.
 */
function validSignature(req: Request, dataId: string) {
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (!secret) return true;
  const sig = req.headers.get("x-signature") ?? "";
  const requestId = req.headers.get("x-request-id") ?? "";
  const parts = Object.fromEntries(sig.split(",").map((p) => p.split("=").map((s) => s.trim())));
  if (!parts.ts || !parts.v1) return false;
  const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${parts.ts};`;
  const hmac = crypto.createHmac("sha256", secret).update(manifest).digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(hmac), Buffer.from(parts.v1));
  } catch {
    return false;
  }
}

export const POST = handle(async (req) => {
  if (!mercadoPagoEnabled()) return json({ ignored: true });
  const url = new URL(req.url);
  const body = (await req.json().catch(() => ({}))) as { type?: string; action?: string; data?: { id?: string | number } };
  const type = body.type ?? url.searchParams.get("type") ?? url.searchParams.get("topic");
  const id = String(body.data?.id ?? url.searchParams.get("data.id") ?? url.searchParams.get("id") ?? "");
  if (type !== "payment" || !id) return json({ ignored: true });
  if (!validSignature(req, id)) return json({ error: "assinatura inválida" }, 401);
  await syncMercadoPagoPayment(id);
  return json({ ok: true });
});

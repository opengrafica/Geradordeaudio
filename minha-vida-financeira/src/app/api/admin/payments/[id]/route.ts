import { z } from "zod";
import { apiAdmin, handle, json, parse } from "@/lib/api";
import { approvePayment, setPaymentStatus } from "@/lib/billing";

export const PATCH = handle<{ params: Promise<{ id: string }> }>(async (req, { params }) => {
  await apiAdmin();
  const { id } = await params;
  const { action } = await parse(req, z.object({ action: z.enum(["approve", "reject", "refund", "cancel"]) }));
  if (action === "approve") await approvePayment(id);
  else await setPaymentStatus(id, action === "reject" ? "REJECTED" : action === "refund" ? "REFUNDED" : "CANCELED");
  return json({ ok: true });
});

"use client";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client";

export function PaymentActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  async function act(action: string, msg: string) {
    if (!confirm(msg)) return;
    try {
      await api(`/api/admin/payments/${id}`, { method: "PATCH", body: { action } });
      router.refresh();
    } catch (e) {
      alert((e as Error).message);
    }
  }
  if (status === "PENDING")
    return (
      <div className="flex justify-end gap-1">
        <button className="btn-primary btn-sm" onClick={() => act("approve", "Confirmar o recebimento e liberar o acesso do cliente?")}>Aprovar</button>
        <button className="btn-outline btn-sm" onClick={() => act("cancel", "Cancelar este pedido?")}>Cancelar</button>
      </div>
    );
  if (status === "APPROVED") return <button className="btn-outline btn-sm" onClick={() => act("refund", "Registrar reembolso? O acesso desse período será encerrado.")}>Reembolsar</button>;
  return null;
}

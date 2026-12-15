"use client";
import { useState } from "react";
import { Lock } from "lucide-react";
import { api } from "@/lib/client";
import { Notice } from "@/components/ui";

export function CheckoutButton({ plan, online, supportEmail }: { plan: string; online: boolean; supportEmail: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [manual, setManual] = useState<string | null>(null);
  async function go() {
    setLoading(true);
    setError("");
    try {
      const r = await api<{ mode: string; url?: string; paymentId: string }>("/api/checkout", { method: "POST", body: { plan } });
      if (r.mode === "mercadopago" && r.url) window.location.href = r.url;
      else {
        setManual(r.paymentId);
        setLoading(false);
      }
    } catch (e) {
      setError((e as Error).message);
      setLoading(false);
    }
  }
  if (manual)
    return (
      <div className="mt-6 space-y-3">
        <Notice tone="success">Pedido registrado! Código: <strong>{manual}</strong></Notice>
        <p className="text-sm text-slate-600">
          O pagamento online ainda não está ativado. Envie o código do pedido para <strong>{supportEmail || "o suporte"}</strong> para receber os dados de pagamento (Pix).
          Seu acesso é liberado assim que o pagamento for confirmado pelo administrador.
        </p>
      </div>
    );
  return (
    <div className="mt-6">
      {error && <div className="mb-3"><Notice tone="error">{error}</Notice></div>}
      <button onClick={go} disabled={loading} className="btn-primary w-full py-3 text-base">
        <Lock size={18} /> {loading ? "Redirecionando..." : online ? "Pagar com Mercado Pago" : "Confirmar pedido"}
      </button>
      {online && <p className="mt-2 text-center text-xs text-slate-500">Pix, cartão de crédito ou boleto · ambiente seguro do Mercado Pago</p>}
    </div>
  );
}

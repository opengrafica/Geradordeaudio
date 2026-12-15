"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CircleCheck, Clock, TriangleAlert } from "lucide-react";

function Retorno() {
  const params = useSearchParams();
  const ref = params.get("ref") ?? "";
  const [status, setStatus] = useState<string>(params.get("status") === "failure" ? "REJECTED" : "PENDING");
  useEffect(() => {
    if (!ref) return;
    let n = 0;
    const t = setInterval(async () => {
      n++;
      const r = await fetch(`/api/checkout?ref=${encodeURIComponent(ref)}`);
      if (r.ok) {
        const d = await r.json();
        setStatus(d.status);
        if (d.status !== "PENDING") clearInterval(t);
      }
      if (n > 40) clearInterval(t);
    }, 3000);
    return () => clearInterval(t);
  }, [ref]);
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      {status === "APPROVED" ? (
        <>
          <CircleCheck size={56} className="mx-auto text-emerald-600" />
          <h1 className="mt-4 text-2xl font-bold">Pagamento confirmado!</h1>
          <p className="mt-2 text-slate-600">Seu acesso já está liberado. Bem-vindo(a)!</p>
          <Link href="/app" className="btn-primary mt-6">Ir para o meu painel</Link>
        </>
      ) : status === "PENDING" ? (
        <>
          <Clock size={56} className="mx-auto text-gold-500" />
          <h1 className="mt-4 text-2xl font-bold">Aguardando confirmação</h1>
          <p className="mt-2 text-slate-600">Assim que o Mercado Pago confirmar o pagamento, seu acesso será liberado automaticamente. Pix costuma ser imediato; boleto pode levar até 3 dias úteis.</p>
          <Link href="/app" className="btn-outline mt-6">Voltar ao painel</Link>
        </>
      ) : (
        <>
          <TriangleAlert size={56} className="mx-auto text-rose-600" />
          <h1 className="mt-4 text-2xl font-bold">Pagamento não aprovado</h1>
          <p className="mt-2 text-slate-600">Tente novamente com outra forma de pagamento ou fale com o suporte.</p>
          <Link href="/planos" className="btn-primary mt-6">Tentar novamente</Link>
        </>
      )}
    </div>
  );
}

export default function Page() {
  return <Suspense><Retorno /></Suspense>;
}

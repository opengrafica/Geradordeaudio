import { PlanCards } from "@/components/PlanCards";
import { ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = { title: "Planos e preços" };

export default function PlanosPage() {
  return (
    <div className="bg-gradient-to-b from-navy-900 via-navy-900 to-slate-50 pb-20">
      <div className="mx-auto max-w-6xl px-4 pt-14 text-center text-white">
        <h1 className="text-3xl font-extrabold sm:text-4xl">Escolha seu plano</h1>
        <p className="mx-auto mt-3 max-w-2xl text-slate-300">Acesso completo a todas as ferramentas, calculadoras, simuladores e à Escola de Educação Financeira. Cancele quando quiser.</p>
      </div>
      <div className="mx-auto mt-10 max-w-6xl px-4">
        <PlanCards />
        <p className="mt-8 flex items-center justify-center gap-2 text-center text-sm text-slate-600">
          <ShieldCheck size={18} className="text-emerald-600" /> Pagamento seguro via Mercado Pago (Pix, cartão ou boleto). Direito de arrependimento em até 7 dias (art. 49 do CDC).
        </p>
      </div>
    </div>
  );
}

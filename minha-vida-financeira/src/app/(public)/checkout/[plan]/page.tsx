import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { brl } from "@/lib/finance";
import { mercadoPagoEnabled } from "@/lib/billing";
import { CheckoutButton } from "./CheckoutButton";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
export const metadata = { title: "Checkout" };

export default async function Checkout({ params }: { params: Promise<{ plan: string }> }) {
  const { plan: slug } = await params;
  const user = await currentUser();
  if (!user) redirect(`/login?next=/checkout/${slug}`);
  const plan = await prisma.plan.findFirst({ where: { slug, active: true } });
  if (!plan) notFound();
  return (
    <div className="mx-auto max-w-xl px-4 py-14">
      <h1 className="page-title">Finalizar assinatura</h1>
      <div className="card mt-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-sm text-slate-500">Plano</div>
            <div className="text-xl font-bold">{plan.name}</div>
            <div className="text-sm text-slate-500">{plan.months} {plan.months === 1 ? "mês" : "meses"} de acesso completo</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-extrabold text-navy-900">{brl(plan.priceCents / 100)}</div>
            {plan.months > 1 && <div className="text-xs text-emerald-700">{brl(plan.priceCents / 100 / plan.months)}/mês</div>}
          </div>
        </div>
        <hr className="my-5 border-slate-200" />
        <dl className="space-y-1 text-sm">
          <div className="flex justify-between"><dt className="text-slate-500">Cliente</dt><dd className="font-medium">{user.name}</dd></div>
          <div className="flex justify-between"><dt className="text-slate-500">E-mail</dt><dd className="font-medium">{user.email}</dd></div>
        </dl>
        <CheckoutButton plan={plan.slug} online={mercadoPagoEnabled()} supportEmail={process.env.SUPPORT_EMAIL ?? ""} />
        <p className="mt-4 text-xs leading-5 text-slate-500">
          Sem renovação automática. Direito de arrependimento em até 7 dias (art. 49 do CDC). Ao assinar você concorda com os Termos de uso.
          Serviço de educação e organização financeira — não constitui recomendação de investimentos.
        </p>
      </div>
    </div>
  );
}

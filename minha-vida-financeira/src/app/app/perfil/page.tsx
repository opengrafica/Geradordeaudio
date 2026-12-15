import Link from "next/link";
import { requirePageUser, activeSubscription } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { brl } from "@/lib/finance";
import { Card } from "@/components/ui";
import { ProfileForms, SimulationHistory } from "./ProfileForms";

export const metadata = { title: "Meu perfil" };

const PSTATUS: Record<string, string> = { PENDING: "Pendente", APPROVED: "Aprovado", REJECTED: "Recusado", REFUNDED: "Reembolsado", CANCELED: "Cancelado" };

export default async function Perfil() {
  const user = await requirePageUser();
  const [sub, payments, lessons, done] = await Promise.all([
    activeSubscription(user.id),
    prisma.payment.findMany({ where: { userId: user.id }, include: { plan: true }, orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.lesson.count({ where: { published: true } }),
    prisma.lessonProgress.count({ where: { userId: user.id } }),
  ]);
  return (
    <div className="space-y-6">
      <h1 className="page-title">Meu perfil</h1>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Assinatura">
          {sub ? (
            <>
              <div className="text-lg font-bold">{sub.status === "TRIAL" ? "Teste grátis" : sub.plan?.name ?? "Acesso liberado"}</div>
              <div className="text-sm text-slate-500">Válida até {sub.endsAt.toLocaleDateString("pt-BR")}</div>
            </>
          ) : (
            <div className="text-sm text-slate-500">{user.role === "ADMIN" ? "Administrador (acesso total)" : "Sem assinatura ativa"}</div>
          )}
          <Link href="/assinar" className="btn-gold mt-4 w-full">Renovar / mudar plano</Link>
        </Card>
        <Card title="Progresso dos cursos">
          <div className="text-3xl font-extrabold">{done}/{lessons}</div>
          <div className="text-sm text-slate-500">aulas concluídas</div>
          <Link href="/app/escola" className="btn-outline mt-4 w-full">Ir para a Escola</Link>
        </Card>
        <Card title="Pagamentos">
          {payments.length === 0 ? (
            <p className="text-sm text-slate-500">Nenhum pagamento.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {payments.map((p) => (
                <li key={p.id} className="flex justify-between gap-2">
                  <span>{p.createdAt.toLocaleDateString("pt-BR")} · {p.plan.name}</span>
                  <span className="text-right"><strong>{brl(p.amountCents / 100)}</strong> <span className="text-xs text-slate-500">{PSTATUS[p.status]}</span></span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      <ProfileForms name={user.name} email={user.email} phone={user.phone ?? ""} consentAt={user.lgpdConsentAt?.toISOString() ?? null} />
      <SimulationHistory />
    </div>
  );
}

import { redirect } from "next/navigation";
import { currentUser, activeSubscription } from "@/lib/auth";
import { PlanCards } from "@/components/PlanCards";
import { Notice } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "Assinar" };

export default async function Assinar() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/assinar");
  const sub = await activeSubscription(user.id);
  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <h1 className="page-title">Olá, {user.name.split(" ")[0]}! Escolha seu plano</h1>
      <div className="mt-4 max-w-3xl">
        {sub ? (
          <Notice tone="success">Seu acesso está ativo até {sub.endsAt.toLocaleDateString("pt-BR")}. Você pode renovar antecipadamente — o novo período começa ao fim do atual.</Notice>
        ) : (
          <Notice tone="warn">Seu período de acesso terminou ou ainda não foi ativado. Seus dados continuam salvos: escolha um plano para continuar.</Notice>
        )}
      </div>
      <div className="mt-10"><PlanCards /></div>
    </div>
  );
}

import Link from "next/link";
import { prisma } from "@/lib/db";
import { Card } from "@/components/ui";
import { ClientActions, NewClient } from "./ClientActions";

export const metadata = { title: "Clientes" };

export default async function Clientes({ searchParams }: { searchParams: Promise<{ q?: string; f?: string }> }) {
  const { q = "", f = "all" } = await searchParams;
  const now = new Date();
  const where = {
    AND: [
      q ? { OR: [{ name: { contains: q, mode: "insensitive" as const } }, { email: { contains: q, mode: "insensitive" as const } }] } : {},
      f === "blocked" ? { status: "BLOCKED" as const } : {},
      f === "active" ? { subscriptions: { some: { status: "ACTIVE" as const, endsAt: { gt: now } } } } : {},
      f === "trial" ? { subscriptions: { some: { status: "TRIAL" as const, endsAt: { gt: now } } } } : {},
      f === "inactive" ? { subscriptions: { none: { status: { in: ["ACTIVE" as const, "TRIAL" as const] }, endsAt: { gt: now } } } } : {},
    ],
  };
  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 300,
    include: { subscriptions: { where: { endsAt: { gt: now }, status: { in: ["ACTIVE", "TRIAL"] } }, orderBy: { endsAt: "desc" }, take: 1, include: { plan: true } }, _count: { select: { payments: { where: { status: "APPROVED" } } } } },
  });
  const filters = [["all", "Todos"], ["active", "Assinantes"], ["trial", "Em teste"], ["inactive", "Sem acesso"], ["blocked", "Bloqueados"]];
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Clientes e acessos</h1>
          <p className="text-sm text-slate-500">Cadastre clientes, libere ou bloqueie acessos e gerencie assinaturas.</p>
        </div>
        <NewClient />
      </div>
      <Card>
        <form className="mb-4 flex flex-wrap gap-2">
          <input name="q" defaultValue={q} placeholder="Buscar por nome ou e-mail" className="input max-w-xs" />
          <input type="hidden" name="f" value={f} />
          <button className="btn-navy">Buscar</button>
        </form>
        <div className="mb-4 flex flex-wrap gap-2">
          {filters.map(([k, l]) => (
            <Link key={k} href={`/admin/clientes?f=${k}${q ? `&q=${encodeURIComponent(q)}` : ""}`} className={`rounded-full px-3 py-1 text-xs font-semibold ${f === k ? "bg-navy-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{l}</Link>
          ))}
        </div>
        <div className="-mx-5 overflow-x-auto">
          <table className="table min-w-[760px]">
            <thead><tr><th className="pl-5">Cliente</th><th>Cadastro</th><th>Acesso</th><th>Compras</th><th>Status</th><th className="pr-5 text-right">Ações</th></tr></thead>
            <tbody>
              {users.map((u) => {
                const s = u.subscriptions[0];
                return (
                  <tr key={u.id}>
                    <td className="pl-5">
                      <div className="font-medium">{u.name} {u.role === "ADMIN" && <span className="badge ml-1 bg-gold-100 text-gold-700">admin</span>}</div>
                      <div className="text-xs text-slate-500">{u.email}{u.phone ? ` · ${u.phone}` : ""}</div>
                    </td>
                    <td className="text-slate-600">{u.createdAt.toLocaleDateString("pt-BR")}</td>
                    <td>{s ? <span className={`badge ${s.status === "TRIAL" ? "bg-gold-50 text-gold-700" : "bg-emerald-50 text-emerald-700"}`}>{s.status === "TRIAL" ? "Teste" : s.plan?.name ?? "Liberado"} até {s.endsAt.toLocaleDateString("pt-BR")}</span> : <span className="badge bg-slate-100 text-slate-500">Sem acesso</span>}</td>
                    <td>{u._count.payments}</td>
                    <td>{u.status === "BLOCKED" ? <span className="badge bg-rose-100 text-rose-700">Bloqueado</span> : <span className="badge bg-emerald-50 text-emerald-700">Ativo</span>}</td>
                    <td className="pr-5 text-right"><ClientActions id={u.id} name={u.name} status={u.status} role={u.role} hasAccess={!!s} /></td>
                  </tr>
                );
              })}
              {users.length === 0 && <tr><td colSpan={6} className="py-6 text-center text-slate-500">Nenhum cliente encontrado.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

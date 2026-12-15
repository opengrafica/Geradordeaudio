import { requirePageAdmin } from "@/lib/auth";
import { ADMIN_NAV, Sidebar } from "@/components/AppNav";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageAdmin();
  return (
    <div className="min-h-screen">
      <Sidebar nav={ADMIN_NAV} user={{ name: user.name, email: user.email }} isAdmin />
      <div className="lg:pl-64">
        <div className="bg-gold-500 px-4 py-1.5 text-center text-xs font-semibold text-navy-950">Área administrativa</div>
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">{children}</main>
      </div>
    </div>
  );
}

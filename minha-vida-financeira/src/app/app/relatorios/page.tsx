import { requirePageUser } from "@/lib/auth";
import { getOverview } from "@/lib/stats";
import { Reports } from "./Reports";

export const metadata = { title: "Relatórios" };

export default async function Page() {
  const user = await requirePageUser();
  const o = await getOverview(user.id, 12);
  return <Reports userName={user.name} data={JSON.parse(JSON.stringify(o))} />;
}

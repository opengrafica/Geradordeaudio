import { prisma, plain } from "@/lib/db";
import { apiUser, handle, HttpError, json, parse } from "@/lib/api";
import { RESOURCES, isResource } from "@/lib/resources";

type Ctx = { params: Promise<{ resource: string; id: string }> };

async function owned(resource: string, id: string, userId: string) {
  if (!isResource(resource)) throw new HttpError(404, "Recurso inexistente");
  const cfg = RESOURCES[resource];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const delegate = (prisma as any)[cfg.model];
  const row = await delegate.findFirst({ where: { id, userId } });
  if (!row) throw new HttpError(404, "Registro não encontrado");
  return { cfg, delegate };
}

export const PATCH = handle<Ctx>(async (req, { params }) => {
  const user = await apiUser();
  const { resource, id } = await params;
  const { cfg, delegate } = await owned(resource, id, user.id);
  const data = (await parse(req, cfg.schema.partial() as unknown as import("zod").ZodType<Record<string, unknown>>)) as Record<string, unknown>;
  for (const k of Object.keys(data)) if (data[k] === undefined) delete data[k];
  if (resource === "transactions" && data.cardId) {
    const card = await prisma.creditCard.findFirst({ where: { id: String(data.cardId), userId: user.id } });
    if (!card) throw new HttpError(400, "Cartão inválido");
  }
  const row = await delegate.update({ where: { id }, data });
  return json(plain(row));
});

export const DELETE = handle<Ctx>(async (_req, { params }) => {
  const user = await apiUser();
  const { resource, id } = await params;
  const { delegate } = await owned(resource, id, user.id);
  await delegate.delete({ where: { id } });
  return json({ ok: true });
});

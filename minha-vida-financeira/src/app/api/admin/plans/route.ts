import { prisma } from "@/lib/db";
import { apiAdmin, handle, json, parse } from "@/lib/api";
import { planSchema } from "./schema";

export const GET = handle(async () => {
  await apiAdmin();
  return json(await prisma.plan.findMany({ orderBy: { months: "asc" } }));
});
export const POST = handle(async (req) => {
  await apiAdmin();
  return json(await prisma.plan.create({ data: await parse(req, planSchema) }), 201);
});

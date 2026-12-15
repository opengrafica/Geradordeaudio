import { prisma } from "@/lib/db";
import { apiAdmin, handle, json, parsePatch } from "@/lib/api";
import { lessonSchema } from "../schema";

type Ctx = { params: Promise<{ id: string }> };
export const GET = handle<Ctx>(async (_req, { params }) => {
  await apiAdmin();
  const { id } = await params;
  return json(await prisma.lesson.findUniqueOrThrow({ where: { id } }));
});
export const PATCH = handle<Ctx>(async (req, { params }) => {
  await apiAdmin();
  const { id } = await params;
  return json(await prisma.lesson.update({ where: { id }, data: await parsePatch(req, lessonSchema.partial()) }));
});
export const DELETE = handle<Ctx>(async (_req, { params }) => {
  await apiAdmin();
  const { id } = await params;
  await prisma.lesson.delete({ where: { id } });
  return json({ ok: true });
});

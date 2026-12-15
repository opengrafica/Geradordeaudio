import { z } from "zod";
import { prisma } from "@/lib/db";
import { apiUser, handle, HttpError, json, parse } from "@/lib/api";

export const POST = handle<{ params: Promise<{ id: string }> }>(async (req, { params }) => {
  const user = await apiUser();
  const { id } = await params;
  const { score } = await parse(req, z.object({ score: z.coerce.number().int().min(0).max(100) }));
  const lesson = await prisma.lesson.findFirst({ where: { id, published: true } });
  if (!lesson) throw new HttpError(404, "Aula não encontrada");
  const row = await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId: user.id, lessonId: id } },
    create: { userId: user.id, lessonId: id, score },
    update: { score, completedAt: new Date() },
  });
  return json(row);
});

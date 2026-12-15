import { prisma } from "@/lib/db";
import { apiAdmin, handle, json, parse } from "@/lib/api";
import { lessonSchema } from "./schema";

export const POST = handle(async (req) => {
  await apiAdmin();
  return json(await prisma.lesson.create({ data: await parse(req, lessonSchema) }), 201);
});

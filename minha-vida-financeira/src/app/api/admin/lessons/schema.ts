import { z } from "zod";
export const lessonSchema = z.object({
  module: z.coerce.number().int().min(1).max(99),
  order: z.coerce.number().int().min(1).max(99).default(1),
  slug: z.string().trim().regex(/^[a-z0-9-]+$/).max(100),
  title: z.string().trim().min(2).max(160),
  summary: z.string().max(400).default(""),
  content: z.string().min(1).max(100000),
  exercises: z
    .array(z.object({ question: z.string().min(1), options: z.array(z.string().min(1)).min(2).max(6), answer: z.coerce.number().int().min(0), explanation: z.string().default("") }))
    .default([]),
  activity: z.string().max(5000).default(""),
  published: z.boolean().default(true),
});

import { z } from "zod";
export const planSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9-]+$/, "use letras minúsculas, números e hífen").max(60),
  name: z.string().trim().min(2).max(80),
  interval: z.enum(["MONTHLY", "SEMIANNUAL", "ANNUAL"]),
  months: z.coerce.number().int().min(1).max(60),
  priceCents: z.coerce.number().int().min(100),
  description: z.string().max(500).default(""),
  features: z.array(z.string().trim().min(1).max(200)).max(20).default([]),
  highlight: z.boolean().default(false),
  active: z.boolean().default(true),
});

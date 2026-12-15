import "server-only";
import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { currentUser, activeSubscription } from "./auth";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });

export async function parse<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new HttpError(400, "JSON inválido");
  }
  return schema.parse(body);
}

/**
 * Atualização parcial: valida com o schema parcial, mas mantém SOMENTE os campos enviados
 * (evita que valores padrão do schema sobrescrevam dados existentes).
 */
export async function parsePatch<T extends Record<string, unknown>>(req: Request, schema: ZodType<T>): Promise<Partial<T>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new HttpError(400, "JSON inválido");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new HttpError(400, "JSON inválido");
  const parsed = schema.parse(body) as Record<string, unknown>;
  const sent = new Set(Object.keys(body));
  return Object.fromEntries(Object.entries(parsed).filter(([k, v]) => sent.has(k) && v !== undefined)) as Partial<T>;
}

/** Exige usuário logado e com assinatura ativa (ou admin). */
export async function apiUser(opts: { subscription?: boolean } = { subscription: true }) {
  const user = await currentUser();
  if (!user) throw new HttpError(401, "Não autenticado");
  if (opts.subscription !== false && user.role !== "ADMIN") {
    const sub = await activeSubscription(user.id);
    if (!sub) throw new HttpError(402, "Assinatura inativa");
  }
  return user;
}

export async function apiAdmin() {
  const user = await currentUser();
  if (!user) throw new HttpError(401, "Não autenticado");
  if (user.role !== "ADMIN") throw new HttpError(403, "Acesso restrito ao administrador");
  return user;
}

type Handler<C> = (req: Request, ctx: C) => Promise<Response>;

export function handle<C>(fn: Handler<C>): Handler<C> {
  return async (req, ctx) => {
    try {
      return await fn(req, ctx);
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      if (e instanceof ZodError) return json({ error: "Dados inválidos", issues: e.issues.map((i) => `${i.path.join(".")}: ${i.message}`) }, 422);
      console.error(e);
      return json({ error: "Erro interno" }, 500);
    }
  };
}

/** Limitador simples em memória (por instância) para login/cadastro. */
const hits = new Map<string, { n: number; t: number }>();
export function rateLimit(key: string, max = 10, windowMs = 15 * 60_000) {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || now - h.t > windowMs) {
    hits.set(key, { n: 1, t: now });
    return;
  }
  h.n++;
  if (h.n > max) throw new HttpError(429, "Muitas tentativas. Aguarde alguns minutos.");
}

export const clientIp = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";

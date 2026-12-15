import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "./db";
import { SESSION_COOKIE, SESSION_DAYS, signSession, verifySession } from "./session";
import type { User } from "@prisma/client";

export const hashPassword = (pw: string) => bcrypt.hash(pw, 12);
export const checkPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);

export async function createSessionCookie(user: Pick<User, "id" | "role" | "name">) {
  const token = await signSession({ sub: user.id, role: user.role, name: user.name });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  });
}

export async function clearSessionCookie() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** Usuário logado (consulta o banco: respeita bloqueios imediatamente). */
export async function currentUser() {
  const s = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!s) return null;
  const user = await prisma.user.findUnique({ where: { id: s.sub } });
  if (!user || user.status === "BLOCKED") return null;
  return user;
}

export async function activeSubscription(userId: string) {
  return prisma.subscription.findFirst({
    where: { userId, status: { in: ["ACTIVE", "TRIAL"] }, endsAt: { gt: new Date() } },
    orderBy: { endsAt: "desc" },
    include: { plan: true },
  });
}

/** Para páginas da área do cliente: exige login e assinatura (admins sempre acessam). */
export async function requirePageUser() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") {
    const sub = await activeSubscription(user.id);
    if (!sub) redirect("/assinar");
  }
  return user;
}

export async function requirePageAdmin() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/app");
  return user;
}

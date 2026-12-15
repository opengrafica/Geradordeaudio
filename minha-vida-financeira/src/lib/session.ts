import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "mvf_session";
export const SESSION_DAYS = 7;

export interface SessionPayload {
  sub: string;
  role: "USER" | "ADMIN";
  name: string;
}

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET ausente ou muito curto (mínimo 32 caracteres).");
  return new TextEncoder().encode(s);
}

export async function signSession(p: SessionPayload) {
  return new SignJWT({ role: p.role, name: p.name })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(p.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secret());
}

export async function verifySession(token?: string): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    return { sub: String(payload.sub), role: payload.role as SessionPayload["role"], name: String(payload.name ?? "") };
  } catch {
    return null;
  }
}

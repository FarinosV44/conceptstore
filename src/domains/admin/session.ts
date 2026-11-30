import { SignJWT, jwtVerify } from "jose";
import type { Role } from "@/db/schema";

export const SESSION_COOKIE = "objeta_session";
const MAX_AGE_SECONDS = 60 * 60 * 8;

export type SessionPayload = { sub: string; role: Role; email: string };

const key = (secret: string) => new TextEncoder().encode(secret);

export async function signSession(payload: SessionPayload, secret: string) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(key(secret));
}

export async function verifySession(token: string | undefined, secret: string): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(secret), { algorithms: ["HS256"] });
    if (typeof payload.sub !== "string" || (payload.role !== "ADMIN" && payload.role !== "EDITOR")) return null;
    return { sub: payload.sub, role: payload.role, email: String(payload.email) };
  } catch {
    return null;
  }
}

// RBAC: qué puede hacer cada rol.
const permissions = {
  ADMIN: ["product.edit", "product.publish", "user.manage", "order.view", "settings.edit"],
  EDITOR: ["product.edit", "order.view"],
} as const satisfies Record<Role, readonly string[]>;

export type Permission = (typeof permissions)["ADMIN"][number];

export const can = (role: Role, permission: Permission) =>
  (permissions[role] as readonly string[]).includes(permission);

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: MAX_AGE_SECONDS,
};

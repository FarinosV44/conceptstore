"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDb } from "@/db";
import { auditLogs, users } from "@/db/schema";
import { env } from "@/lib/env";
import { rateLimit } from "@/lib/rate-limit";
import { SESSION_COOKIE, sessionCookieOptions, signSession, verifySession } from "./session";

export type LoginState = { error: string } | null;

const schema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1).max(200),
  next: z.string().optional(),
});

// Hash de referencia para igualar tiempos cuando el usuario no existe.
const DUMMY_HASH = "$2a$12$CwTycUXWue0Thq9StjUM0uJ8.6nqzE2bW8DRVb7wzBqKfQH6Nb9Ty";

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(`login:${ip}`, 8, 15 * 60_000).ok) return { error: "Demasiados intentos. Espera 15 minutos." };

  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Revisa el correo y la contraseña." };

  const db = getDb();
  const user = await db.query.users.findFirst({ where: eq(users.email, parsed.data.email) });
  const ok = await bcrypt.compare(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) return { error: "Correo o contraseña incorrectos." };

  const token = await signSession({ sub: user.id, role: user.role, email: user.email }, env().SESSION_SECRET);
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);
  await db.insert(auditLogs).values({ userId: user.id, action: "auth.login", entityType: "user", entityId: user.id });

  const next = parsed.data.next;
  redirect(next && next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

/** Sesión actual en componentes de servidor del panel. El middleware ya bloquea accesos sin sesión. */
export async function requireSession() {
  const session = await verifySession((await cookies()).get(SESSION_COOKIE)?.value, env().SESSION_SECRET);
  if (!session) redirect("/admin/login");
  return session;
}

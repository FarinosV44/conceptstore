import { describe, expect, it } from "vitest";
import { can, signSession, verifySession } from "@/domains/admin/session";
import { parseEnv } from "@/lib/env";
import { rateLimit } from "@/lib/rate-limit";

const secret = "x".repeat(40);

describe("sesión y roles", () => {
  it("firma y verifica una sesión", async () => {
    const token = await signSession({ sub: "u1", role: "EDITOR", email: "e@x.es" }, secret);
    expect(await verifySession(token, secret)).toMatchObject({ sub: "u1", role: "EDITOR" });
  });
  it("rechaza tokens manipulados o con otra clave", async () => {
    const token = await signSession({ sub: "u1", role: "EDITOR", email: "e@x.es" }, secret);
    expect(await verifySession(token, "y".repeat(40))).toBeNull();
    expect(await verifySession(token.slice(0, -2) + "aa", secret)).toBeNull();
    expect(await verifySession(undefined, secret)).toBeNull();
  });
  it("un editor no puede publicar; un admin sí", () => {
    expect(can("EDITOR", "product.publish")).toBe(false);
    expect(can("ADMIN", "product.publish")).toBe(true);
  });
});

describe("configuración", () => {
  const base = { DATABASE_URL: "postgresql://u:p@localhost:5432/db", SESSION_SECRET: secret };
  it("exige un secreto de sesión largo", () => {
    expect(parseEnv({ ...base, SESSION_SECRET: "corto" }).success).toBe(false);
  });
  it("bloquea claves live de Stripe sin activación explícita", () => {
    expect(parseEnv({ ...base, STRIPE_SECRET_KEY: "sk_live_abc" }).success).toBe(false);
    expect(parseEnv({ ...base, STRIPE_SECRET_KEY: "sk_test_abc" }).success).toBe(true);
  });
});

describe("rate limit", () => {
  it("corta al superar el límite y se reinicia con la ventana", () => {
    const k = "login:1.2.3.4";
    for (let i = 0; i < 5; i++) expect(rateLimit(k, 5, 1000, 0).ok).toBe(true);
    expect(rateLimit(k, 5, 1000, 10).ok).toBe(false);
    expect(rateLimit(k, 5, 1000, 1001).ok).toBe(true);
  });
});

// Requiere PostgreSQL con migraciones aplicadas (DATABASE_URL).
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { eq, like } from "drizzle-orm";
import { createDb } from "@/db";
import { products, reservations } from "@/db/schema";
import {
  NotAvailableError,
  convertReservation,
  releaseExpiredReservations,
  releaseReservation,
  reserveProduct,
} from "@/domains/commerce/reservations";

const { db, client } = createDb();
let productId: string;

async function freshProduct(overrides: Partial<typeof products.$inferInsert> = {}) {
  const [p] = await db
    .insert(products)
    .values({
      sku: `TEST-${Math.random().toString(36).slice(2)}`,
      slug: `test-${Math.random().toString(36).slice(2)}`,
      title: "Pieza de prueba",
      kind: "ARTWORK",
      status: "PUBLISHED",
      priceCents: 100000,
      stock: 1,
      ...overrides,
    })
    .returning();
  return p.id;
}

beforeEach(async () => {
  productId = await freshProduct();
});

afterAll(async () => {
  const testProducts = await db.select({ id: products.id }).from(products).where(like(products.sku, "TEST-%"));
  for (const p of testProducts) await db.delete(reservations).where(eq(reservations.productId, p.id));
  await db.delete(products).where(like(products.sku, "TEST-%"));
  await client.end();
});

const getProduct = async () => (await db.select().from(products).where(eq(products.id, productId)))[0];

describe("pieza única", () => {
  it("solo uno de 20 checkouts simultáneos consigue la reserva", async () => {
    const attempts = await Promise.allSettled(Array.from({ length: 20 }, () => reserveProduct(db, productId, 20)));
    const ok = attempts.filter((a) => a.status === "fulfilled");
    const failed = attempts.filter((a) => a.status === "rejected");
    expect(ok).toHaveLength(1);
    expect(failed).toHaveLength(19);
    for (const f of failed) expect((f as PromiseRejectedResult).reason).toBeInstanceOf(NotAvailableError);
    const p = await getProduct();
    expect(p.stock).toBe(0);
    expect(p.status).toBe("RESERVED");
  });

  it("tras vender no admite una segunda compra", async () => {
    const r = await reserveProduct(db, productId, 20);
    expect(await convertReservation(db, r.id)).toBe(true);
    expect((await getProduct()).status).toBe("SOLD");
    await expect(reserveProduct(db, productId, 20)).rejects.toBeInstanceOf(NotAvailableError);
  });

  it("convertir dos veces la misma reserva es idempotente", async () => {
    const r = await reserveProduct(db, productId, 20);
    expect(await convertReservation(db, r.id)).toBe(true);
    expect(await convertReservation(db, r.id)).toBe(false);
  });

  it("al abandonar el checkout la pieza vuelve a estar disponible", async () => {
    const r = await reserveProduct(db, productId, 20);
    expect(await releaseReservation(db, r.id, "RELEASED")).toBe(true);
    expect(await releaseReservation(db, r.id, "RELEASED")).toBe(false);
    const p = await getProduct();
    expect(p.stock).toBe(1);
    expect(p.status).toBe("PUBLISHED");
    await expect(reserveProduct(db, productId, 20)).resolves.toBeTruthy();
  });

  it("libera reservas caducadas y no toca las vigentes", async () => {
    const r = await reserveProduct(db, productId, 20);
    expect(await releaseExpiredReservations(db, new Date(Date.now() + 5 * 60_000))).toBe(0);
    expect(await releaseExpiredReservations(db, new Date(Date.now() + 21 * 60_000))).toBeGreaterThanOrEqual(1);
    const [after] = await db.select().from(reservations).where(eq(reservations.id, r.id));
    expect(after.status).toBe("EXPIRED");
    expect((await getProduct()).stock).toBe(1);
  });

  it("una pieza de demostración nunca se puede reservar", async () => {
    const demoId = await freshProduct({ isDemo: true });
    await expect(reserveProduct(db, demoId, 20)).rejects.toBeInstanceOf(NotAvailableError);
  });

  it("un borrador no se puede reservar", async () => {
    const draftId = await freshProduct({ status: "DRAFT" });
    await expect(reserveProduct(db, draftId, 20)).rejects.toBeInstanceOf(NotAvailableError);
  });
});

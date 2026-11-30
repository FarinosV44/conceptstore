import { and, eq, lt, sql } from "drizzle-orm";
import type { Db } from "@/db";
import { products, reservations } from "@/db/schema";

export class NotAvailableError extends Error {
  constructor() {
    super("La pieza ya no está disponible");
  }
}

/**
 * Reserva unidades de un producto de forma atómica.
 * El UPDATE condicional (stock >= cantidad, estado PUBLISHED, no demo) es una sola
 * sentencia: PostgreSQL bloquea la fila y un segundo checkout simultáneo de una
 * pieza única ve stock = 0 y falla. No hay ventana de carrera entre leer y escribir.
 */
export async function reserveProduct(db: Db, productId: string, ttlMinutes: number, quantity = 1) {
  return db.transaction(async (tx) => {
    const updated = await tx
      .update(products)
      .set({
        stock: sql`${products.stock} - ${quantity}`,
        status: sql`CASE WHEN ${products.stock} - ${quantity} = 0 THEN 'RESERVED'::product_status ELSE ${products.status} END`,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(products.id, productId),
          eq(products.status, "PUBLISHED"),
          eq(products.isDemo, false),
          sql`${products.stock} >= ${quantity}`,
        ),
      )
      .returning({ id: products.id });
    if (updated.length !== 1) throw new NotAvailableError();
    const [reservation] = await tx
      .insert(reservations)
      .values({ productId, quantity, expiresAt: new Date(Date.now() + ttlMinutes * 60_000) })
      .returning();
    return reservation;
  });
}

/** Devuelve el stock de una reserva activa. Idempotente. */
export async function releaseReservation(db: Db, reservationId: string, reason: "EXPIRED" | "RELEASED") {
  return db.transaction(async (tx) => {
    const [r] = await tx
      .update(reservations)
      .set({ status: reason })
      .where(and(eq(reservations.id, reservationId), eq(reservations.status, "ACTIVE")))
      .returning();
    if (!r) return false;
    await tx
      .update(products)
      .set({
        stock: sql`${products.stock} + ${r.quantity}`,
        status: sql`CASE WHEN ${products.status} = 'RESERVED' THEN 'PUBLISHED'::product_status ELSE ${products.status} END`,
        updatedAt: new Date(),
      })
      .where(eq(products.id, r.productId));
    return true;
  });
}

/** Convierte la reserva en venta. Llamar solo tras verificar el pago en servidor. Idempotente. */
export async function convertReservation(db: Db, reservationId: string) {
  return db.transaction(async (tx) => {
    const [r] = await tx
      .update(reservations)
      .set({ status: "CONVERTED" })
      .where(and(eq(reservations.id, reservationId), eq(reservations.status, "ACTIVE")))
      .returning();
    if (!r) return false;
    await tx
      .update(products)
      .set({ status: "SOLD", updatedAt: new Date() })
      .where(and(eq(products.id, r.productId), eq(products.stock, 0)));
    return true;
  });
}

export async function releaseExpiredReservations(db: Db, now = new Date()) {
  const expired = await db
    .select({ id: reservations.id })
    .from(reservations)
    .where(and(eq(reservations.status, "ACTIVE"), lt(reservations.expiresAt, now)));
  let released = 0;
  for (const r of expired) if (await releaseReservation(db, r.id, "EXPIRED")) released++;
  return released;
}

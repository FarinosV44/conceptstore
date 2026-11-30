import { and, asc, desc, eq, inArray, lte, ne, sql } from "drizzle-orm";
import { getDb } from "@/db";
import * as s from "@/db/schema";

const visible = inArray(s.products.status, ["PUBLISHED", "RESERVED", "SOLD"]);

export type CardProduct = Awaited<ReturnType<typeof listProducts>>[number];

/** Lista de piezas para rejillas. Una sola consulta con imagen principal y categoría principal. */
export async function listProducts(opts: {
  categorySlug?: string;
  axisSlug?: string;
  maxPriceCents?: number;
  kind?: (typeof s.productKindEnum.enumValues)[number];
  limit?: number;
} = {}) {
  const db = getDb();
  const conditions = [visible];
  if (opts.maxPriceCents) conditions.push(lte(s.products.priceCents, opts.maxPriceCents));
  if (opts.kind) conditions.push(eq(s.products.kind, opts.kind));
  if (opts.categorySlug)
    conditions.push(
      sql`${s.products.id} in (select pc.product_id from product_categories pc join categories c on c.id = pc.category_id where c.slug = ${opts.categorySlug})`,
    );
  if (opts.axisSlug)
    conditions.push(
      sql`${s.products.id} in (select pa.product_id from product_axes pa join axes a on a.id = pa.axis_id where a.slug = ${opts.axisSlug})`,
    );

  return db.query.products.findMany({
    where: and(...conditions),
    orderBy: [sql`case ${s.products.status} when 'SOLD' then 1 else 0 end`, desc(s.products.publishedAt)],
    limit: opts.limit ?? 48,
    columns: {
      id: true,
      slug: true,
      title: true,
      priceCents: true,
      status: true,
      isDemo: true,
      saleMode: true,
      kind: true,
      stock: true,
    },
    with: {
      images: {
        where: and(inArray(s.productImages.kind, ["DOCUMENTARY", "STAGED"]), eq(s.productImages.approved, true)),
        orderBy: asc(s.productImages.position),
        columns: { url: true, alt: true, kind: true, width: true, height: true },
      },
      categories: { where: eq(s.productCategories.isPrimary, true), with: { category: true } },
    },
  });
}

export async function getProductBySlug(slug: string) {
  return getDb().query.products.findFirst({
    where: and(eq(s.products.slug, slug), visible),
    with: {
      images: { orderBy: asc(s.productImages.position) },
      categories: { with: { category: true } },
      axes: { with: { axis: true } },
      claims: true,
      artwork: true,
      design: true,
    },
  });
}

/** Piezas relacionadas por ejes compartidos (navegación cruzada desde la ficha). */
export async function relatedByAxes(productId: string, axisIds: string[], limit = 4) {
  if (axisIds.length === 0) return [];
  const rows = await getDb()
    .selectDistinct({ id: s.productAxes.productId })
    .from(s.productAxes)
    .where(and(inArray(s.productAxes.axisId, axisIds), ne(s.productAxes.productId, productId)))
    .limit(limit * 2);
  if (rows.length === 0) return [];
  const all = await listProducts({ limit: 48 });
  const ids = new Set(rows.map((r) => r.id));
  return all.filter((p) => ids.has(p.id)).slice(0, limit);
}

export const listCategories = () => getDb().query.categories.findMany({ orderBy: asc(s.categories.position) });
export const listAxes = () => getDb().query.axes.findMany({ orderBy: asc(s.axes.position) });
export const getCategory = (slug: string) => getDb().query.categories.findFirst({ where: eq(s.categories.slug, slug) });
export const getAxis = (slug: string) => getDb().query.axes.findFirst({ where: eq(s.axes.slug, slug) });

export async function getHomeSections() {
  const rows = await getDb().query.homeSections.findMany({ orderBy: asc(s.homeSections.position) });
  return rows.filter((r) => r.enabled);
}

/** Estado de venta en lenguaje claro. */
export function availability(p: { status: string; isDemo: boolean; stock: number; saleMode: string }) {
  if (p.isDemo) return { label: "Pieza de demostración, no está a la venta", buyable: false, tone: "demo" as const };
  if (p.status === "SOLD") return { label: "Vendida", buyable: false, tone: "sold" as const };
  if (p.status === "RESERVED" || p.stock < 1) return { label: "Reservada", buyable: false, tone: "reserved" as const };
  if (p.saleMode === "ASSISTED") return { label: "Disponible, consulta con nosotros", buyable: true, tone: "ok" as const };
  return { label: "Disponible", buyable: true, tone: "ok" as const };
}

type Img = { url: string; alt: string; kind: string; width: number | null; height: number | null };

/** Imagen para tarjetas: montaje vertical si existe; si no, la primera foto real. */
export function cardImage(images: Img[]) {
  const portrait = (i: Img) => (i.height ?? 1) >= (i.width ?? 1);
  return images.find((i) => i.kind === "STAGED" && portrait(i)) ?? images.find((i) => i.kind === "DOCUMENTARY") ?? images[0];
}

/** Imagen de sala a pantalla completa: montaje apaisado. */
export function stageImage(images: Img[]) {
  return images.find((i) => i.kind === "STAGED" && (i.width ?? 0) > (i.height ?? 0));
}

import type { MetadataRoute } from "next";
import { and, eq, inArray } from "drizzle-orm";
import { site } from "@/config/site";
import { getDb } from "@/db";
import { axes, categories, products } from "@/db/schema";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const db = getDb();
  const [cats, axs, items] = await Promise.all([
    db.select({ slug: categories.slug }).from(categories),
    db.select({ slug: axes.slug }).from(axes),
    db
      .select({ slug: products.slug, updatedAt: products.updatedAt })
      .from(products)
      .where(and(inArray(products.status, ["PUBLISHED", "RESERVED"]), eq(products.isDemo, false))),
  ]);
  return [
    { url: `${site.url}/` },
    { url: `${site.url}/narrativas` },
    ...cats.map((c) => ({ url: `${site.url}/${c.slug}` })),
    ...axs.map((a) => ({ url: `${site.url}/narrativas/${a.slug}` })),
    ...items.map((p) => ({ url: `${site.url}/pieza/${p.slug}`, lastModified: p.updatedAt })),
  ];
}

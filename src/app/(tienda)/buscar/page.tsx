import type { Metadata } from "next";
import { and, ilike, inArray, or } from "drizzle-orm";
import { ProductCard } from "@/components/ProductCard";
import { getDb } from "@/db";
import { products } from "@/db/schema";
import { listProducts } from "@/domains/catalog/queries";

export const metadata: Metadata = { title: "Buscar", robots: { index: false } };
type Props = { searchParams: Promise<{ q?: string }> };

export default async function SearchPage({ searchParams }: Props) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 80);
  let results: Awaited<ReturnType<typeof listProducts>> = [];
  if (q.length >= 2) {
    const term = `%${q.replace(/[%_]/g, "")}%`;
    const ids = await getDb()
      .select({ id: products.id })
      .from(products)
      .where(
        and(
          inArray(products.status, ["PUBLISHED", "RESERVED", "SOLD"]),
          or(ilike(products.title, term), ilike(products.shortDescription, term)),
        ),
      )
      .limit(48);
    const set = new Set(ids.map((r) => r.id));
    results = (await listProducts({ limit: 200 })).filter((p) => set.has(p.id));
  }
  return (
    <div className="px-4 py-8 md:px-8">
      <h1 className="titular">Buscar</h1>
      <form role="search" className="mt-6 flex max-w-2xl border-b-2 border-tinta">
        <label htmlFor="q" className="sr-only">Qué buscas</label>
        <input id="q" name="q" defaultValue={q} className="flex-1 bg-transparent py-3 text-2xl outline-none" placeholder="Cerámica, lámpara, lienzo…" />
        <button className="px-4 text-lg text-cobalto">Buscar</button>
      </form>
      {q.length >= 2 && (
        <p className="mt-6 text-piedra" role="status">
          {results.length === 0 ? `No hay piezas que coincidan con «${q}». Prueba con un material o un tipo de objeto.` : `${results.length} piezas`}
        </p>
      )}
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
        {results.map((p) => (
          <ProductCard key={p.id} p={p} />
        ))}
      </div>
    </div>
  );
}

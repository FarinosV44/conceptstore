import type { Metadata } from "next";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { inquiries, products } from "@/db/schema";
import { logout, requireSession } from "@/domains/admin/auth";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = { title: "Panel", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const statusLabel: Record<string, string> = {
  DRAFT: "Borrador",
  REVIEW: "En revisión",
  PUBLISHED: "Publicada",
  RESERVED: "Reservada",
  SOLD: "Vendida",
  ARCHIVED: "Archivada",
};

export default async function AdminHome() {
  const session = await requireSession();
  const db = getDb();
  const rows = await db.select().from(products).orderBy(desc(products.updatedAt)).limit(100);
  const requests = await db.query.inquiries.findMany({
    orderBy: desc(inquiries.createdAt),
    limit: 50,
    with: { product: { columns: { title: true, slug: true, sku: true } } },
  });
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-tinta pb-4">
        <div>
          <p className="text-2xl font-bold tracking-[-0.06em]">OBJETA</p>
          <p className="text-sm text-piedra">
            {session.email}, {session.role === "ADMIN" ? "administración" : "edición"}
          </p>
        </div>
        <nav className="flex items-center gap-6">
          <Link href="/" className="underline">Ver tienda</Link>
          <form action={logout}>
            <button className="underline">Salir</button>
          </form>
        </nav>
      </header>

      <section aria-labelledby="h-solicitudes" className="mt-8">
        <h1 id="h-solicitudes" className="titular">Solicitudes</h1>
        {requests.length === 0 ? (
          <p className="mt-4 text-piedra">Todavía no ha llegado ninguna solicitud.</p>
        ) : (
          <ul className="mt-4 divide-y divide-tinta/15 border-y border-tinta">
            {requests.map((r) => (
              <li key={r.id} className="grid gap-1 py-4 md:grid-cols-[10rem_1fr_1fr]">
                <span className="text-sm text-piedra">
                  {r.createdAt.toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Madrid" })}
                  {r.status === "NEW" && <span className="ml-2 bg-ocre px-1 text-tinta">nueva</span>}
                </span>
                <span>
                  <Link href={`/pieza/${r.product.slug}`} className="hover:underline">{r.product.title}</Link>
                  <span className="block text-sm text-piedra">{r.product.sku}</span>
                </span>
                <span>
                  {r.name} · <a href={`mailto:${r.email}?subject=${encodeURIComponent(r.product.title)}`} className="underline">{r.email}</a>
                  {r.phone && <> · <a href={`tel:${r.phone}`} className="underline">{r.phone}</a></>}
                  {r.message && <span className="block text-sm">{r.message}</span>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-12 flex flex-wrap items-baseline justify-between gap-4">
        <h2 className="titular">Piezas</h2>
        {/* El asistente «Subir una pieza» se implementa en el issue #6 */}
        <span className="text-sm text-piedra">Alta de piezas: próximo PR (issue #6)</span>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left">
          <thead className="border-b border-tinta text-sm text-piedra">
            <tr>
              <th className="py-2 pr-4 font-normal">Pieza</th>
              <th className="py-2 pr-4 font-normal">Referencia</th>
              <th className="py-2 pr-4 font-normal">Estado</th>
              <th className="py-2 pr-4 text-right font-normal">Precio</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-b border-tinta/15">
                <td className="py-3 pr-4">
                  <Link href={`/pieza/${p.slug}`} className="hover:underline">{p.title}</Link>
                  {p.isDemo && <span className="ml-2 text-xs text-piedra">demo</span>}
                </td>
                <td className="py-3 pr-4 text-sm">{p.sku}</td>
                <td className="py-3 pr-4 text-sm">{statusLabel[p.status]}</td>
                <td className="py-3 pr-4 text-right tabular-nums">{formatPrice(p.priceCents)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { products } from "@/db/schema";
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
  const rows = await getDb().select().from(products).orderBy(desc(products.updatedAt)).limit(100);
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

      <div className="mt-8 flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="titular">Piezas</h1>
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

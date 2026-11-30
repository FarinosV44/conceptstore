import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AxisShape } from "@/components/AxisShape";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProductCard } from "@/components/ProductCard";
import { getAxis, listAxes, listProducts } from "@/domains/catalog/queries";

export const revalidate = 60;
type Props = { params: Promise<{ eje: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getAxis((await params).eje);
  if (!a) return {};
  return { title: `${a.name}, narrativa`, description: a.intro.slice(0, 155), alternates: { canonical: `/narrativas/${a.slug}` } };
}

export default async function AxisPage({ params }: Props) {
  const slug = (await params).eje;
  const axis = await getAxis(slug);
  if (!axis) notFound();
  const [items, all] = await Promise.all([listProducts({ axisSlug: slug }), listAxes()]);
  return (
    <div>
      <section className="bg-cobalto px-4 py-10 text-marfil md:px-8 md:py-16">
        <div className="[&_a]:text-marfil/80 [&_span]:text-marfil">
          <Breadcrumbs items={[{ name: "Narrativas", href: "/narrativas" }, { name: axis.name, href: `/narrativas/${axis.slug}` }]} />
        </div>
        <div className="mt-8 grid items-end gap-8 md:grid-cols-[auto_1fr]">
          <AxisShape shape={axis.shape} className="h-28 w-28 md:h-44 md:w-44" />
          <div>
            <h1 className="manifiesto">{axis.name}</h1>
            <p className="prosa mt-6 text-marfil/90">{axis.intro}</p>
            {axis.curatorNote && <p className="prosa mt-4 italic text-marfil/80">{axis.curatorNote}</p>}
          </div>
        </div>
      </section>
      <section className="px-4 py-12 md:px-8" aria-label={`Piezas en ${axis.name}`}>
        {items.length === 0 ? (
          <p className="prosa">Todavía no hay piezas en esta narrativa.</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {items.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        )}
      </section>
      <nav aria-label="Otras narrativas" className="border-t border-tinta px-4 py-8 md:px-8">
        <ul className="flex flex-wrap gap-x-8 gap-y-2">
          {all.filter((a) => a.slug !== slug).map((a) => (
            <li key={a.id}>
              <Link href={`/narrativas/${a.slug}`} className="text-xl hover:text-cobalto">{a.name}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

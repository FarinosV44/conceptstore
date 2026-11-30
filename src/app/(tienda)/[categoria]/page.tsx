import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProductCard } from "@/components/ProductCard";
import { getCategory, listProducts } from "@/domains/catalog/queries";

export const revalidate = 60;

type Props = { params: Promise<{ categoria: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getCategory((await params).categoria);
  if (!c) return {};
  return {
    title: c.name,
    description: c.description ?? undefined,
    alternates: { canonical: `/${c.slug}` }, // los filtros no generan URLs canónicas nuevas
  };
}

export default async function CategoryPage({ params }: Props) {
  const slug = (await params).categoria;
  const category = await getCategory(slug);
  if (!category) notFound();
  const items = await listProducts({ categorySlug: slug });
  return (
    <div className="px-4 py-8 md:px-8">
      <Breadcrumbs items={[{ name: category.name, href: `/${category.slug}` }]} />
      <header className="mt-6 mb-10 grid gap-4 md:grid-cols-2">
        <h1 className="manifiesto !text-[clamp(2.75rem,8vw,7rem)]">{category.name}</h1>
        {category.description && <p className="prosa self-end">{category.description}</p>}
      </header>
      {items.length === 0 ? (
        <p className="prosa">Ahora mismo no hay piezas en esta categoría. Entran novedades cada semana.</p>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
          {items.map((p, i) => (
            <ProductCard key={p.id} p={p} priority={i < 2} />
          ))}
        </div>
      )}
    </div>
  );
}

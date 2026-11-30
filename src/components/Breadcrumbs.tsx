import Link from "next/link";
import { site } from "@/config/site";

export type Crumb = { name: string; href: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all = [{ name: "Inicio", href: "/" }, ...items];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${site.url}${c.href}` })),
  };
  return (
    <nav aria-label="Ruta de navegación" className="text-sm text-piedra">
      <ol className="flex flex-wrap gap-x-2">
        {all.map((c, i) => (
          <li key={c.href} className="flex gap-x-2">
            {i < all.length - 1 ? (
              <>
                <Link href={c.href} className="hover:text-tinta">
                  {c.name}
                </Link>
                <span aria-hidden="true">/</span>
              </>
            ) : (
              <span aria-current="page" className="text-tinta">
                {c.name}
              </span>
            )}
          </li>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </nav>
  );
}

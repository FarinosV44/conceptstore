import Image from "next/image";
import Link from "next/link";
import { availability, cardImage, type CardProduct } from "@/domains/catalog/queries";
import { formatPrice } from "@/lib/format";

export function ProductCard({ p, priority = false, sizes = "(min-width: 1024px) 25vw, 50vw" }: { p: CardProduct; priority?: boolean; sizes?: string }) {
  const img = cardImage(p.images);
  const a = availability(p);
  const category = p.categories[0]?.category.name;
  return (
    <article className="group">
      <Link href={`/pieza/${p.slug}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-papel">
          {img && (
            <Image
              src={img.url}
              unoptimized={img.url.endsWith(".svg")}
              alt={img.alt}
              fill
              sizes={sizes}
              priority={priority}
              className={`object-cover ${a.tone === "sold" ? "opacity-60 grayscale" : ""}`}
            />
          )}
          {a.tone !== "ok" && (
            <span
              className={`absolute left-0 top-0 px-2 py-1 text-xs ${
                a.tone === "demo" ? "bg-marfil text-tinta" : a.tone === "reserved" ? "bg-ocre text-tinta" : "bg-tinta text-marfil"
              }`}
            >
              {a.tone === "demo" ? "Demo" : a.label}
            </span>
          )}
        </div>
        <div className="mt-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
          <h3 className="text-[0.95rem] leading-snug group-hover:underline group-hover:decoration-cobalto group-hover:decoration-2 group-hover:underline-offset-4">
            {p.title}
          </h3>
          <p className="shrink-0 tabular-nums sm:text-right">{formatPrice(p.priceCents)}</p>
        </div>
        {category && <p className="text-sm text-piedra">{category}</p>}
      </Link>
    </article>
  );
}

import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";

type Img = { url: string; alt: string };

/**
 * Una pieza a pantalla completa en su sala. En escritorio el texto va sobre el muro;
 * en móvil la imagen vertical va primero y el texto debajo, sin tapar la pieza.
 */
export function Sala({
  wide,
  tall,
  href,
  title,
  priceCents,
  cta,
  headline,
  tone = "light",
  align = "left",
  priority = false,
}: {
  wide: Img;
  tall?: Img;
  href: string;
  title: string;
  priceCents: number;
  cta: string;
  headline?: React.ReactNode;
  tone?: "light" | "dark";
  align?: "left" | "right";
  priority?: boolean;
}) {
  const ink = tone === "light" ? "text-tinta" : "text-marfil";
  const side = align === "left" ? "md:left-8 lg:left-12" : "md:right-8 lg:right-12 md:text-right";
  return (
    <section className="relative">
      {headline && <div className="px-4 pt-8 pb-6 md:hidden">{headline}</div>}
      <Link href={href} className="group relative block overflow-hidden bg-papel" aria-label={`${title}, ${formatPrice(priceCents)}`}>
        <div className="relative hidden h-[min(92svh,62.5vw)] md:block">
          <Image src={wide.url} alt={wide.alt} fill priority={priority} sizes="100vw" className="object-cover object-[50%_30%] transition-transform duration-[1600ms] ease-out group-hover:scale-[1.015]" />
        </div>
        <div className="relative aspect-[4/5] md:hidden">
          <Image src={(tall ?? wide).url} alt={(tall ?? wide).alt} fill priority={priority} sizes="100vw" className="object-cover" />
        </div>
        <span className="absolute right-3 bottom-3 bg-marfil/80 px-2 py-1 text-[0.7rem] text-tinta">
          Montaje con la fotografía real de la pieza
        </span>
      </Link>

      {headline && (
        <div className={`pointer-events-none absolute top-[9%] hidden max-w-[46%] md:block ${side} ${ink}`}>{headline}</div>
      )}

      <div
        className={`flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 px-4 py-5 md:absolute md:bottom-10 md:max-w-[40%] md:flex-col md:items-start md:gap-1 md:p-0 ${side} ${
          tone === "light" ? "md:text-tinta" : "md:text-marfil"
        } ${align === "right" ? "md:items-end" : ""}`}
      >
        <h2 className="text-2xl leading-tight tracking-[-0.02em] md:text-3xl">{title}</h2>
        <p className="text-lg tabular-nums md:text-xl">{formatPrice(priceCents)}</p>
        <Link
          href={href}
          className={`mt-1 inline-block border-b-2 pb-0.5 text-base md:mt-3 ${
            tone === "light" ? "border-tinta md:hover:text-cobalto md:hover:border-cobalto" : "border-tinta md:border-marfil"
          }`}
        >
          {cta}
        </Link>
      </div>
    </section>
  );
}

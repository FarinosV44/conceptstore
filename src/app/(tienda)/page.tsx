import Link from "next/link";
import { AxisShape } from "@/components/AxisShape";
import { NewsletterForm } from "@/components/NewsletterForm";
import { ProductCard } from "@/components/ProductCard";
import { site } from "@/config/site";
import { Sala } from "@/components/Sala";
import { cardImage, getHomeSections, listAxes, listCategories, listProducts, stageImage } from "@/domains/catalog/queries";
import { formatPrice } from "@/lib/format";

export const revalidate = 60;

export default async function Home() {
  const [sections, newest, smallFinds, artworks, dialogues, categories, axes] = await Promise.all([
    getHomeSections(),
    listProducts({ limit: 8 }),
    listProducts({ maxPriceCents: site.smallFindsMaxCents, limit: 8 }),
    listProducts({ kind: "ARTWORK", limit: 3 }),
    listProducts({ axisSlug: "dialogos", limit: 2 }),
    listCategories(),
    listAxes(),
  ]);

  const hero = sections.find((s) => s.key === "hero");
  const heroTitle = hero?.title ?? "Los objetos también cuentan quiénes somos";
  // Salas: piezas reales con montaje apaisado, la más cara primero
  const salas = newest
    .filter((p) => !p.isDemo && p.status !== "SOLD" && stageImage(p.images))
    .sort((a, b) => b.priceCents - a.priceCents)
    .filter((p, i, all) => all.findIndex((q) => stageImage(q.images)!.url === stageImage(p.images)!.url) === i)
    .slice(0, 2);
  const manifesto = <h1 className="manifiesto !text-[clamp(2.6rem,6.2vw,7.2rem)]">{heroTitle}</h1>;

  const blocks: Record<string, React.ReactNode> = {
    hero: (
      <div key="hero">
        {salas[0] ? (
          <Sala
            wide={stageImage(salas[0].images)!}
            tall={cardImage(salas[0].images)}
            href={`/pieza/${salas[0].slug}`}
            title={salas[0].title}
            priceCents={salas[0].priceCents}
            cta={salas[0].saleMode === "ASSISTED" ? "Ver la obra y consultar" : "Ver la pieza"}
            headline={manifesto}
            priority
          />
        ) : (
          <div className="px-4 pt-10 pb-6 md:px-8">{manifesto}</div>
        )}
        <div className="grid gap-px border-y border-tinta bg-tinta md:grid-cols-2">
          <Link href="/arte" className="flex flex-col gap-2 bg-marfil p-6 hover:bg-cobalto hover:text-marfil sm:flex-row sm:items-end sm:justify-between md:p-8">
            <span className="titular">Arte</span>
            <span className="text-sm">Obras únicas, pintura, escultura, papel</span>
          </Link>
          <Link href="/objetos-de-diseno" className="flex flex-col gap-2 bg-marfil p-6 hover:bg-tinta hover:text-marfil sm:flex-row sm:items-end sm:justify-between md:p-8">
            <span className="titular">Objetos</span>
            <span className="text-sm">Diseño, cerámica, luz, mobiliario</span>
          </Link>
        </div>
        {salas[1] && (
          <div className="mt-16 md:mt-24">
            <Sala
              wide={stageImage(salas[1].images)!}
              tall={cardImage(salas[1].images)}
              href={`/pieza/${salas[1].slug}`}
              title={salas[1].title}
              priceCents={salas[1].priceCents}
              cta="Ver la pieza"
              tone="dark"
            />
          </div>
        )}
      </div>
    ),
    nuevas: newest.length > 0 && (
      <section key="nuevas" aria-labelledby="h-nuevas" className="px-4 py-12 md:px-8">
        <div className="mb-6 flex items-baseline justify-between">
          <h2 id="h-nuevas" className="titular">Recién llegadas</h2>
          <Link href="/arte" className="text-sm underline underline-offset-4">Ver todo el catálogo</Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
          {newest.slice(0, 8).map((p, i) => (
            <ProductCard key={p.id} p={p} priority={i < 2} />
          ))}
        </div>
      </section>
    ),
    categorias: (
      <section key="categorias" aria-labelledby="h-categorias" className="border-y border-tinta px-4 py-12 md:px-8">
        <h2 id="h-categorias" className="sr-only">Comprar por categoría</h2>
        <ul className="flex flex-wrap gap-x-8 gap-y-3">
          {categories.map((c) => (
            <li key={c.id}>
              <Link href={`/${c.slug}`} className="titular hover:text-cobalto">
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    ),
    ejes: (
      <section key="ejes" aria-labelledby="h-ejes" className="bg-cobalto px-4 py-14 text-marfil md:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 id="h-ejes" className="titular">Explorar por narrativas</h2>
            <p className="prosa mt-4 text-marfil/85">
              Seis maneras de mirar el catálogo. Cada pieza conserva su categoría y, cuando tiene sentido, entra en una o varias de estas lecturas.
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-px bg-marfil/30 sm:grid-cols-3">
            {axes.map((a) => (
              <li key={a.id} className="bg-cobalto">
                <Link href={`/narrativas/${a.slug}`} className="eje flex aspect-square flex-col justify-between p-4 md:p-6">
                  <AxisShape shape={a.shape} className="eje-forma h-14 w-14 md:h-20 md:w-20" />
                  <span className="text-xl md:text-2xl">{a.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    ),
    hallazgos: smallFinds.length > 0 && (
      <section key="hallazgos" aria-labelledby="h-hallazgos" className="py-12">
        <div className="mb-6 flex items-baseline justify-between px-4 md:px-8">
          <h2 id="h-hallazgos" className="titular">Pequeños hallazgos</h2>
          <p className="text-sm text-piedra">Por menos de {formatPrice(site.smallFindsMaxCents)}</p>
        </div>
        <ul className="flex snap-x gap-4 overflow-x-auto px-4 pb-4 md:px-8">
          {smallFinds.map((p) => (
            <li key={p.id} className="w-[62vw] shrink-0 snap-start sm:w-[36vw] lg:w-[19vw]">
              <ProductCard p={p} sizes="(min-width: 1024px) 19vw, 62vw" />
            </li>
          ))}
        </ul>
      </section>
    ),
    obras: artworks.length > 0 && (
      <section key="obras" aria-labelledby="h-obras" className="px-4 py-12 md:px-8">
        <h2 id="h-obras" className="titular mb-6">Obras únicas</h2>
        <div className="grid gap-8 md:grid-cols-[3fr_2fr]">
          <ProductCard p={artworks[0]} sizes="(min-width: 768px) 60vw, 100vw" />
          <div className="grid content-start gap-8">
            {artworks.slice(1).map((p) => (
              <ProductCard key={p.id} p={p} sizes="(min-width: 768px) 40vw, 100vw" />
            ))}
            <p className="prosa">
              Las obras de valor se venden con acompañamiento: te enseñamos más fotos, te contamos lo que sabemos de cada una y lo que no.
            </p>
          </div>
        </div>
      </section>
    ),
    dialogos: dialogues.length === 2 && (
      <section key="dialogos" aria-labelledby="h-dialogos" className="border-t border-tinta px-4 py-12 md:px-8">
        <div className="mb-6 flex items-baseline justify-between">
          <h2 id="h-dialogos" className="titular">En diálogo</h2>
          <Link href="/narrativas/dialogos" className="text-sm underline underline-offset-4">Más diálogos</Link>
        </div>
        <div className="grid grid-cols-2 items-end gap-4 md:gap-16">
          <ProductCard p={dialogues[0]} sizes="50vw" />
          <div className="md:pb-24">
            <ProductCard p={dialogues[1]} sizes="50vw" />
          </div>
        </div>
      </section>
    ),
    newsletter: (
      <section key="newsletter" aria-labelledby="h-newsletter" className="px-4 py-16 md:px-8">
        <div className="grid gap-8 md:grid-cols-2">
          <h2 id="h-newsletter" className="titular">Las piezas únicas se van rápido. Te avisamos cuando lleguen.</h2>
          <NewsletterForm />
        </div>
      </section>
    ),
    social: site.instagram ? (
      <section key="social" className="px-4 pb-8 md:px-8">
        <a href={site.instagram} className="titular hover:text-cobalto" rel="noopener">
          Síguenos en Instagram
        </a>
      </section>
    ) : null,
  };

  return <>{sections.map((s) => blocks[s.key] ?? null)}</>;
}

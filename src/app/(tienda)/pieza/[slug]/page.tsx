import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AxisShape } from "@/components/AxisShape";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { InquiryForm } from "@/components/InquiryForm";
import { ProductCard } from "@/components/ProductCard";
import { certaintyLabel, displayClaim } from "@/domains/catalog/claims";
import { availability, getProductBySlug, relatedByAxes, stageImage } from "@/domains/catalog/queries";
import { formatDating, formatDimensions, formatPrice } from "@/lib/format";

export const revalidate = 60;
type Props = { params: Promise<{ slug: string }> };

const shippingLabel: Record<string, string> = {
  STANDARD: "Envío en paquete estándar",
  FRAGILE: "Envío como frágil, con embalaje reforzado",
  BULKY: "Envío voluminoso, se presupuesta según destino",
  HIGH_VALUE_ART: "Envío de obra de valor, se presupuesta antes de pagar",
  ARRANGED: "Recogida o entrega acordada",
};

const conditionLabel: Record<string, string> = {
  NEW: "Nuevo",
  EXCELLENT: "Excelente",
  GOOD: "Bueno, con señales de uso",
  FAIR: "Aceptable, con desgaste visible",
  RESTORED: "Restaurado",
  UNKNOWN: "Te lo detallamos al consultar",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  if (!p) return {};
  const img = stageImage(p.images) ?? p.images.find((i) => i.kind === "DOCUMENTARY");
  return {
    title: p.seoTitle ?? p.title,
    description: p.seoDescription ?? p.shortDescription ?? undefined,
    // Una sola URL por pieza, aunque esté en varias categorías y ejes.
    alternates: { canonical: `/pieza/${p.slug}` },
    openGraph: img ? { images: [{ url: img.url, alt: img.alt }] } : undefined,
    robots: p.isDemo ? { index: false } : undefined,
  };
}

export default async function ProductPage({ params }: Props) {
  const p = await getProductBySlug((await params).slug);
  if (!p) notFound();

  const primary = p.categories.find((c) => c.isPrimary)?.category ?? p.categories[0]?.category;
  const wide = stageImage(p.images);
  // Galería: montajes verticales y fotos reales, en el orden del catálogo
  const gallery = p.images.filter((i) => (i.kind === "DOCUMENTARY" || i.kind === "STAGED") && i.approved && i.url !== wide?.url);
  const scenes = p.images.filter((i) => i.kind === "AI_SCENE" && i.approved);
  const a = availability(p);
  const related = await relatedByAxes(p.id, p.axes.map((x) => x.axisId));

  const author = displayClaim("author", p.claims);
  // Un dato verificado (p. ej. fecha inscrita en la obra) manda sobre el rango estimado.
  const datingClaim = displayClaim("dating", p.claims);
  const dating =
    datingClaim.certainty === "VERIFIED" || (p.dateFrom == null && p.dateTo == null)
      ? datingClaim
      : { text: formatDating(p.dateFrom, p.dateTo), certainty: "HYPOTHESIS" as const };
  const provenance = displayClaim("provenance", p.claims);
  const showHistoric = p.kind !== "OBJECT" || p.claims.length > 0;

  const facts: [string, React.ReactNode][] = [
    ...(p.artwork?.technique ? [["Técnica", p.artwork.technique] as [string, string]] : []),
    ...(p.artwork?.signature ? [["Firma", p.artwork.signature] as [string, string]] : []),
    ...(p.design?.designer ? [["Diseño", p.design.designer] as [string, string]] : []),
    ...(p.design?.manufacturer ? [["Fabricante", p.design.manufacturer] as [string, string]] : []),
    ["Medidas", formatDimensions(p.widthCm, p.heightCm, p.depthCm) + (p.widthCm ? " (ancho × alto × fondo)" : "")],
    ["Materiales", p.materials.length ? p.materials.join(", ") : "Pendiente de confirmar"],
    ["Estado", conditionLabel[p.condition] + (p.conditionNotes ? `. ${p.conditionNotes}` : "")],
    ["Envío", shippingLabel[p.shippingClass]],
    ["Referencia", p.sku],
  ];

  return (
    <>
    {wide && (
      <section className="relative hidden h-[min(88svh,62.5vw)] bg-papel md:block" aria-label="La pieza en sala">
        <Image src={wide.url} alt={wide.alt} fill priority sizes="100vw" className="object-cover object-[50%_30%]" />
        <span className="absolute right-3 bottom-3 bg-marfil/80 px-2 py-1 text-[0.7rem]">Montaje con la fotografía real de la pieza</span>
      </section>
    )}
    <div className="px-4 py-8 md:px-8">
      <Breadcrumbs items={[...(primary ? [{ name: primary.name, href: `/${primary.slug}` }] : []), { name: p.title, href: `/pieza/${p.slug}` }]} />

      <div className="mt-6 grid gap-10 lg:grid-cols-[3fr_2fr]">
        <section aria-label="Fotografías">
          <ul className="grid gap-6">
            {gallery.map((img, i) => (
              <li key={img.id}>
                <div className="relative bg-papel" style={{ aspectRatio: `${img.width ?? 4} / ${img.height ?? 5}` }}>
                  <Image src={img.url} unoptimized={img.url.endsWith(".svg")} alt={img.alt} fill priority={i === 0 && !wide} sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover" />
                </div>
                <p className="mt-2 text-xs text-piedra">
                  {img.kind === "STAGED" ? "Montaje con la fotografía real de la pieza" : "Fotografía real"}
                </p>
              </li>
            ))}
          </ul>
          {scenes.length > 0 && (
            <div className="mt-10">
              <h2 className="text-lg font-medium">Ambientaciones</h2>
              <p className="text-sm text-piedra">Imágenes generadas con IA para sugerir la pieza en un espacio. No sirven para valorar su estado.</p>
              <ul className="mt-4 grid grid-cols-2 gap-4">
                {scenes.map((img) => (
                  <li key={img.id} className="relative aspect-[4/5] bg-papel">
                    <Image src={img.url} unoptimized={img.url.endsWith(".svg")} alt={img.alt} fill sizes="30vw" className="object-cover" />
                    <span className="absolute bottom-0 left-0 bg-tinta px-2 py-1 text-xs text-marfil">Ambientación generada con IA</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section aria-labelledby="titulo-pieza" className="lg:sticky lg:top-6 lg:self-start">
          {p.isDemo && (
            <p className="mb-4 border border-tinta px-3 py-2 text-sm">
              Pieza de demostración ficticia para probar la tienda. No existe y no está a la venta.
            </p>
          )}
          <h1 id="titulo-pieza" className="titular">{p.title}</h1>
          {p.shortDescription && <p className="mt-3 text-lg">{p.shortDescription}</p>}
          <p className="mt-6 text-3xl tabular-nums">{formatPrice(p.priceCents)}</p>
          <p className="text-sm text-piedra">IVA incluido. Gastos de envío aparte.</p>
          <p className={`mt-4 text-sm ${a.tone === "reserved" ? "text-ocre" : ""}`}>{a.label}</p>

          <div className="mt-6 grid gap-3">
            {a.buyable && (
              // Sin pago online todavía (issue #9): la compra se cierra por solicitud
              <a href="#solicitud" className="block w-full bg-tinta py-4 text-center text-lg text-marfil hover:bg-cobalto">
                {p.saleMode === "ASSISTED" ? "Consultar esta obra" : "Quiero esta pieza"}
              </a>
            )}
            {!a.buyable && (
              <button disabled className="w-full cursor-not-allowed border border-piedra py-4 text-lg text-piedra">
                {a.tone === "demo" ? "No disponible (demostración)" : a.label}
              </button>
            )}
          </div>

          <dl className="mt-10 divide-y divide-tinta/20 border-y border-tinta">
            {facts.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[8rem_1fr] gap-4 py-3">
                <dt className="text-piedra">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          {showHistoric && (
            <div className="mt-8">
              <h2 className="text-lg font-medium">Lo que sabemos</h2>
              <dl className="mt-3 divide-y divide-tinta/20 border-y border-tinta">
                {[
                  ["Autoría", author],
                  ["Datación", dating],
                  ["Procedencia", provenance],
                ].map(([k, c]) => {
                  const claim = c as ReturnType<typeof displayClaim>;
                  return (
                    <div key={k as string} className="grid grid-cols-[8rem_1fr] gap-4 py-3">
                      <dt className="text-piedra">{k as string}</dt>
                      <dd>
                        {claim.text}
                        {"hypothesis" in claim && claim.hypothesis && (
                          <span className="block text-sm text-piedra">Hipótesis: {claim.hypothesis}</span>
                        )}
                        {claim.certainty !== "HYPOTHESIS" && (
                          <span className="block text-xs text-piedra">{certaintyLabel[claim.certainty]}</span>
                        )}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          )}

          {p.curatorialText && (
            <details className="mt-8 group" open>
              <summary className="cursor-pointer text-lg font-medium">Lectura curatorial</summary>
              <p className="mt-1 text-xs text-piedra">Interpretación, no dato técnico.</p>
              <p className="prosa mt-3">{p.curatorialText}</p>
            </details>
          )}

          {p.axes.length > 0 && (
            <div className="mt-8">
              <h2 className="text-lg font-medium">Esta pieza en las narrativas</h2>
              <ul className="mt-3 grid gap-3">
                {p.axes.map(({ axis, rationale }) => (
                  <li key={axis.id}>
                    <Link href={`/narrativas/${axis.slug}`} className="eje flex items-start gap-3 hover:text-cobalto">
                      <AxisShape shape={axis.shape} className="eje-forma mt-1 h-6 w-6 shrink-0 text-cobalto" />
                      <span>
                        <span className="block">{axis.name}</span>
                        <span className="block text-sm text-piedra">{rationale}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {p.categories.length > 1 && (
            <p className="mt-6 text-sm text-piedra">
              También en{" "}
              {p.categories
                .filter((c) => c.category.id !== primary?.id)
                .map((c, i) => (
                  <span key={c.categoryId}>
                    {i > 0 && ", "}
                    <Link href={`/${c.category.slug}`} className="underline">{c.category.name}</Link>
                  </span>
                ))}
            </p>
          )}

          {a.buyable && (
            <div id="solicitud" className="mt-10 scroll-mt-6 border-t border-tinta pt-6">
              <h2 className="text-lg font-medium">{p.saleMode === "ASSISTED" ? "Consultar esta obra" : "Quiero esta pieza"}</h2>
              <p className="mt-2 mb-5 text-sm">
                {p.saleMode === "ASSISTED"
                  ? "Te contamos lo que sabemos de la obra, te mandamos más fotos y te damos presupuesto de envío y seguro antes de cualquier pago."
                  : "Déjanos tus datos y te escribimos para confirmar disponibilidad, envío y forma de pago. Mientras tanto no la vendemos a nadie más."}
              </p>
              <InquiryForm productId={p.id} assisted={p.saleMode === "ASSISTED"} />
            </div>
          )}
        </section>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="h-relacionadas" className="mt-20">
          <h2 id="h-relacionadas" className="titular mb-6">Conversa con</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {related.map((r) => (
              <ProductCard key={r.id} p={r} />
            ))}
          </div>
        </section>
      )}
    </div>
    </>
  );
}

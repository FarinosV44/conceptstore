/**
 * Catálogo real (npm run db:catalogo). Idempotente: crea o actualiza cada pieza por su SKU
 * sin tocar el estado de venta (una pieza vendida o reservada no vuelve a publicarse).
 *
 * Regla: aquí solo va lo que el propietario ha declarado o lo que se ve en las fotos.
 * Lo que falta (medidas, estado, procedencia) se deja vacío y la ficha lo dice.
 */
import { and, eq, inArray, isNull } from "drizzle-orm";
import { createDb } from "./index";
import * as s from "./schema";

type Piece = {
  product: Omit<typeof s.products.$inferInsert, "status" | "isDemo" | "stock">;
  images: { url: string; alt: string; width: number; height: number; kind: "DOCUMENTARY" | "STAGED" }[];
  primaryCategory: string;
  otherCategories?: string[];
  axes: { slug: string; rationale: string }[];
  artwork?: Omit<typeof s.artworkDetails.$inferInsert, "productId">;
  design?: Omit<typeof s.designDetails.$inferInsert, "productId">;
  claims?: Omit<typeof s.claims.$inferInsert, "productId">[];
};

export const piezas: Piece[] = [
  {
    product: {
      sku: "OBJ-0001",
      slug: "juan-genoves-arpegio",
      title: "Arpegio, de Juan Genovés",
      shortDescription: "Obra gráfica intervenida a mano por el artista. Ejemplar 10/10, firmado y fechado en 2019.",
      curatorialText:
        "Genovés pintó multitudes durante más de sesenta años. En los setenta eran grupos que corrían o se dispersaban, y sus cuadros se leían como crónica política. En la última etapa la gente aparece sobre campos de color, sin calle ni fecha. Aquí las figuras se reparten por cuatro anillos alrededor de un centro amarillo: unas siguen el círculo, otras lo cruzan y alguna se queda fuera. Un arpegio es un acorde tocado nota a nota, y algo de eso hay en cómo se ordenan. Las figuras llevan relieve y color aplicados a mano, de modo que cada ejemplar de la edición es distinto.",
      kind: "ARTWORK",
      saleMode: "ASSISTED",
      priceCents: 2_000_000,
      isUnique: true,
      materials: ["papel", "intervención a mano"],
      shippingClass: "HIGH_VALUE_ART",
      dateFrom: 2019,
      dateTo: 2019,
      seoTitle: "Juan Genovés, Arpegio (2019). Obra gráfica intervenida 10/10",
      seoDescription:
        "Arpegio, de Juan Genovés: obra gráfica intervenida a mano, ejemplar 10/10, firmada y fechada en 2019. Venta con asesoramiento.",
    },
    images: [
      {
        url: "/piezas/genoves-sala.jpg",
        alt: "Montaje: Arpegio de Juan Genovés colgado en una sala de muros claros y suelo de hormigón pulido",
        width: 2400,
        height: 1500,
        kind: "STAGED",
      },
      {
        url: "/piezas/genoves-sala-vertical.jpg",
        alt: "Montaje: Arpegio de Juan Genovés en una pared blanca de galería junto a un vano con luz natural",
        width: 1600,
        height: 2000,
        kind: "STAGED",
      },
      {
        url: "/piezas/genoves-obra.jpg",
        alt: "Arpegio de Juan Genovés de frente: multitud de figuras vistas desde arriba sobre anillos verde, naranja, morado y azul alrededor de un centro amarillo",
        width: 1740,
        height: 2080,
        kind: "DOCUMENTARY",
      },
      {
        url: "/piezas/genoves-arpegio.jpg",
        alt: "Arpegio de Juan Genovés en su marco blanco, fotografiado en la pared",
        width: 1932,
        height: 2576,
        kind: "DOCUMENTARY",
      },
    ],
    primaryCategory: "arte",
    axes: [
      {
        slug: "cuerpo",
        rationale: "Genovés trabajó durante décadas con la multitud vista desde arriba. Aquí cada figura es un cuerpo pequeño con su sombra.",
      },
    ],
    artwork: {
      artistName: "Juan Genovés",
      technique: "Obra gráfica intervenida a mano por el artista. Edición de 10.",
      signature: "Firmada «Genovés» y fechada «19» abajo a la derecha. Numerada 10/10 abajo a la izquierda.",
      hasCertificate: false,
    },
    claims: [
      {
        field: "author",
        value: "Juan Genovés (Valencia, 1930 - Madrid, 2020)",
        certainty: "VERIFIED",
        evidence: "Firma autógrafa en la obra.",
      },
      {
        field: "dating",
        value: "2019",
        certainty: "VERIFIED",
        evidence: "Fecha «19» junto a la firma.",
      },
    ],
  },
  {
    product: {
      sku: "OBJ-0002",
      slug: "lampara-cestita-miguel-mila",
      title: "Lámpara Cestita, de Miguel Milá",
      shortDescription: "Lámpara de sobremesa con estructura de madera curvada, asa y globo opal. Diseño de 1962.",
      curatorialText:
        "Miguel Milá diseñó la Cestita en 1962. El primer modelo llevaba ratán y un globo de plástico; la versión actual de Santa & Cole usa madera de cerezo curvada. Lleva asa porque está pensada para cambiarla de sitio: de la mesa al suelo, del salón al dormitorio. La luz sale tamizada por el globo y no deslumbra.",
      kind: "OBJECT",
      saleMode: "BUY_NOW",
      priceCents: 30_000,
      isUnique: true,
      materials: ["madera curvada", "globo opal"],
      shippingClass: "FRAGILE",
      seoTitle: "Lámpara Cestita de Miguel Milá (Santa & Cole)",
      seoDescription: "Lámpara de sobremesa Cestita, diseño de Miguel Milá de 1962, con estructura de madera curvada y globo opal.",
    },
    images: [
      {
        url: "/piezas/cestita-phaidon-peana.jpg",
        alt: "Montaje: lámpara Cestita sobre los tres tomos de Phaidon Design Classics, en una peana ante un muro de hormigón",
        width: 2400,
        height: 1500,
        kind: "STAGED",
      },
      {
        url: "/piezas/cestita-phaidon-peana-vertical.jpg",
        alt: "Montaje: lámpara Cestita de Miguel Milá sobre una peana de hormigón, encima de los libros de Phaidon",
        width: 1600,
        height: 2000,
        kind: "STAGED",
      },
      {
        url: "/piezas/cestita-phaidon.jpg",
        alt: "Lámpara Cestita de Miguel Milá, con estructura de madera y globo blanco, sobre tres libros amarillos de diseño",
        width: 1932,
        height: 2576,
        kind: "DOCUMENTARY",
      },
    ],
    primaryCategory: "iluminacion",
    otherCategories: ["objetos-de-diseno"],
    axes: [
      { slug: "materia", rationale: "La forma sale de la madera curvada: cuatro patas, un aro y un asa sujetan el globo." },
      { slug: "dialogos", rationale: "La fotografiamos sobre los tres tomos de Phaidon Design Classics: un clásico del diseño español encima de la enciclopedia de los clásicos." },
    ],
    design: { designer: "Miguel Milá, 1962" },
    claims: [
      {
        field: "author",
        value: "Diseño de Miguel Milá (modelo Cestita, 1962)",
        certainty: "VERIFIED",
        evidence: "Ficha técnica del fabricante, Santa & Cole.",
        sourceUrls: ["https://santacole.com/recursos/productos/downloads/pdf_espec_tecnicas/SC_Cestita_ficha_tecnica_v2.pdf"],
      },
    ],
  },
  {
    product: {
      sku: "OBJ-0003",
      slug: "phaidon-design-classics-tres-volumenes",
      title: "Phaidon Design Classics, los tres volúmenes",
      shortDescription:
        "La obra completa en tres tomos de tapa dura (001-333, 334-666 y 667-999), en inglés. La lámpara de la foto se vende aparte.",
      curatorialText:
        "Phaidon la publicó en 2006: tres tomos, unas 3.300 páginas y 999 objetos fabricados en serie, ordenados por fecha desde finales del 1600 hasta 2006. Alan Fletcher fue el director de arte. Las cubiertas amarillas, con los números en letra de plantilla, funcionan casi como un objeto más de la colección.",
      kind: "OBJECT",
      saleMode: "BUY_NOW",
      priceCents: 50_000,
      isUnique: true,
      materials: ["papel", "tapa dura"],
      shippingClass: "STANDARD",
      seoTitle: "Phaidon Design Classics, 3 volúmenes (999 objetos)",
      seoDescription: "Los tres volúmenes de Phaidon Design Classics: 999 objetos de diseño industrial. Tapa dura, en inglés.",
    },
    images: [
      {
        url: "/piezas/cestita-phaidon-peana-vertical.jpg",
        alt: "Montaje: los tres tomos amarillos de Phaidon Design Classics apilados en una peana de hormigón, con la lámpara Cestita encima",
        width: 1600,
        height: 2000,
        kind: "STAGED",
      },
      {
        url: "/piezas/cestita-phaidon-peana.jpg",
        alt: "Montaje: los tres volúmenes de Phaidon Design Classics en una peana ante un muro de hormigón",
        width: 2400,
        height: 1500,
        kind: "STAGED",
      },
      {
        url: "/piezas/cestita-phaidon.jpg",
        alt: "Los tres tomos amarillos de Phaidon Design Classics apilados, con los números 334-666, 001-333 y 667-999 en el lomo",
        width: 1932,
        height: 2576,
        kind: "DOCUMENTARY",
      },
    ],
    primaryCategory: "libros",
    axes: [
      { slug: "memoria", rationale: "Una enciclopedia que fijó qué objetos cuentan como clásicos del diseño industrial." },
      { slug: "dialogos", rationale: "Se muestra con la lámpara Cestita encima: el libro que cataloga clásicos debajo de uno de ellos." },
    ],
  },
];

export async function loadCatalogo(db: ReturnType<typeof createDb>["db"]) {
  const cats = Object.fromEntries((await db.select().from(s.categories)).map((c) => [c.slug, c.id]));
  const axs = Object.fromEntries((await db.select().from(s.axes)).map((a) => [a.slug, a.id]));
  if (!cats.arte || !axs.cuerpo) throw new Error("Faltan categorías o ejes: ejecuta antes el seed base (db:seed).");

  for (const piece of piezas) {
    const existing = await db.query.products.findFirst({ where: eq(s.products.sku, piece.product.sku) });
    const [p] = existing
      ? await db.update(s.products).set(piece.product).where(eq(s.products.id, existing.id)).returning()
      : await db
          .insert(s.products)
          .values({ ...piece.product, status: "PUBLISHED", isDemo: false, stock: 1, publishedAt: new Date() })
          .returning();

    // Las ambientaciones IA (AI_SCENE) se gestionan en el panel y no se tocan aquí.
    await db
      .delete(s.productImages)
      .where(and(eq(s.productImages.productId, p.id), inArray(s.productImages.kind, ["DOCUMENTARY", "STAGED"])));
    await db.insert(s.productImages).values(piece.images.map((img, i) => ({ ...img, productId: p.id, approved: true, position: i })));

    await db.delete(s.productCategories).where(eq(s.productCategories.productId, p.id));
    await db.insert(s.productCategories).values([
      { productId: p.id, categoryId: cats[piece.primaryCategory], isPrimary: true },
      ...(piece.otherCategories ?? []).map((slug) => ({ productId: p.id, categoryId: cats[slug], isPrimary: false })),
    ]);

    await db.delete(s.productAxes).where(eq(s.productAxes.productId, p.id));
    await db.insert(s.productAxes).values(piece.axes.map((a) => ({ productId: p.id, axisId: axs[a.slug], rationale: a.rationale })));

    if (piece.artwork)
      await db
        .insert(s.artworkDetails)
        .values({ ...piece.artwork, productId: p.id })
        .onConflictDoUpdate({ target: s.artworkDetails.productId, set: piece.artwork });
    if (piece.design)
      await db
        .insert(s.designDetails)
        .values({ ...piece.design, productId: p.id })
        .onConflictDoUpdate({ target: s.designDetails.productId, set: piece.design });

    // Solo se reemplazan las afirmaciones no revisadas; las revisadas en el panel se conservan.
    const fields = (piece.claims ?? []).map((c) => c.field);
    if (fields.length)
      await db
        .delete(s.claims)
        .where(and(eq(s.claims.productId, p.id), inArray(s.claims.field, fields), isNull(s.claims.reviewedAt)));
    if (piece.claims?.length) await db.insert(s.claims).values(piece.claims.map((c) => ({ ...c, productId: p.id })));

    console.log(`${existing ? "Actualizada" : "Creada"}: ${piece.product.sku} ${piece.product.title}`);
  }
}

if (process.argv[1]?.endsWith("catalogo.ts")) {
  const { db, client } = createDb();
  loadCatalogo(db)
    .catch((e) => {
      console.error(e);
      process.exitCode = 1;
    })
    .finally(() => client.end());
}

/**
 * Seed de desarrollo (npm run db:seed).
 * Todas las piezas son DEMOSTRACIONES FICTICIAS (is_demo = true, stock 0):
 * no existen físicamente, no se pueden comprar y la web las rotula como tales.
 */
import bcrypt from "bcryptjs";
import { eq, inArray } from "drizzle-orm";
import { createDb } from "./index";
import * as s from "./schema";

type Kind = (typeof s.productKindEnum.enumValues)[number];
type Ship = (typeof s.shippingClassEnum.enumValues)[number];

const categories = [
  { slug: "arte", name: "Arte", description: "Pintura, obra sobre papel, fotografía y escultura." },
  { slug: "muebles", name: "Muebles", description: "Mobiliario vintage y contemporáneo." },
  { slug: "objetos-de-diseno", name: "Objetos de diseño", description: "Cerámica, vidrio, metal y objetos de uso." },
  { slug: "antiguedades", name: "Antigüedades", description: "Piezas con historia documentada o en estudio." },
  { slug: "iluminacion", name: "Iluminación", description: "Lámparas de mesa, pie y techo." },
  { slug: "libros", name: "Libros", description: "Libros de arte, diseño y catálogos." },
];

// Introducciones provisionales: las debe revisar la persona responsable de la curaduría.
const axes = [
  {
    slug: "territorio",
    name: "Territorio",
    shape: "horizonte",
    intro:
      "Un objeto viene de algún sitio: de una tierra, de una técnica local, de una ruta comercial. Aquí reunimos piezas en las que ese lugar se nota, en el barro, en la madera o en la forma de hacer, y contamos solo lo que sabemos de ese origen.",
  },
  {
    slug: "cuerpo",
    name: "Cuerpo",
    shape: "circulo",
    intro:
      "Sillas que se adaptan a una espalda, cuencos hechos a la medida de unas manos, retratos. Piezas pensadas desde el cuerpo que las usa o que las representa.",
  },
  {
    slug: "memoria",
    name: "Memoria",
    shape: "arco",
    intro:
      "Lo que los objetos guardan: marcas de uso, reparaciones, dedicatorias. Cuando hay documentos los enseñamos; cuando no los hay, lo decimos.",
  },
  {
    slug: "periferias",
    name: "Periferias",
    shape: "anillo",
    intro:
      "Producción que la historia del arte dejó en los márgenes: talleres anónimos, oficios tenidos por menores, artistas lejos de los centros de siempre. Sin exotizar y sin atribuir lo que no podemos probar.",
  },
  {
    slug: "materia",
    name: "Materia",
    shape: "bloque",
    intro:
      "Piedra, fibra, esmalte, latón. Piezas que se entienden mirando de qué están hechas y cómo se trabajó ese material.",
  },
  {
    slug: "dialogos",
    name: "Diálogos",
    shape: "par",
    intro:
      "Parejas y grupos de objetos de épocas o lugares distintos que, puestos juntos, cuentan algo que por separado no contarían.",
  },
];

type Demo = {
  sku: string;
  slug: string;
  title: string;
  shortDescription: string;
  kind: Kind;
  assisted?: boolean;
  priceCents: number;
  image: string;
  alt: string;
  category: string;
  extraCategories?: string[];
  axes: { slug: string; rationale: string }[];
  materials: string[];
  dims: [number, number, number];
  shipping?: Ship;
  curatorialText?: string;
  hypothesis?: { field: string; value: string };
};

const demos: Demo[] = [
  {
    sku: "DEMO-001",
    slug: "demo-vasija-esmalte-cobalto",
    title: "Vasija de esmalte cobalto",
    shortDescription: "Vasija de gres con esmalte azul intenso y boca ancha.",
    kind: "OBJECT",
    priceCents: 8500,
    image: "vasija",
    alt: "Ilustración de demostración: vasija azul de boca ancha",
    category: "objetos-de-diseno",
    axes: [
      { slug: "materia", rationale: "El esmalte y el gres son el tema de la pieza." },
      { slug: "dialogos", rationale: "Ejemplo ficticio: se muestra junto a la composición con círculo azul." },
    ],
    materials: ["gres", "esmalte"],
    dims: [22, 34, 22],
    shipping: "FRAGILE",
  },
  {
    sku: "DEMO-002",
    slug: "demo-silla-tubo-y-ocre",
    title: "Silla de tubo negro y asiento ocre",
    shortDescription: "Silla de estructura metálica con asiento lacado.",
    kind: "FURNITURE",
    priceCents: 42000,
    image: "silla",
    alt: "Ilustración de demostración: silla negra con asiento amarillo",
    category: "muebles",
    axes: [{ slug: "cuerpo", rationale: "Ejemplo ficticio: el asiento se piensa para el cuerpo sentado." }],
    materials: ["acero", "madera lacada"],
    dims: [45, 80, 50],
    shipping: "BULKY",
  },
  {
    sku: "DEMO-003",
    slug: "demo-lampara-pantalla-ocre",
    title: "Lámpara de mesa con pantalla trapezoidal",
    shortDescription: "Lámpara de pie fino y pantalla de tela ocre.",
    kind: "OBJECT",
    priceCents: 6500,
    image: "lampara",
    alt: "Ilustración de demostración: lámpara con pantalla ocre",
    category: "iluminacion",
    extraCategories: ["objetos-de-diseno"],
    axes: [{ slug: "materia", rationale: "Ejemplo ficticio." }],
    materials: ["latón", "tela"],
    dims: [30, 52, 30],
  },
  {
    sku: "DEMO-004",
    slug: "demo-composicion-circulo-azul",
    title: "Composición con círculo azul",
    shortDescription: "Obra sobre lienzo con formas geométricas planas.",
    kind: "ARTWORK",
    assisted: true,
    priceCents: 280000,
    image: "lienzo",
    alt: "Ilustración de demostración: lienzo con un círculo azul y un rectángulo ocre",
    category: "arte",
    axes: [
      { slug: "periferias", rationale: "Ejemplo ficticio para la plantilla de obra única." },
      { slug: "dialogos", rationale: "Ejemplo ficticio: dialoga con la vasija cobalto." },
    ],
    materials: ["acrílico", "lienzo"],
    dims: [60, 81, 3],
    shipping: "HIGH_VALUE_ART",
    curatorialText:
      "Texto de demostración. En una ficha real aquí va la interpretación curatorial, separada de los datos técnicos y con sus fuentes.",
    hypothesis: { field: "dating", value: "Posiblemente años setenta, por el tipo de soporte (hipótesis de ejemplo)" },
  },
  {
    sku: "DEMO-005",
    slug: "demo-figura-en-pie",
    title: "Figura en pie",
    shortDescription: "Escultura pequeña de cabeza esférica sobre peana.",
    kind: "ARTWORK",
    assisted: true,
    priceCents: 120000,
    image: "escultura",
    alt: "Ilustración de demostración: escultura de cabeza redonda sobre peana",
    category: "arte",
    axes: [{ slug: "cuerpo", rationale: "Representa una figura humana (ejemplo)." }],
    materials: ["bronce", "piedra"],
    dims: [18, 42, 18],
    shipping: "HIGH_VALUE_ART",
  },
  {
    sku: "DEMO-006",
    slug: "demo-catalogo-tapa-azul",
    title: "Catálogo de exposición, tapa azul",
    shortDescription: "Libro de arte en tapa dura.",
    kind: "OBJECT",
    priceCents: 3500,
    image: "libro",
    alt: "Ilustración de demostración: libro de tapa azul",
    category: "libros",
    axes: [{ slug: "memoria", rationale: "Documenta una exposición pasada (ejemplo)." }],
    materials: ["papel"],
    dims: [24, 30, 3],
  },
  {
    sku: "DEMO-007",
    slug: "demo-cuenco-gres-gris",
    title: "Cuenco de gres gris",
    shortDescription: "Cuenco torneado con el pie marcado.",
    kind: "OBJECT",
    priceCents: 4800,
    image: "cuenco",
    alt: "Ilustración de demostración: cuenco gris",
    category: "objetos-de-diseno",
    axes: [{ slug: "materia", rationale: "Ejemplo ficticio." }],
    materials: ["gres"],
    dims: [18, 9, 18],
    shipping: "FRAGILE",
  },
  {
    sku: "DEMO-008",
    slug: "demo-espejo-oval",
    title: "Espejo oval con marco negro",
    shortDescription: "Espejo de pared con marco grueso.",
    kind: "ANTIQUE",
    assisted: true,
    priceCents: 65000,
    image: "espejo",
    alt: "Ilustración de demostración: espejo oval de marco negro",
    category: "antiguedades",
    axes: [{ slug: "memoria", rationale: "Ejemplo ficticio." }],
    materials: ["madera", "vidrio"],
    dims: [50, 75, 5],
    shipping: "FRAGILE",
  },
];

const { db, client } = createDb();

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (email && password && password.length >= 12) {
    await db
      .insert(s.users)
      .values({ email, name: "Administración", role: "ADMIN", passwordHash: await bcrypt.hash(password, 12) })
      .onConflictDoNothing();
  } else {
    console.warn("Sin SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD (mín. 12 caracteres): no se crea el usuario del panel.");
  }

  for (const [i, c] of categories.entries())
    await db.insert(s.categories).values({ ...c, position: i }).onConflictDoUpdate({ target: s.categories.slug, set: c });
  for (const [i, a] of axes.entries())
    await db.insert(s.axes).values({ ...a, position: i }).onConflictDoUpdate({ target: s.axes.slug, set: a });

  const cats = Object.fromEntries((await db.select().from(s.categories)).map((c) => [c.slug, c.id]));
  const axs = Object.fromEntries((await db.select().from(s.axes)).map((a) => [a.slug, a.id]));

  await db.delete(s.products).where(inArray(s.products.sku, demos.map((d) => d.sku)));

  // En producción las piezas demo no se cargan salvo SEED_DEMO=true.
  const withDemos = process.env.SEED_DEMO === "true" || (process.env.SEED_DEMO !== "false" && process.env.NODE_ENV !== "production");

  for (const d of withDemos ? demos : []) {
    const [p] = await db
      .insert(s.products)
      .values({
        sku: d.sku,
        slug: d.slug,
        title: d.title,
        shortDescription: d.shortDescription,
        curatorialText: d.curatorialText,
        kind: d.kind,
        saleMode: d.assisted ? "ASSISTED" : "BUY_NOW",
        status: "PUBLISHED",
        isDemo: true,
        stock: 0,
        priceCents: d.priceCents,
        materials: d.materials,
        widthCm: String(d.dims[0]),
        heightCm: String(d.dims[1]),
        depthCm: String(d.dims[2]),
        shippingClass: d.shipping ?? "STANDARD",
        publishedAt: new Date(),
      })
      .returning();
    await db.insert(s.productImages).values({
      productId: p.id,
      url: `/demo/${d.image}.svg`,
      alt: d.alt,
      kind: "DOCUMENTARY",
      approved: true,
      width: 800,
      height: 1000,
    });
    await db.insert(s.productCategories).values([
      { productId: p.id, categoryId: cats[d.category], isPrimary: true },
      ...(d.extraCategories ?? []).map((slug) => ({ productId: p.id, categoryId: cats[slug], isPrimary: false })),
    ]);
    await db.insert(s.productAxes).values(d.axes.map((a) => ({ productId: p.id, axisId: axs[a.slug], rationale: a.rationale })));
    if (d.hypothesis)
      await db.insert(s.claims).values({ productId: p.id, field: d.hypothesis.field, value: d.hypothesis.value, certainty: "HYPOTHESIS" });
    if (d.kind === "ARTWORK") await db.insert(s.artworkDetails).values({ productId: p.id });
  }

  const sections = ["hero", "nuevas", "categorias", "ejes", "hallazgos", "obras", "ambientes", "dialogos", "journal", "newsletter", "social"];
  for (const [i, key] of sections.entries())
    await db.insert(s.homeSections).values({ key, position: i }).onConflictDoNothing();
  await db
    .update(s.homeSections)
    .set({ title: "Los objetos también cuentan quiénes somos" })
    .where(eq(s.homeSections.key, "hero"));

  console.log(`Seed listo: ${categories.length} categorías, ${axes.length} ejes, ${withDemos ? demos.length : 0} piezas demo.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => client.end());

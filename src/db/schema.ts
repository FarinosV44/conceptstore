/**
 * Esquema de datos de OBJETA (Drizzle ORM + PostgreSQL).
 * Principios:
 *  - Una ficha = un objeto físico. Categorías y ejes son relaciones, nunca copias.
 *  - Los datos históricos son afirmaciones (claims) con certeza y evidencia.
 *  - Nada se publica sin revisión humana; las imágenes IA se separan de las documentales.
 */
import { relations } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { createId } from "./id";

const id = () => text("id").primaryKey().$defaultFn(createId);
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

// ---------- Usuarios y auditoría ----------

export const roleEnum = pgEnum("role", ["ADMIN", "EDITOR"]);

export const users = pgTable("users", {
  id: id(),
  email: text("email").notNull().unique(),
  name: text("name"),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("EDITOR"),
  createdAt: createdAt(),
});

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: id(),
    userId: text("user_id").references(() => users.id),
    action: text("action").notNull(), // product.update, product.publish...
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    diff: jsonb("diff"),
    createdAt: createdAt(),
  },
  (t) => [index("audit_entity_idx").on(t.entityType, t.entityId)],
);

// ---------- Taxonomía dual ----------

/** Navegación comercial: Arte, Muebles, Objetos de diseño... */
export const categories = pgTable("categories", {
  id: id(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  position: integer("position").notNull().default(0),
  parentId: text("parent_id"),
});

/** Navegación curatorial. Los ejes nunca sustituyen a la categoría comercial. */
export const axes = pgTable("axes", {
  id: id(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  shape: text("shape").notNull(), // horizonte, circulo, arco, anillo, bloque, par
  intro: text("intro").notNull(),
  curatorNote: text("curator_note"),
  position: integer("position").notNull().default(0),
});

// ---------- Producto ----------

export const productStatusEnum = pgEnum("product_status", ["DRAFT", "REVIEW", "PUBLISHED", "RESERVED", "SOLD", "ARCHIVED"]);
export const productKindEnum = pgEnum("product_kind", ["OBJECT", "ARTWORK", "ANTIQUE", "FURNITURE"]);
/** BUY_NOW: compra inmediata. ASSISTED: consulta, reserva o compra tras conversación. */
export const saleModeEnum = pgEnum("sale_mode", ["BUY_NOW", "ASSISTED"]);
export const shippingClassEnum = pgEnum("shipping_class", ["STANDARD", "FRAGILE", "BULKY", "HIGH_VALUE_ART", "ARRANGED"]);
export const conditionEnum = pgEnum("condition", ["NEW", "EXCELLENT", "GOOD", "FAIR", "RESTORED", "UNKNOWN"]);

export const products = pgTable(
  "products",
  {
    id: id(),
    sku: text("sku").notNull().unique(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    shortDescription: text("short_description"),
    curatorialText: text("curatorial_text"), // interpretación, rotulada como tal
    kind: productKindEnum("kind").notNull(),
    saleMode: saleModeEnum("sale_mode").notNull().default("BUY_NOW"),
    status: productStatusEnum("status").notNull().default("DRAFT"),
    isDemo: boolean("is_demo").notNull().default(false), // ficticio: nunca comprable
    priceCents: integer("price_cents").notNull(), // EUR, IVA incluido
    costCents: integer("cost_cents"), // privado
    vatRate: numeric("vat_rate", { precision: 5, scale: 2 }).notNull().default("21"),
    stock: integer("stock").notNull().default(1),
    isUnique: boolean("is_unique").notNull().default(true),
    condition: conditionEnum("condition").notNull().default("UNKNOWN"),
    conditionNotes: text("condition_notes"),
    widthCm: numeric("width_cm", { precision: 8, scale: 2 }),
    heightCm: numeric("height_cm", { precision: 8, scale: 2 }),
    depthCm: numeric("depth_cm", { precision: 8, scale: 2 }),
    weightKg: numeric("weight_kg", { precision: 8, scale: 2 }),
    shippingClass: shippingClassEnum("shipping_class").notNull().default("STANDARD"),
    materials: text("materials").array().notNull().default([]),
    /** Datación como rango explícito; null = no confirmada. */
    dateFrom: integer("date_from"),
    dateTo: integer("date_to"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index("products_status_idx").on(t.status)],
);

export const productCategories = pgTable(
  "product_categories",
  {
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    categoryId: text("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
    /** La categoría principal define breadcrumb y canonical. */
    isPrimary: boolean("is_primary").notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.productId, t.categoryId] })],
);

export const productAxes = pgTable(
  "product_axes",
  {
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    axisId: text("axis_id")
      .notNull()
      .references(() => axes.id, { onDelete: "cascade" }),
    /** Por qué la pieza participa en el eje. Obligatorio para no etiquetar sin fundamento. */
    rationale: text("rationale").notNull(),
  },
  (t) => [primaryKey({ columns: [t.productId, t.axisId] })],
);

/**
 * DOCUMENTARY: fotografía real (solo recorte, enderezado o balance de blancos).
 * STAGED: montaje con la foto real de la pieza en una sala dibujada; se rotula como montaje.
 * AI_SCENE: ambientación generada con IA, siempre rotulada y con aprobación humana.
 */
export const imageKindEnum = pgEnum("image_kind", ["DOCUMENTARY", "AI_SCENE", "STAGED"]);

export const productImages = pgTable("product_images", {
  id: id(),
  productId: text("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  alt: text("alt").notNull(),
  kind: imageKindEnum("kind").notNull().default("DOCUMENTARY"),
  position: integer("position").notNull().default(0),
  approved: boolean("approved").notNull().default(false), // AI_SCENE exige aprobación humana
  width: integer("width"),
  height: integer("height"),
});

export const artworkDetails = pgTable("artwork_details", {
  productId: text("product_id")
    .primaryKey()
    .references(() => products.id, { onDelete: "cascade" }),
  artistName: text("artist_name"), // null = autor desconocido
  attribution: text("attribution"), // "atribuido a"... solo con evidencia
  technique: text("technique"),
  signature: text("signature"), // descripción observable de la firma
  hasCertificate: boolean("has_certificate").notNull().default(false),
  restorations: text("restorations"),
});

export const designDetails = pgTable("design_details", {
  productId: text("product_id")
    .primaryKey()
    .references(() => products.id, { onDelete: "cascade" }),
  designer: text("designer"),
  manufacturer: text("manufacturer"),
  edition: text("edition"),
});

// ---------- Afirmaciones con evidencia ----------

/** Solo VERIFIED se presenta como hecho en la web. */
export const certaintyEnum = pgEnum("certainty", ["VERIFIED", "HYPOTHESIS", "INTERPRETATION", "UNKNOWN"]);

export const claims = pgTable(
  "claims",
  {
    id: id(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    field: text("field").notNull(), // author, dating, provenance, origin, authenticity, technique
    value: text("value").notNull(),
    certainty: certaintyEnum("certainty").notNull(),
    evidence: text("evidence"),
    sourceUrls: text("source_urls").array().notNull().default([]),
    reviewedBy: text("reviewed_by").references(() => users.id),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("claims_product_field_idx").on(t.productId, t.field)],
);

// ---------- Comercio ----------

export const reservationStatusEnum = pgEnum("reservation_status", ["ACTIVE", "CONVERTED", "EXPIRED", "RELEASED"]);
export const orderStatusEnum = pgEnum("order_status", ["PENDING", "PAID", "FAILED", "EXPIRED", "REFUNDED", "CANCELLED"]);

export const orders = pgTable("orders", {
  id: id(),
  status: orderStatusEnum("status").notNull().default("PENDING"),
  email: text("email"),
  totalCents: integer("total_cents").notNull(),
  shippingCents: integer("shipping_cents").notNull().default(0),
  currency: text("currency").notNull().default("eur"),
  stripeCheckoutSession: text("stripe_checkout_session").unique(),
  stripePaymentIntent: text("stripe_payment_intent"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const reservations = pgTable(
  "reservations",
  {
    id: id(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id),
    orderId: text("order_id").references(() => orders.id),
    quantity: integer("quantity").notNull().default(1),
    status: reservationStatusEnum("status").notNull().default("ACTIVE"),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("reservations_product_status_idx").on(t.productId, t.status)],
);

export const orderItems = pgTable("order_items", {
  id: id(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: text("product_id")
    .notNull()
    .references(() => products.id),
  title: text("title").notNull(),
  priceCents: integer("price_cents").notNull(),
  quantity: integer("quantity").notNull().default(1),
});

/** Eventos de Stripe ya procesados: deduplicación por event.id. */
export const processedWebhookEvents = pgTable("processed_webhook_events", {
  id: text("id").primaryKey(),
  type: text("type").notNull(),
  processedAt: timestamp("processed_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------- Solicitudes de compra ----------
// Mientras no haya pago online (issue #9), quien quiere una pieza deja sus datos
// y se le contesta desde el panel. También sirve para la venta asistida de obra.

export const inquiryStatusEnum = pgEnum("inquiry_status", ["NEW", "ANSWERED", "CLOSED"]);

export const inquiries = pgTable(
  "inquiries",
  {
    id: id(),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    message: text("message"),
    status: inquiryStatusEnum("status").notNull().default("NEW"),
    createdAt: createdAt(),
  },
  (t) => [index("inquiries_status_idx").on(t.status)],
);

// ---------- Home administrable y newsletter ----------

export const homeSections = pgTable(
  "home_sections",
  {
    id: id(),
    key: text("key").notNull(),
    title: text("title"),
    body: text("body"),
    enabled: boolean("enabled").notNull().default(true),
    position: integer("position").notNull().default(0),
  },
  (t) => [uniqueIndex("home_sections_key_idx").on(t.key)],
);

export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: id(),
  email: text("email").notNull().unique(),
  confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
  createdAt: createdAt(),
});

// ---------- Relaciones (para consultas con `with`) ----------

export const productsRelations = relations(products, ({ many, one }) => ({
  images: many(productImages),
  categories: many(productCategories),
  axes: many(productAxes),
  claims: many(claims),
  artwork: one(artworkDetails),
  design: one(designDetails),
}));
export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, { fields: [productImages.productId], references: [products.id] }),
}));
export const productCategoriesRelations = relations(productCategories, ({ one }) => ({
  product: one(products, { fields: [productCategories.productId], references: [products.id] }),
  category: one(categories, { fields: [productCategories.categoryId], references: [categories.id] }),
}));
export const productAxesRelations = relations(productAxes, ({ one }) => ({
  product: one(products, { fields: [productAxes.productId], references: [products.id] }),
  axis: one(axes, { fields: [productAxes.axisId], references: [axes.id] }),
}));
export const categoriesRelations = relations(categories, ({ many }) => ({ products: many(productCategories) }));
export const axesRelations = relations(axes, ({ many }) => ({ products: many(productAxes) }));
export const inquiriesRelations = relations(inquiries, ({ one }) => ({
  product: one(products, { fields: [inquiries.productId], references: [products.id] }),
}));
export const claimsRelations = relations(claims, ({ one }) => ({
  product: one(products, { fields: [claims.productId], references: [products.id] }),
}));
export const artworkRelations = relations(artworkDetails, ({ one }) => ({
  product: one(products, { fields: [artworkDetails.productId], references: [products.id] }),
}));
export const designRelations = relations(designDetails, ({ one }) => ({
  product: one(products, { fields: [designDetails.productId], references: [products.id] }),
}));

export type Role = (typeof roleEnum.enumValues)[number];
export type Certainty = (typeof certaintyEnum.enumValues)[number];
export type Product = typeof products.$inferSelect;

"use server";

import { and, eq, inArray } from "drizzle-orm";
import { headers } from "next/headers";
import { z } from "zod";
import { getDb } from "@/db";
import { inquiries, products } from "@/db/schema";
import { rateLimit } from "@/lib/rate-limit";

export type InquiryState = { ok: boolean; message: string } | null;

const schema = z.object({
  productId: z.string().min(1).max(64),
  name: z.string().trim().min(2, "Escribe tu nombre.").max(120),
  email: z.string().trim().toLowerCase().email("Escribe un correo válido."),
  phone: z.string().trim().max(40).optional(),
  message: z.string().trim().max(2000).optional(),
  privacy: z.literal("on", { message: "Necesitamos tu permiso para usar estos datos y contestarte." }),
  website: z.string().max(0).optional(), // honeypot
});

export async function submitInquiry(_prev: InquiryState, form: FormData): Promise<InquiryState> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(`inquiry:${ip}`, 6, 60 * 60_000).ok)
    return { ok: false, message: "Has enviado varias solicitudes seguidas. Prueba de nuevo dentro de una hora." };

  const parsed = schema.safeParse({
    productId: form.get("productId"),
    name: form.get("name"),
    email: form.get("email"),
    phone: form.get("phone") || undefined,
    message: form.get("message") || undefined,
    privacy: form.get("privacy"),
    website: form.get("website") ?? "",
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Revisa los datos del formulario." };

  const db = getDb();
  const [product] = await db
    .select({ id: products.id })
    .from(products)
    .where(
      and(eq(products.id, parsed.data.productId), eq(products.isDemo, false), inArray(products.status, ["PUBLISHED", "RESERVED"])),
    );
  if (!product) return { ok: false, message: "Esta pieza ya no está disponible." };

  const { productId, name, email, phone, message } = parsed.data;
  await db.insert(inquiries).values({ productId, name, email, phone, message });
  return { ok: true, message: "Recibido. Te escribimos en menos de 24 horas para cerrar la compra y el envío." };
}

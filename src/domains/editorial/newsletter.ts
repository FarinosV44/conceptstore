"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { getDb } from "@/db";
import { newsletterSubscribers } from "@/db/schema";
import { rateLimit } from "@/lib/rate-limit";

export type NewsletterState = { ok: boolean; message: string } | null;

const schema = z.object({
  email: z.string().trim().toLowerCase().email(),
  website: z.string().max(0).optional(), // honeypot anti-bot: debe llegar vacío
});

export async function subscribe(_prev: NewsletterState, form: FormData): Promise<NewsletterState> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(`newsletter:${ip}`, 5, 60 * 60_000).ok)
    return { ok: false, message: "Demasiados intentos desde esta conexión. Prueba dentro de una hora." };

  const parsed = schema.safeParse({ email: form.get("email"), website: form.get("website") ?? "" });
  if (!parsed.success) return { ok: false, message: "Escribe un correo válido, por ejemplo nombre@dominio.es." };

  // Doble confirmación por correo pendiente (issue #17): de momento se guarda sin confirmar.
  await getDb().insert(newsletterSubscribers).values({ email: parsed.data.email }).onConflictDoNothing();
  return { ok: true, message: "Apuntado. Te escribiremos cuando entren piezas nuevas." };
}

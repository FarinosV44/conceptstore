import { z } from "zod";

// Validación de variables de entorno. Falla pronto y con un mensaje claro.
const serverSchema = z.object({
  DATABASE_URL: z.string().url(),
  NEXT_PUBLIC_SITE_URL: z.string().url().default("http://localhost:3000"),
  SESSION_SECRET: z.string().min(32, "SESSION_SECRET debe tener al menos 32 caracteres"),
  RESERVATION_TTL_MINUTES: z.coerce.number().int().min(5).max(120).default(20),
  STRIPE_SECRET_KEY: z
    .string()
    .optional()
    .refine((v) => !v || !v.startsWith("sk_live_") || process.env.STRIPE_LIVE_ENABLED === "true", {
      message: "Clave live de Stripe detectada sin STRIPE_LIVE_ENABLED=true",
    }),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
});

export type ServerEnv = z.infer<typeof serverSchema>;

let cached: ServerEnv | undefined;

export function env(): ServerEnv {
  if (cached) return cached;
  const parsed = serverSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Configuración inválida:\n${issues}`);
  }
  cached = parsed.data;
  return cached;
}

export const parseEnv = (input: Record<string, string | undefined>) => serverSchema.safeParse(input);

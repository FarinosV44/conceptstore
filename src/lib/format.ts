const eur = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });

export const formatPrice = (cents: number) => eur.format(cents / 100);

/** Datación honesta: nunca convierte un dato ausente en una fecha. */
export function formatDating(from: number | null, to: number | null): string {
  if (from == null && to == null) return "Datación no confirmada";
  if (from != null && to != null && from !== to) return `Entre ${from} y ${to} (estimada)`;
  return `Hacia ${from ?? to} (estimada)`;
}

export function formatDimensions(w?: unknown, h?: unknown, d?: unknown): string {
  const parts = [w, h, d].filter((v) => v != null).map((v) => Number(v).toLocaleString("es-ES"));
  if (parts.length === 0) return "Medidas pendientes de confirmar";
  return `${parts.join(" × ")} cm`;
}

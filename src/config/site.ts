// Configuración editable de marca. El nombre y el dominio son provisionales:
// ni la marca OBJETA ni arteyobjetos.es están verificados (issue #2).
export const site = {
  name: "OBJETA",
  tagline: "Arte, diseño y objetos con historia",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "es-ES",
  instagram: "", // pendiente: cuenta sin confirmar
  whatsapp: "", // pendiente
  smallFindsMaxCents: 10000, // «pequeños hallazgos» por debajo de 100 €
};

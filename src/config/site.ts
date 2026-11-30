// Configuración editable de marca. Dominio canónico: www.arteyobjetos.es (registrado).
// La marca OBJETA sigue sin verificar en OEPM/EUIPO (issue #2).
export const site = {
  name: "OBJETA",
  tagline: "Arte, diseño y objetos con historia",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.arteyobjetos.es",
  locale: "es-ES",
  instagram: "", // pendiente: cuenta sin confirmar
  whatsapp: "", // pendiente
  smallFindsMaxCents: 10000, // «pequeños hallazgos» por debajo de 100 €
};

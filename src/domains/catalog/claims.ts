import type { Certainty } from "@/db/schema";

export type ClaimLike = { field: string; value: string; certainty: Certainty; evidence: string | null };

export const certaintyLabel: Record<Certainty, string> = {
  VERIFIED: "Verificado",
  HYPOTHESIS: "Hipótesis",
  INTERPRETATION: "Interpretación curatorial",
  UNKNOWN: "Sin confirmar",
};

const unknownText: Record<string, string> = {
  author: "Autor desconocido",
  dating: "Datación no confirmada",
  provenance: "Procedencia no documentada",
  origin: "Origen no confirmado",
  authenticity: "Autenticidad no certificada",
};

/**
 * Qué se muestra para un campo histórico. Solo VERIFIED se presenta como hecho;
 * una hipótesis se rotula como tal y la ausencia de dato se dice claramente.
 */
export function displayClaim(field: string, claims: ClaimLike[]) {
  const forField = claims.filter((c) => c.field === field);
  const verified = forField.find((c) => c.certainty === "VERIFIED");
  if (verified) return { text: verified.value, certainty: "VERIFIED" as const, evidence: verified.evidence };
  const hypothesis = forField.find((c) => c.certainty === "HYPOTHESIS");
  const fallback = unknownText[field] ?? "Sin confirmar";
  if (hypothesis)
    return { text: fallback, certainty: "HYPOTHESIS" as const, hypothesis: hypothesis.value, evidence: hypothesis.evidence };
  return { text: fallback, certainty: "UNKNOWN" as const, evidence: null };
}

// Términos que nunca deben aparecer en textos públicos sin una afirmación VERIFIED que los respalde.
const RISKY_TERMS = [/aut[eé]ntic/i, /firmad[oa] por/i, /siglo\s+[XVI]+/i, /certificad/i, /original de/i];

export function findUnsupportedTerms(text: string, claims: ClaimLike[]) {
  const hasVerified = (f: string) => claims.some((c) => c.field === f && c.certainty === "VERIFIED");
  const supported = hasVerified("authenticity") || hasVerified("author") || hasVerified("dating");
  if (supported) return [];
  return RISKY_TERMS.filter((re) => re.test(text)).map((re) => re.source);
}

import { describe, expect, it } from "vitest";
import { displayClaim, findUnsupportedTerms } from "@/domains/catalog/claims";
import { formatDating, formatDimensions } from "@/lib/format";

describe("datos sin documentar", () => {
  it("sin afirmaciones muestra autor desconocido y datación no confirmada", () => {
    expect(displayClaim("author", []).text).toBe("Autor desconocido");
    expect(displayClaim("dating", []).text).toBe("Datación no confirmada");
    expect(displayClaim("author", []).certainty).toBe("UNKNOWN");
  });

  it("una hipótesis nunca se presenta como hecho", () => {
    const r = displayClaim("author", [{ field: "author", value: "Taller X", certainty: "HYPOTHESIS", evidence: null }]);
    expect(r.text).toBe("Autor desconocido");
    expect(r.certainty).toBe("HYPOTHESIS");
    expect(r).toMatchObject({ hypothesis: "Taller X" });
  });

  it("solo lo verificado se muestra como dato", () => {
    const r = displayClaim("author", [
      { field: "author", value: "Taller X", certainty: "HYPOTHESIS", evidence: null },
      { field: "author", value: "Ana Pérez", certainty: "VERIFIED", evidence: "Factura de la artista" },
    ]);
    expect(r.text).toBe("Ana Pérez");
    expect(r.evidence).toBe("Factura de la artista");
  });

  it("detecta términos de autenticidad sin respaldo", () => {
    expect(findUnsupportedTerms("Auténtica pieza del siglo XVII firmada por el maestro", [])).toHaveLength(2 + 1);
    expect(
      findUnsupportedTerms("Pieza auténtica", [{ field: "authenticity", value: "Certificado", certainty: "VERIFIED", evidence: "doc" }]),
    ).toHaveLength(0);
  });

  it("formatea datación y medidas sin inventar", () => {
    expect(formatDating(null, null)).toBe("Datación no confirmada");
    expect(formatDating(1960, 1970)).toBe("Entre 1960 y 1970 (estimada)");
    expect(formatDimensions(null, null, null)).toBe("Medidas pendientes de confirmar");
    expect(formatDimensions("22", "34.5", null)).toBe("22 × 34,5 cm");
  });
});

import { piezas } from "@/db/catalogo";

describe("catálogo real", () => {
  it("cada pieza tiene foto con texto alternativo, categoría y motivo en cada eje", () => {
    for (const p of piezas) {
      expect(p.images.length).toBeGreaterThan(0);
      for (const img of p.images) expect(img.alt.length).toBeGreaterThan(20);
      expect(p.primaryCategory).toBeTruthy();
      for (const a of p.axes) expect(a.rationale.length).toBeGreaterThan(20);
    }
  });
  it("ningún texto público afirma autenticidad o época sin respaldo verificado", () => {
    for (const p of piezas) {
      const text = [p.product.title, p.product.shortDescription, p.product.curatorialText].join(" ");
      const claims = (p.claims ?? []).map((c) => ({ field: c.field, value: c.value, certainty: c.certainty, evidence: c.evidence ?? null }));
      expect(findUnsupportedTerms(text, claims)).toEqual([]);
    }
  });
  it("los SKU y slugs son únicos", () => {
    expect(new Set(piezas.map((p) => p.product.sku)).size).toBe(piezas.length);
    expect(new Set(piezas.map((p) => p.product.slug)).size).toBe(piezas.length);
  });
});

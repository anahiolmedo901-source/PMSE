import { describe, expect, it } from "vitest";
import { isReferenceImage } from "@/components/Photo";

describe("fotos de referencia", () => {
  it("marca solo las de productos/referencia/", () => {
    expect(isReferenceImage("/fotos/productos/referencia/camion.webp")).toBe(true);
    expect(isReferenceImage("https://x.supabase.co/storage/v1/object/public/catalogo/productos%2Freferencia%2Fa.webp")).toBe(true);
    expect(isReferenceImage("/fotos/productos/pipehunter/camion-combinado-pipehunter-7-15-yardas-1.webp")).toBe(false);
    expect(isReferenceImage(null)).toBe(false);
  });
});

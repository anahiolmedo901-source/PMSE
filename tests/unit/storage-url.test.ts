import { describe, expect, it } from "vitest";
import { storageUrl } from "@/lib/supabase/config";

// En las pruebas no hay variables de Supabase: es el caso de un despliegue sin configurar.
describe("storageUrl sin Supabase configurado", () => {
  it("no inventa URLs para rutas del bucket", () => {
    expect(storageUrl("sitio/hero-planta.webp")).toBeNull();
    expect(storageUrl("productos/max-life/x.webp")).toBeNull();
  });

  it("deja pasar archivos de /public y URLs completas", () => {
    expect(storageUrl("/brand/pmse-logo.png")).toBe("/brand/pmse-logo.png");
    expect(storageUrl("https://ejemplo.com/a.webp")).toBe("https://ejemplo.com/a.webp");
  });

  it("sin ruta devuelve null", () => {
    expect(storageUrl(null)).toBeNull();
    expect(storageUrl("")).toBeNull();
  });
});

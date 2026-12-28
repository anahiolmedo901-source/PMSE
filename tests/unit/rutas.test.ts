import { describe, expect, it } from "vitest";
import { correctedPath, internalPath, localePath, switchLocale } from "@/i18n/rutas";

describe("direcciones por idioma", () => {
  it("arma la dirección en el idioma de la página", () => {
    expect(localePath("es", "/catalogo")).toBe("/es/catalogo");
    expect(localePath("en", "/catalogo")).toBe("/en/catalog");
    expect(localePath("en", "/catalogo/camion-combinado-pipehunter-7-15-yardas")).toBe("/en/catalog/camion-combinado-pipehunter-7-15-yardas");
    expect(localePath("en", "/catalogo#vactor")).toBe("/en/catalog#vactor");
    expect(localePath("en", "/cotizacion")).toBe("/en/quote");
    expect(localePath("en", "/contacto")).toBe("/en/contact");
    expect(localePath("en", "/privacidad")).toBe("/en/privacy");
    expect(localePath("en", "/servicios")).toBe("/en/services");
    expect(localePath("es", "/servicios")).toBe("/es/servicios");
    expect(localePath("en")).toBe("/en");
  });

  it("corrige las direcciones mezcladas", () => {
    expect(correctedPath("/en/catalogo/x")).toBe("/en/catalog/x");
    expect(correctedPath("/es/catalog")).toBe("/es/catalogo");
    expect(correctedPath("/es/quote")).toBe("/es/cotizacion");
    expect(correctedPath("/en/catalog/x")).toBeNull();
    expect(correctedPath("/es/catalogo")).toBeNull();
    expect(correctedPath("/en/no-encontrado")).toBeNull();
  });

  it("traduce a la carpeta interna", () => {
    expect(internalPath("/en/catalog/x")).toBe("/en/catalogo/x");
    expect(internalPath("/en/privacy")).toBe("/en/privacidad");
    expect(internalPath("/en/services")).toBe("/en/servicios");
    expect(internalPath("/es/catalogo")).toBeNull();
    expect(internalPath("/en")).toBeNull();
  });

  it("cambia de idioma conservando la página", () => {
    expect(switchLocale("/es/catalogo/x", "en")).toBe("/en/catalog/x");
    expect(switchLocale("/en/quote", "es")).toBe("/es/cotizacion");
    expect(switchLocale("/en", "es")).toBe("/es");
    expect(switchLocale("/es/no-encontrado", "en")).toBe("/en/no-encontrado");
  });
});

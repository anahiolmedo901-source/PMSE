import { describe, expect, it } from "vitest";
import { localizeShippingMethod } from "@/lib/cotizacion-precios";
import { joinPhone, splitPhone } from "@/lib/telefono";

describe("lada del teléfono", () => {
  it("antepone la lada del país elegido", () => {
    expect(joinPhone("MX", "55 1234 5678")).toBe("+52 55 1234 5678");
    expect(joinPhone("US", "310-400-7911")).toBe("+1 310-400-7911");
    expect(joinPhone("GT", " 2222 3333 ")).toBe("+502 2222 3333");
  });
  it("respeta un número que ya trae + y deja vacío lo vacío", () => {
    expect(joinPhone("MX", "+1 310 555 0100")).toBe("+1 310 555 0100");
    expect(joinPhone("MX", "  ")).toBe("");
  });
  it("país desconocido usa EE. UU.", () => {
    expect(joinPhone("ZZ", "555 0100")).toBe("+1 555 0100");
  });
  it("separa la lada para editar", () => {
    expect(splitPhone("+52 55 1234 5678")).toEqual({ iso: "MX", number: "55 1234 5678" });
    expect(splitPhone("+502 2222 3333")).toEqual({ iso: "GT", number: "2222 3333" });
    expect(splitPhone("310-555-0100")).toEqual({ iso: "US", number: "310-555-0100" });
  });
});

describe("envío en el idioma del cliente", () => {
  it("traduce los envíos rápidos guardados en otro idioma", () => {
    expect(localizeShippingMethod("Envío por cotizar", "en")).toBe("Shipping to be quoted");
    expect(localizeShippingMethod("Shipping to be quoted", "es")).toBe("Envío por cotizar");
    expect(localizeShippingMethod("Recoger en Gardena, CA", "en")).toBe("Pickup in Gardena, CA");
  });
  it("deja igual lo escrito a mano", () => {
    expect(localizeShippingMethod("Flete con FedEx", "en")).toBe("Flete con FedEx");
    expect(localizeShippingMethod("", "en")).toBe("");
  });
});

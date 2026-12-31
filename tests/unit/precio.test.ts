import { describe, expect, it } from "vitest";
import { calcularPrecio, formatoUsd, subtotalUsd } from "@/lib/precio";

describe("precio público", () => {
  it("de US$3,000 en adelante descuenta US$30", () => {
    expect(calcularPrecio(3585)).toEqual({ lista: 3585, final: 3555, descuento: 30 });
    expect(calcularPrecio(3000)).toEqual({ lista: 3000, final: 2970, descuento: 30 });
    expect(calcularPrecio(10035)).toEqual({ lista: 10035, final: 10005, descuento: 30 });
  });

  it("abajo de US$3,000 queda el precio de lista", () => {
    expect(calcularPrecio(2999.99)).toEqual({ lista: 2999.99, final: 2999.99, descuento: 0 });
    expect(calcularPrecio(925)).toEqual({ lista: 925, final: 925, descuento: 0 });
  });

  it("sin precio no hay nada que mostrar", () => {
    expect(calcularPrecio(null)).toBeNull();
    expect(calcularPrecio(undefined)).toBeNull();
    expect(calcularPrecio(0)).toBeNull();
    expect(calcularPrecio(Number.NaN)).toBeNull();
  });

  it("subtotal: suma con descuento y cuenta aparte lo que se cotiza", () => {
    expect(subtotalUsd([{ price: 3585, qty: 2 }, { price: 9.1, qty: 3 }, { price: null, qty: 4 }])).toEqual({ subtotal: 7137.3, sinPrecio: 4 });
    expect(subtotalUsd([])).toEqual({ subtotal: 0, sinPrecio: 0 });
  });

  it("formato en dólares, con centavos solo si los hay", () => {
    expect(formatoUsd(3555)).toBe("$3,555 USD");
    expect(formatoUsd(9.5)).toBe("$9.50 USD");
    expect(formatoUsd(10005)).toBe("$10,005 USD");
  });
});

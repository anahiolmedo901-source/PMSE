import { describe, expect, it } from "vitest";
import { amountIn, emptyPricing, formatMoney, hasAnyPrice, parsePricing, totalsFor, type Pricing } from "@/lib/cotizacion-precios";

const items = [
  { id: "a", qty: 2 },
  { id: "b", qty: 1 },
];

function pricing(over: Partial<Pricing> = {}): Pricing {
  return { ...emptyPricing(), ...over };
}

describe("totales de la cotización", () => {
  it("solo precios: subtotal = total, sin impuestos ni envío", () => {
    const p = pricing({ items: { a: { usd: 100, mxn: null }, b: { usd: 50.5, mxn: null } } });
    const t = totalsFor(p, items, "USD");
    expect(t.lines.a).toEqual({ unit: 100, total: 200 });
    expect(t.subtotal).toBe(250.5);
    expect(t.tax).toBeNull();
    expect(t.shipping).toBeNull();
    expect(t.total).toBe(250.5);
  });

  it("si falta un precio, el subtotal y el total quedan por confirmar", () => {
    const p = pricing({ items: { a: { usd: 100, mxn: null } } });
    const t = totalsFor(p, items, "USD");
    expect(t.missingPrices).toBe(1);
    expect(t.subtotal).toBeNull();
    expect(t.total).toBeNull();
  });

  it("impuestos por porcentaje se calculan aparte, después del descuento", () => {
    const p = pricing({
      items: { a: { usd: 100, mxn: null }, b: { usd: 100, mxn: null } },
      discount: { on: true, label: "", usd: 50, mxn: null },
      tax: { on: true, label: "", percent: 10, usd: null, mxn: null },
      shipping: { on: true, method: "Flete", note: "", usd: 25, mxn: null },
    });
    const t = totalsFor(p, items, "USD");
    expect(t.subtotal).toBe(300);
    expect(t.tax).toBe(25);
    expect(t.total).toBe(300 - 50 + 25 + 25);
  });

  it("extras desactivados no cuentan aunque tengan monto", () => {
    const p = pricing({
      items: { a: { usd: 10, mxn: null }, b: { usd: 10, mxn: null } },
      shipping: { on: false, method: "", note: "", usd: 99, mxn: null },
    });
    expect(totalsFor(p, items, "USD").total).toBe(30);
  });

  it("envío sin monto queda por confirmar sin romper el total", () => {
    const p = pricing({
      items: { a: { usd: 10, mxn: null }, b: { usd: 10, mxn: null } },
      shipping: { on: true, method: "Envío a México", note: "", usd: null, mxn: null },
    });
    const t = totalsFor(p, items, "USD");
    expect(t.shipping).toBeNull();
    expect(t.total).toBe(30);
  });

  it("en ambas monedas calcula la que falta con el tipo de cambio", () => {
    const p = pricing({ currency: "BOTH", rate: 18.5, items: { a: { usd: 100, mxn: null }, b: { usd: null, mxn: 370 } } });
    expect(amountIn(p.items.a, "MXN", p)).toBe(1850);
    expect(amountIn(p.items.b, "USD", p)).toBe(20);
    expect(totalsFor(p, items, "MXN").total).toBe(3700 + 370);
  });

  it("sin tipo de cambio no inventa la otra moneda", () => {
    const p = pricing({ currency: "BOTH", items: { a: { usd: 100, mxn: null } } });
    expect(amountIn(p.items.a, "MXN", p)).toBeNull();
  });
});

describe("lectura de lo guardado", () => {
  it("datos vacíos o rotos", () => {
    expect(parsePricing(null)).toBeNull();
    expect(parsePricing("{no es json")).toBeNull();
  });

  it("completa secciones que falten y descarta valores inválidos", () => {
    const p = parsePricing(JSON.stringify({ currency: "EUR", items: { a: { usd: -5, mxn: 10 } }, tax: { on: true } }));
    expect(p?.currency).toBe("USD");
    expect(p?.items.a).toEqual({ usd: null, mxn: 10 });
    expect(p?.tax.on).toBe(true);
    expect(p?.shipping.on).toBe(false);
    expect(hasAnyPrice(p)).toBe(true);
  });
});

it("formato de dinero", () => {
  expect(formatMoney(1234.5, "USD", "en")).toBe("$1,234.50 USD");
  expect(formatMoney(1234.5, "MXN", "es")).toBe("$1,234.50 MXN");
});

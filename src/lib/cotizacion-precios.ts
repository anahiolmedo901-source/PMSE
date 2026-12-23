import { z } from "zod";

/*
 * Precios que el equipo de ventas agrega a una cotización (panel → Cotizaciones → detalle).
 * Se guardan como JSON en quote_requests.pricing. Lo usan el formulario, el PDF y el correo.
 *
 * Por defecto solo se escribe el precio de cada artículo. Impuestos, envío y lo demás son
 * opcionales y siempre van aparte: nunca se suman dentro del precio.
 */

export const CURRENCY_MODES = ["USD", "MXN", "BOTH"] as const;
export type CurrencyMode = (typeof CURRENCY_MODES)[number];
export type Currency = "USD" | "MXN";

/** Envíos rápidos; el texto se puede cambiar a mano. */
export const SHIPPING_PRESETS = ["pickup", "local", "national", "mexico", "international", "tbd"] as const;

const money = z
  .number()
  .finite()
  .min(0)
  .max(99_999_999)
  .nullable()
  .catch(null);
const text = (max: number) => z.string().trim().max(max).catch("");
const amounts = { usd: money, mxn: money };

export const pricingSchema = z.object({
  currency: z.enum(CURRENCY_MODES).catch("USD"),
  /** Pesos por dólar, para calcular la otra moneda cuando se cotiza en ambas. */
  rate: z.number().finite().positive().max(1000).nullable().catch(null),
  /** Precio unitario por artículo de la cotización (clave = id de quote_items). */
  items: z.record(z.string().max(40), z.object(amounts)).catch({}),
  tax: z.object({ on: z.boolean().catch(false), label: text(80), percent: z.number().finite().min(0).max(100).nullable().catch(null), ...amounts }),
  shipping: z.object({ on: z.boolean().catch(false), method: text(160), note: text(300), ...amounts }),
  discount: z.object({ on: z.boolean().catch(false), label: text(80), ...amounts }),
  validity: z.object({ on: z.boolean().catch(false), value: text(120) }),
  leadTime: z.object({ on: z.boolean().catch(false), value: text(160) }),
  payment: z.object({ on: z.boolean().catch(false), value: text(300) }),
  notes: z.object({ on: z.boolean().catch(false), value: text(1500) }),
});
export type Pricing = z.infer<typeof pricingSchema>;

export function emptyPricing(): Pricing {
  return {
    currency: "USD",
    rate: null,
    items: {},
    tax: { on: false, label: "", percent: null, usd: null, mxn: null },
    shipping: { on: false, method: "", note: "", usd: null, mxn: null },
    discount: { on: false, label: "", usd: null, mxn: null },
    validity: { on: false, value: "" },
    leadTime: { on: false, value: "" },
    payment: { on: false, value: "" },
    notes: { on: false, value: "" },
  };
}

/** Lee lo guardado en la base; cualquier dato roto se cambia por su valor vacío. */
export function parsePricing(raw: unknown): Pricing | null {
  if (raw === null || raw === undefined || raw === "") return null;
  let value = raw;
  if (typeof raw === "string") {
    try {
      value = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  const base = emptyPricing();
  const v = (value ?? {}) as Record<string, unknown>;
  // Las secciones que falten toman su valor vacío antes de validar.
  const merged = Object.fromEntries(
    Object.entries(base).map(([k, def]) => [
      k,
      def && typeof def === "object" && !Array.isArray(def) && k !== "items" ? { ...def, ...((v[k] as object) ?? {}) } : (v[k] ?? def),
    ]),
  );
  const parsed = pricingSchema.safeParse(merged);
  return parsed.success ? parsed.data : null;
}

export const currenciesOf = (mode: CurrencyMode): Currency[] => (mode === "BOTH" ? ["USD", "MXN"] : [mode]);

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Monto en una moneda. Si no se escribió y se cotiza en ambas con tipo de cambio,
 * se calcula desde la otra moneda.
 */
export function amountIn(a: { usd: number | null; mxn: number | null }, cur: Currency, p: Pick<Pricing, "currency" | "rate">): number | null {
  const own = cur === "USD" ? a.usd : a.mxn;
  if (own !== null) return own;
  if (p.currency !== "BOTH" || !p.rate) return null;
  const other = cur === "USD" ? a.mxn : a.usd;
  if (other === null) return null;
  return round2(cur === "USD" ? other / p.rate : other * p.rate);
}

export interface LineTotal {
  unit: number | null;
  total: number | null;
}

export interface CurrencyTotals {
  currency: Currency;
  lines: Record<string, LineTotal>;
  /** null = falta el precio de algún artículo. */
  subtotal: number | null;
  missingPrices: number;
  discount: number | null;
  tax: number | null;
  shipping: number | null;
  /** Suma de todo lo que tiene monto. null si falta algún precio de artículo. */
  total: number | null;
}

/** Totales de una moneda. Descuento, impuestos y envío solo cuentan si están activados. */
export function totalsFor(p: Pricing, items: { id: string; qty: number }[], cur: Currency): CurrencyTotals {
  const lines: Record<string, LineTotal> = {};
  let subtotal = 0;
  let missingPrices = 0;
  for (const item of items) {
    const unit = amountIn(p.items[item.id] ?? { usd: null, mxn: null }, cur, p);
    const total = unit === null ? null : round2(unit * item.qty);
    lines[item.id] = { unit, total };
    if (total === null) missingPrices++;
    else subtotal += total;
  }
  const sub = missingPrices > 0 ? null : round2(subtotal);
  const discount = p.discount.on ? amountIn(p.discount, cur, p) : null;
  const base = sub === null ? null : Math.max(0, round2(sub - (discount ?? 0)));
  let tax: number | null = null;
  if (p.tax.on) {
    if (p.tax.percent !== null) tax = base === null ? null : round2((base * p.tax.percent) / 100);
    else tax = amountIn(p.tax, cur, p);
  }
  const shipping = p.shipping.on ? amountIn(p.shipping, cur, p) : null;
  const total = base === null ? null : round2(base + (tax ?? 0) + (shipping ?? 0));
  return { currency: cur, lines, subtotal: sub, missingPrices, discount, tax, shipping, total };
}

/** $1,234.50 USD / $1,234.50 MXN */
export function formatMoney(n: number, cur: Currency, lang: "es" | "en") {
  const num = new Intl.NumberFormat(lang === "es" ? "es-MX" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  return `$${num} ${cur}`;
}

/** ¿Tiene algún precio escrito? (para saber si el PDF ya puede mostrar montos). */
export function hasAnyPrice(p: Pricing | null): boolean {
  return Boolean(p && Object.values(p.items).some((a) => a.usd !== null || a.mxn !== null));
}

/** Textos que comparten el PDF y el correo, en el idioma del cliente. */
export const PRICING_TEXT = {
  es: {
    quote: "Cotización",
    folio: "Folio",
    date: "Fecha",
    client: "Cliente",
    company: "Empresa",
    contact: "Contacto",
    email: "Correo",
    phone: "Teléfono",
    item: "Descripción",
    qty: "Cant.",
    unit: "Precio unit.",
    amount: "Importe",
    subtotal: "Subtotal",
    discount: "Descuento",
    tax: "Impuestos",
    shipping: "Envío",
    total: "Total",
    pending: "Por confirmar",
    rate: "Tipo de cambio",
    validity: "Vigencia",
    leadTime: "Tiempo de entrega",
    payment: "Condiciones de pago",
    notes: "Notas",
    extrasApart: "Los precios no incluyen impuestos, envío ni otros cargos; se confirman por separado.",
    taxApart: "Los impuestos se indican aparte y no están incluidos en los precios.",
    shippingApart: "El envío se confirma por separado.",
    missing: "Precio por confirmar en {n} artículo(s).",
    page: "Página {n} de {total}",
    shippingPresets: {
      pickup: "Recoger en Gardena, CA",
      local: "Entrega local (sur de California)",
      national: "Envío nacional (EE. UU.)",
      mexico: "Envío a México",
      international: "Envío internacional",
      tbd: "Envío por cotizar",
    } as Record<(typeof SHIPPING_PRESETS)[number], string>,
  },
  en: {
    quote: "Quote",
    folio: "Quote no.",
    date: "Date",
    client: "Customer",
    company: "Company",
    contact: "Contact",
    email: "Email",
    phone: "Phone",
    item: "Description",
    qty: "Qty",
    unit: "Unit price",
    amount: "Amount",
    subtotal: "Subtotal",
    discount: "Discount",
    tax: "Taxes",
    shipping: "Shipping",
    total: "Total",
    pending: "To be confirmed",
    rate: "Exchange rate",
    validity: "Valid until",
    leadTime: "Lead time",
    payment: "Payment terms",
    notes: "Notes",
    extrasApart: "Prices do not include taxes, shipping or other charges; these are confirmed separately.",
    taxApart: "Taxes are listed separately and are not included in the prices.",
    shippingApart: "Shipping is confirmed separately.",
    missing: "Price to be confirmed for {n} item(s).",
    page: "Page {n} of {total}",
    shippingPresets: {
      pickup: "Pickup in Gardena, CA",
      local: "Local delivery (Southern California)",
      national: "Domestic shipping (USA)",
      mexico: "Shipping to Mexico",
      international: "International shipping",
      tbd: "Shipping to be quoted",
    } as Record<(typeof SHIPPING_PRESETS)[number], string>,
  },
};

/**
 * Si el envío es uno de los rápidos (en cualquier idioma), lo devuelve en el idioma del cliente.
 * Un texto escrito a mano se deja igual.
 */
export function localizeShippingMethod(method: string, lang: "es" | "en"): string {
  const m = method.trim().toLowerCase();
  if (!m) return method;
  const key = SHIPPING_PRESETS.find((k) => PRICING_TEXT.es.shippingPresets[k].toLowerCase() === m || PRICING_TEXT.en.shippingPresets[k].toLowerCase() === m);
  return key ? PRICING_TEXT[lang].shippingPresets[key] : method;
}

/*
 * Precio público en USD. Solo lo llevan los productos con precio de lista del fabricante
 * (por ahora, Gorlitz™); los demás se cotizan.
 * Regla de PMSE: los equipos de US$3,000 o más llevan US$30 de descuento sobre el precio de lista.
 * Sin dependencias del servidor: lo usan las tarjetas del catálogo (cliente) y las fichas.
 */

export const DESCUENTO_DESDE_USD = 3000;
export const DESCUENTO_USD = 30;

export interface Precio {
  /** Precio de lista del fabricante. */
  lista: number;
  /** Lo que paga el cliente. */
  final: number;
  /** Cuánto se descuenta (0 si no aplica). */
  descuento: number;
}

export function calcularPrecio(lista: number | null | undefined): Precio | null {
  if (lista == null || !Number.isFinite(lista) || lista <= 0) return null;
  const descuento = lista >= DESCUENTO_DESDE_USD ? DESCUENTO_USD : 0;
  return { lista, final: Math.round((lista - descuento) * 100) / 100, descuento };
}

/** Suma de los equipos con precio público (con descuento) y cuántas piezas quedan por cotizar. */
export function subtotalUsd(items: { price: number | null | undefined; qty: number }[]): { subtotal: number; sinPrecio: number } {
  let centavos = 0;
  let sinPrecio = 0;
  for (const { price, qty } of items) {
    const p = calcularPrecio(price);
    if (p) centavos += Math.round(p.final * 100) * qty;
    else sinPrecio += qty;
  }
  return { subtotal: centavos / 100, sinPrecio };
}

/** "$3,555 USD" o "$9.50 USD" (los centavos solo si los hay). */
export function formatoUsd(valor: number): string {
  const conCentavos = Math.round(valor * 100) % 100 !== 0;
  const n = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: conCentavos ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(valor);
  return `$${n} USD`;
}

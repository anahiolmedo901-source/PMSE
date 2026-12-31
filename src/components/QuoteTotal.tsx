import type { Dictionary } from "@/i18n/dictionaries";
import { calcularPrecio, formatoUsd, subtotalUsd } from "@/lib/precio";

type Texts = Pick<Dictionary, "cart">;

/** Importe de un renglón de la lista, o «Por cotizar» si el equipo no tiene precio público. */
export function LinePrice({ price, qty, t }: { price: number | null | undefined; qty: number; t: Texts }) {
  const p = calcularPrecio(price);
  if (!p) return <span className="font-body text-label-sm text-on-surface-variant">{t.cart.toQuote}</span>;
  return (
    <span className="font-mono text-mono-md tabular-nums">
      {formatoUsd(p.final * qty)}
      {qty > 1 && (
        <span className="text-on-surface-variant">
          {" "}
          ({formatoUsd(p.final)} {t.cart.each})
        </span>
      )}
    </span>
  );
}

/** Subtotal estimado de los equipos con precio público; los demás se cuentan como «por cotizar». */
export function QuoteTotal({ items, t }: { items: { price: number | null | undefined; qty: number }[]; t: Texts }) {
  const { subtotal, sinPrecio } = subtotalUsd(items);
  if (subtotal === 0) return null;
  return (
    <div className="flex flex-col gap-1">
      <p className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-body text-label-lg">{t.cart.subtotal}</span>
        <span className="font-mono text-title-md tabular-nums">{formatoUsd(subtotal)}</span>
      </p>
      {sinPrecio > 0 && (
        <p className="font-body text-label-sm text-on-surface-variant">
          + {sinPrecio} {sinPrecio === 1 ? t.cart.unit : t.cart.units} {t.cart.toQuote.toLowerCase()}
        </p>
      )}
      <p className="font-body text-label-sm text-on-surface-variant">{t.cart.subtotalNote}</p>
    </div>
  );
}

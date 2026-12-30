import type { Dictionary } from "@/i18n/dictionaries";
import { calcularPrecio, formatoUsd } from "@/lib/precio";

interface Props {
  price: number | null | undefined;
  t: Pick<Dictionary["product"], "price" | "listPrice" | "youSave" | "priceNote">;
  /** "card" = renglón compacto de la tarjeta; "full" = bloque de la ficha con la nota de impuestos. */
  variant?: "card" | "full";
}

/** Precio con descuento (si aplica). Sin precio no se muestra nada: el producto se cotiza. */
export function PriceTag({ price, t, variant = "card" }: Props) {
  const p = calcularPrecio(price);
  if (!p) return null;
  const full = variant === "full";
  return (
    <div className={full ? "flex flex-col gap-1 border-y border-outline-variant py-gutter-md" : "flex flex-col"}>
      <span className="sr-only">{t.price}: </span>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span className={`font-mono tabular-nums text-on-surface ${full ? "text-headline-md" : "text-title-lg"}`}>{formatoUsd(p.final)}</span>
        {p.descuento > 0 && (
          <>
            <span className="font-mono text-mono-md tabular-nums text-on-surface-variant line-through">
              <span className="sr-only">{t.listPrice}: </span>
              {formatoUsd(p.lista)}
            </span>
            <span className="rounded bg-secondary px-1.5 py-0.5 font-body text-label-sm uppercase text-on-secondary">
              {t.youSave} {formatoUsd(p.descuento)}
            </span>
          </>
        )}
      </div>
      {full && <p className="font-body text-label-sm text-on-surface-variant">{t.priceNote}</p>}
    </div>
  );
}

"use client";

import { usePathname } from "next/navigation";
import type { Dictionary } from "@/i18n/dictionaries";
import { openCart } from "@/lib/cart-events";
import { useCart } from "./Cart";
import { Icon } from "./Icon";

interface Props {
  t: Pick<Dictionary, "cart">;
}

/** Nombre accesible = texto visible + unidad («Mi cotización 2 equipos»), igual que el botón del encabezado. */
function Count({ count, t, className }: { count: number; t: Props["t"]; className: string }) {
  return (
    <span className={className}>
      {count}
      <span className="sr-only"> {count === 1 ? t.cart.unit : t.cart.units}</span>
    </span>
  );
}

/** Botón «Mi cotización» de la barra fija inferior en celular. */
export function CartBarButton({ t }: Props) {
  const { count } = useCart();
  return (
    <button
      type="button"
      onClick={openCart}
      aria-haspopup="dialog"
      className="inline-flex items-center justify-center gap-2 rounded bg-secondary py-3 font-body text-label-sm uppercase text-on-secondary"
    >
      <Icon name="cart" className="size-4" />
      {t.cart.button}
      <Count
        count={count}
        t={t}
        className="min-w-5 rounded-sm bg-pure-black px-1.5 text-center font-mono text-mono-md tabular-nums text-secondary"
      />
    </button>
  );
}

/**
 * Botón redondo flotante en computadora; solo aparece cuando la lista tiene equipos.
 * En la página de cotización no hace falta (la lista está a la vista) y taparía «Enviar solicitud».
 */
export function CartFloatingButton({ t }: Props) {
  const { count } = useCart();
  const pathname = usePathname();
  if (count === 0 || /^\/(es\/cotizacion|en\/quote)$/.test(pathname)) return null;
  return (
    <button
      type="button"
      onClick={openCart}
      aria-haspopup="dialog"
      className="fixed right-6 bottom-6 z-30 hidden size-16 items-center justify-center rounded-full bg-secondary text-on-secondary shadow-lg ring-2 ring-carbon-deep/10 transition-colors duration-150 hover:bg-secondary-hover md:flex"
    >
      <Icon name="cart" className="size-7" />
      <span className="sr-only">{t.cart.button}</span>
      <Count
        count={count}
        t={t}
        className="absolute -top-1 -right-1 min-w-6 rounded-full bg-pure-black px-1.5 py-0.5 text-center font-mono text-mono-md tabular-nums text-secondary"
      />
    </button>
  );
}

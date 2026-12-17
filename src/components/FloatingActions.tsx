import type { Dictionary } from "@/i18n/dictionaries";
import { site, telHref } from "@/lib/site";
import type { CartProduct } from "./Cart";
import { CartBarButton, CartFloatingButton } from "./CartShortcut";
import { Icon } from "./Icon";

interface Props {
  t: Pick<Dictionary, "floating" | "cart">;
  cartProducts: CartProduct[];
}

/**
 * Accesos fijos: en celular, barra inferior con Llamar y Carrito;
 * en computadora, botón redondo del carrito cuando tiene equipos.
 */
export function FloatingActions({ t, cartProducts }: Props) {
  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 gap-2 border-t border-graphite bg-carbon-deep p-2 md:hidden">
        <a
          href={telHref(site.phoneOffice)}
          className="inline-flex items-center justify-center gap-2 rounded border border-ash py-3 font-body text-label-sm uppercase text-on-carbony"
        >
          <Icon name="phone" className="size-4" />
          {t.floating.call}
        </a>
        <CartBarButton products={cartProducts} t={t} />
      </div>
      <CartFloatingButton products={cartProducts} t={t} />
    </>
  );
}

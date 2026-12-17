/** Evento para abrir el carrito desde cualquier botón «Agregar al carrito». */
export const CART_OPEN_EVENT = "pmse:cart-open";

export function openCart() {
  window.dispatchEvent(new Event(CART_OPEN_EVENT));
}

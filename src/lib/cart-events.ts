/** Evento para abrir la lista «Mi cotización» desde los accesos fijos. */
export const CART_OPEN_EVENT = "pmse:cart-open";

export function openCart() {
  window.dispatchEvent(new Event(CART_OPEN_EVENT));
}

/** Evento al agregar un equipo: muestra el aviso «Agregado a tu cotización» con su nombre. */
export const CART_ADDED_EVENT = "pmse:cart-added";

export function notifyAdded(name: string) {
  window.dispatchEvent(new CustomEvent(CART_ADDED_EVENT, { detail: name }));
}

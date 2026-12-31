"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import type { Locale, Localized } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { CART_OPEN_EVENT } from "@/lib/cart-events";
import { quoteStore } from "@/lib/quote-store";
import { Icon } from "./Icon";
import { Photo } from "./Photo";
import { LinePrice, QuoteTotal } from "./QuoteTotal";
import { useQuoteItems } from "./useQuote";
import { localePath } from "@/i18n/rutas";

/** Lo mínimo de cada equipo para mostrarlo en el carrito. */
export interface CartProduct {
  slug: string;
  sku: string;
  image: string | null;
  /** Precio de lista público en USD; null = se cotiza. */
  price: number | null;
  name: Localized;
}

interface Props {
  lang: Locale;
  t: Pick<Dictionary, "cart" | "quote">;
}

/*
 * Nombres y fotos de los equipos: se piden a /api/carrito una sola vez, y solo si el carrito
 * tiene algo. Así las páginas no cargan el catálogo entero (cientos de productos) para nada.
 */
let cartProducts: CartProduct[] | null = null;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function loadCartProducts() {
  if (cartProducts || loading) return;
  loading = fetch("/api/carrito?v=2")
    .then((r) => (r.ok ? (r.json() as Promise<CartProduct[]>) : Promise.reject(new Error(String(r.status)))))
    .then((list) => {
      cartProducts = list;
      listeners.forEach((l) => l());
    })
    // Si falla (sin conexión), se vuelve a intentar la próxima vez; mientras, se cuenta lo guardado.
    .catch(() => undefined)
    .finally(() => {
      loading = null;
    });
}

function subscribeCartProducts(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

/** Equipos del carrito que siguen publicados y la cantidad total. */
export function useCart() {
  const items = useQuoteItems();
  const products = useSyncExternalStore(subscribeCartProducts, () => cartProducts, () => null);
  const wanted = items.length > 0;
  useEffect(() => {
    if (wanted) loadCartProducts();
  }, [wanted]);
  if (!products) {
    // Todavía sin la lista: el número sale de lo guardado; la lista se muestra al llegar.
    return { known: [], count: items.reduce((sum, i) => sum + i.qty, 0), pending: wanted };
  }
  const known = items.flatMap((item) => {
    const product = products.find((p) => p.slug === item.slug);
    return product ? [{ ...item, product }] : [];
  });
  return { known, count: known.reduce((sum, i) => sum + i.qty, 0), pending: false };
}

/** Botón del carrito en el encabezado y panel lateral con los equipos elegidos. */
export function Cart({ lang, t }: Props) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const { known, count, pending } = useCart();

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(CART_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(CART_OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    // Al cerrar, el foco vuelve al botón que abrió el carrito (encabezado, barra móvil, botón flotante…).
    const opener = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    const button = opener ?? buttonRef.current;
    closeRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener("keydown", onKey);
      button?.focus();
    };
  }, [open]);

  const countLabel = `${count} ${count === 1 ? t.cart.unit : t.cart.units}`;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="relative inline-flex items-center gap-2 rounded bg-secondary px-3 py-1.5 font-body text-label-sm uppercase tracking-wider text-on-secondary transition-colors duration-150 hover:bg-secondary-hover md:px-4 md:py-2.5"
      >
        <Icon name="cart" className="size-5" />
        {/* Nombre accesible = texto visible + unidad: «Mi cotización 2 equipos». */}
        <span className="sr-only sm:not-sr-only md:sr-only lg:not-sr-only">{t.cart.button}</span>
        <span className="min-w-5 rounded-sm bg-pure-black px-1.5 text-center font-mono text-mono-md tabular-nums text-secondary">
          {count}
          <span className="sr-only"> {count === 1 ? t.cart.unit : t.cart.units}</span>
        </span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button type="button" tabIndex={-1} aria-hidden="true" className="flex-1 bg-pure-black/75" onClick={() => setOpen(false)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="flex h-dvh w-full max-w-md flex-col bg-surface text-on-surface shadow-xl"
          >
            <div className="flex items-center justify-between border-b-4 border-secondary bg-carbon-deep px-gutter-md py-gutter-sm text-on-carbony">
              <h2 id={titleId} className="font-display text-title-lg uppercase">
                {t.cart.title} <span className="font-mono text-mono-md text-secondary">({countLabel})</span>
              </h2>
              <button ref={closeRef} type="button" onClick={() => setOpen(false)} aria-label={t.cart.close} className="rounded p-1 hover:text-secondary">
                <Icon name="close" />
              </button>
            </div>

            {pending ? (
              <p role="status" className="flex-1 p-gutter-md font-body text-body-lg text-on-surface-variant">{t.cart.loading}</p>
            ) : known.length === 0 ? (
              <div className="flex flex-1 flex-col items-start gap-gutter-sm p-gutter-md">
                <p className="font-body text-body-lg text-on-surface-variant">{t.cart.empty}</p>
                <Link href={localePath(lang, `/catalogo`)} onClick={() => setOpen(false)} className="font-body text-label-lg uppercase text-primary underline-offset-4 hover:underline">
                  {t.cart.browse} →
                </Link>
              </div>
            ) : (
              <ul className="flex-1 divide-y divide-outline-variant overflow-y-auto px-gutter-md">
                {known.map(({ slug, qty, product }) => (
                  <li key={slug} className="flex gap-gutter-sm py-gutter-sm">
                    <Photo src={product.image} alt="" pendingLabel="" sizes="72px" className="h-16 w-18 shrink-0 rounded" />
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <Link
                        href={localePath(lang, `/catalogo/${slug}`)}
                        onClick={() => setOpen(false)}
                        className="font-body text-body-md font-medium leading-tight hover:text-primary"
                      >
                        {product.name[lang]}
                      </Link>
                      <span className="font-mono text-mono-md text-on-surface-variant">{product.sku}</span>
                      <LinePrice price={product.price} qty={qty} t={t} />
                      <div className="flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded border border-outline" role="group" aria-label={`${t.quote.quantity}: ${product.name[lang]}`}>
                          <button type="button" onClick={() => quoteStore.setQty(slug, qty - 1)} aria-label={t.quote.decrease} className="p-1.5 hover:text-primary">
                            <Icon name="minus" className="size-4" />
                          </button>
                          <span className="min-w-8 text-center font-mono text-mono-md tabular-nums" aria-live="polite">{qty}</span>
                          <button type="button" onClick={() => quoteStore.setQty(slug, qty + 1)} aria-label={t.quote.increase} className="p-1.5 hover:text-primary">
                            <Icon name="plus" className="size-4" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => quoteStore.remove(slug)}
                          aria-label={`${t.quote.remove}: ${product.name[lang]}`}
                          className="font-body text-label-sm uppercase text-on-surface-variant underline-offset-2 hover:text-error hover:underline"
                        >
                          {t.quote.remove}
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-col gap-gutter-sm border-t border-outline-variant p-gutter-md">
              <QuoteTotal items={known.map((k) => ({ price: k.product.price, qty: k.qty }))} t={t} />
              {known.length > 0 && <p className="font-body text-label-sm text-on-surface-variant">{t.cart.note}</p>}
              <Link
                href={localePath(lang, `/cotizacion`)}
                onClick={() => setOpen(false)}
                className="inline-flex items-center justify-center gap-2 rounded bg-secondary py-3.5 font-body text-label-lg uppercase tracking-wider text-on-secondary transition-colors duration-150 hover:bg-secondary-hover"
              >
                {t.cart.request}
                <Icon name="arrowForward" className="size-5" />
              </Link>
              <button type="button" onClick={() => setOpen(false)} className="py-2 font-body text-label-sm uppercase text-on-surface-variant hover:text-on-surface">
                {t.cart.keepBrowsing}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

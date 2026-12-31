"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localePath } from "@/i18n/rutas";
import { CART_ADDED_EVENT, CART_OPEN_EVENT } from "@/lib/cart-events";
import { Icon } from "./Icon";

/** Tiempo en pantalla; se detiene mientras el cursor o el foco están en el aviso. */
const VISIBLE_MS = 8000;

/**
 * Aviso pequeño al agregar un equipo: confirma sin tapar la página y deja elegir entre
 * cotizar ahora o seguir viendo. La lista completa se abre con el botón «Mi cotización».
 */
export function AddedNotice({ lang, t }: { lang: Locale; t: Pick<Dictionary, "cart"> }) {
  const [notice, setNotice] = useState<{ id: number; name: string } | null>(null);
  const [paused, setPaused] = useState(false);
  const nextId = useRef(1);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onAdded = (e: Event) => {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setNotice({ id: nextId.current++, name: (e as CustomEvent<string>).detail });
    };
    const onOpen = () => setNotice(null);
    window.addEventListener(CART_ADDED_EVENT, onAdded);
    window.addEventListener(CART_OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener(CART_ADDED_EVENT, onAdded);
      window.removeEventListener(CART_OPEN_EVENT, onOpen);
    };
  }, []);

  useEffect(() => {
    if (!notice || paused) return;
    const timer = setTimeout(() => setNotice(null), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [notice, paused]);

  const close = () => {
    setPaused(false);
    setNotice(null);
  };

  return (
    // En celular queda sobre la barra inferior; en computadora, sobre el botón redondo.
    <div className="pointer-events-none fixed inset-x-2 bottom-20 z-30 md:inset-x-auto md:right-6 md:bottom-28 md:w-96">
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        className={notice ? "pointer-events-auto rounded border border-outline-variant border-l-4 border-l-secondary bg-surface p-gutter-sm text-on-surface shadow-xl" : ""}
      >
        {/* La región de estado existe siempre para que el lector de pantalla anuncie cada cambio. */}
        <div role="status" aria-label={t.cart.noticeLabel}>
          {notice && (
            <div key={notice.id} className="flex items-start gap-2">
              <Icon name="check" className="mt-0.5 size-5 text-success" />
              <div className="min-w-0">
                <p className="font-body text-label-lg">{t.cart.added}</p>
                <p className="truncate font-body text-body-md text-on-surface-variant">{notice.name}</p>
              </div>
            </div>
          )}
        </div>
        {notice && (
          <div className="mt-gutter-sm grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                close();
                // El foco vuelve al botón del equipo, sin mover la página.
                opener.current?.focus({ preventScroll: true });
              }}
              className="rounded border border-outline py-2.5 font-body text-label-sm uppercase transition-colors duration-150 hover:border-primary"
            >
              {t.cart.keepBrowsing}
            </button>
            <Link
              href={localePath(lang, "/cotizacion")}
              onClick={close}
              className="rounded bg-secondary py-2.5 text-center font-body text-label-sm uppercase text-on-secondary transition-colors duration-150 hover:bg-secondary-hover"
            >
              {t.cart.quoteNow}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

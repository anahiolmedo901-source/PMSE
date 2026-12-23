"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/** Páginas con contadores que conviene tener al día aunque nadie toque nada. */
const LIVE = new Set(["/admin", "/admin/cotizaciones"]);

/*
 * Mantiene al día los datos del panel (contador de cotizaciones nuevas, número del menú, bandeja):
 * - al cambiar de sección o usar «Atrás» (el menú no se vuelve a pedir solo al navegar),
 * - al volver a la pestaña del panel,
 * - cada minuto en el resumen y la bandeja.
 * router.refresh() conserva lo que se está escribiendo en los formularios.
 */
export function PanelRefresh() {
  const router = useRouter();
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    router.refresh();
  }, [pathname, router]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible" && LIVE.has(window.location.pathname)) router.refresh();
    }, 60_000);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(timer);
    };
  }, [router]);

  return null;
}

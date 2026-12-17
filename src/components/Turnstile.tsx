"use client";

import { useEffect, useRef } from "react";
import type { Locale } from "@/i18n/config";

/*
 * Widget de Cloudflare Turnstile. Va dentro del <form>: Turnstile agrega un campo
 * oculto "cf-turnstile-response" con el token que el servidor verifica.
 * Sin NEXT_PUBLIC_TURNSTILE_SITE_KEY no se muestra nada.
 */

interface TurnstileApi {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

let scriptPromise: Promise<void> | null = null;
function loadScript() {
  if (window.turnstile) return Promise.resolve();
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SCRIPT_SRC;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptPromise = null;
      reject(new Error("turnstile"));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

export const turnstileEnabled = siteKey !== "";

/** Lee el token del formulario. */
export function turnstileToken(form: FormData) {
  const value = form.get("cf-turnstile-response");
  return typeof value === "string" && value ? value : undefined;
}

/** Pide un token nuevo (cada token sirve una sola vez). */
export function resetTurnstile(form: HTMLFormElement | null) {
  const id = form?.querySelector<HTMLElement>("[data-turnstile-id]")?.dataset.turnstileId;
  if (id) window.turnstile?.reset(id);
}

export function Turnstile({ lang }: { lang: Locale }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!turnstileEnabled) return;
    const el = ref.current;
    let id: string | undefined;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !el || !window.turnstile) return;
        id = window.turnstile.render(el, { sitekey: siteKey, language: lang, theme: "light", size: "flexible" });
        el.dataset.turnstileId = id;
      })
      .catch(() => {
        // Sin el script el servidor rechazará el envío y el formulario mostrará el aviso.
      });
    return () => {
      cancelled = true;
      if (id) window.turnstile?.remove(id);
    };
  }, [lang]);

  if (!turnstileEnabled) return null;
  return <div ref={ref} className="min-h-[65px]" />;
}

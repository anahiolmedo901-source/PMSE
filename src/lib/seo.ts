import type { Metadata } from "next";
import { locales, type Locale } from "@/i18n/config";
import { localePath } from "@/i18n/rutas";

/**
 * Canonical y versiones en otro idioma (hreflang) de una página.
 * `path` va sin idioma y con el nombre interno: "" para inicio, "/catalogo", "/catalogo/<slug>".
 * Cada idioma usa su propia dirección (/es/catalogo, /en/catalog).
 * x-default apunta al español, el idioma principal del negocio.
 */
export function alternatesFor(path: string, lang: Locale): Metadata["alternates"] {
  return {
    canonical: localePath(lang, path),
    languages: {
      ...Object.fromEntries(locales.map((l) => [l, localePath(l, path)])),
      "x-default": localePath("es", path),
    },
  };
}

/** Open Graph con el idioma correcto. */
export function openGraphFor(lang: Locale, title: string, description: string, path: string): Metadata["openGraph"] {
  return {
    title,
    description,
    url: localePath(lang, path),
    siteName: "Plumber Municipal Sewer Equipment, Inc.",
    locale: lang === "es" ? "es_US" : "en_US",
    alternateLocale: lang === "es" ? "en_US" : "es_US",
    type: "website",
    images: [{ url: "/brand/pmse-logo.png", width: 2400, height: 907, alt: "PMSE" }],
  };
}

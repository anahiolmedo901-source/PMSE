import type { Locale } from "./config";

/*
 * Direcciones en el idioma de cada página: /es/catalogo y /en/catalog.
 * Las carpetas del proyecto se quedan en español (src/app/[lang]/catalogo); el proxy
 * convierte la dirección en inglés a la carpeta y manda las mezcladas (/en/catalogo)
 * a la correcta con una redirección permanente.
 */

export const PAGES = {
  catalogo: { es: "catalogo", en: "catalog" },
  servicios: { es: "servicios", en: "services" },
  cotizacion: { es: "cotizacion", en: "quote" },
  contacto: { es: "contacto", en: "contact" },
  privacidad: { es: "privacidad", en: "privacy" },
} as const satisfies Record<string, Record<Locale, string>>;

type PageKey = keyof typeof PAGES;

/** Segmento (en cualquier idioma) → página interna. */
const BY_SEGMENT = new Map<string, PageKey>(
  Object.entries(PAGES).flatMap(([key, names]) => Object.values(names).map((seg) => [seg, key as PageKey] as const)),
);

/**
 * Dirección visible para un idioma. `path` va sin idioma y con los nombres internos:
 * "" (inicio), "/catalogo", "/catalogo/<slug>", "/catalogo#vactor".
 */
export function localePath(lang: Locale, path = ""): string {
  const m = /^\/([^/?#]+)(.*)$/.exec(path);
  if (!m) return `/${lang}${path}`;
  const page = BY_SEGMENT.get(m[1]);
  return `/${lang}/${page ? PAGES[page][lang] : m[1]}${m[2]}`;
}

/** Separa "/en/catalog/x" en idioma, página interna y el resto. */
function parse(pathname: string) {
  const m = /^\/(es|en)\/([^/]+)(.*)$/.exec(pathname);
  if (!m) return null;
  const page = BY_SEGMENT.get(m[2]);
  if (!page) return null;
  return { lang: m[1] as Locale, segment: m[2], page, rest: m[3] };
}

/** Si la página está con el nombre del otro idioma (/en/catalogo), su dirección correcta; si no, null. */
export function correctedPath(pathname: string): string | null {
  const p = parse(pathname);
  if (!p || PAGES[p.page][p.lang] === p.segment) return null;
  return `/${p.lang}/${PAGES[p.page][p.lang]}${p.rest}`;
}

/** Carpeta interna para una dirección visible (/en/catalog/x → /en/catalogo/x); null si es la misma. */
export function internalPath(pathname: string): string | null {
  const p = parse(pathname);
  if (!p || p.segment === p.page) return null;
  return `/${p.lang}/${p.page}${p.rest}`;
}

/** La misma página en el otro idioma: /es/catalogo/x → /en/catalog/x. */
export function switchLocale(pathname: string, target: Locale): string {
  const m = /^\/(es|en)(\/[^/]+)?(.*)$/.exec(pathname);
  if (!m) return `/${target}`;
  if (!m[2]) return `/${target}${m[3]}`;
  return localePath(target, `${m[2]}${m[3]}`);
}

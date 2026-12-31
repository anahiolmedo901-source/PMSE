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
  marcas: { es: "marcas", en: "brands" },
  categorias: { es: "categorias", en: "categories" },
} as const satisfies Record<string, Record<Locale, string>>;

type PageKey = keyof typeof PAGES;

/**
 * Dirección de cada categoría (id → nombre en la URL). Es fija aunque el nombre se cambie en el
 * panel, para no romper enlaces. Una categoría sin nombre aquí usa su id.
 */
const CATEGORY_SLUGS: Record<string, Record<Locale, string>> = {
  desasolve: { es: "maquinaria-para-desasolvar-drenajes", en: "sewer-jetters" },
  alcantarillado: { es: "camaras-de-inspeccion", en: "sewer-inspection-cameras" },
  vactor: { es: "camiones-combinados", en: "combination-sewer-trucks" },
  "succion-cono": { es: "succion-e-hidroexcavacion", en: "vacuum-hydro-excavation" },
  herramientas: { es: "herramientas-para-pozos", en: "manhole-tools" },
  varillado: { es: "equipo-de-varillado", en: "sewer-rodding-equipment" },
  boquillas: { es: "boquillas-para-hidrolavado", en: "sewer-jetter-nozzles" },
  accesorios: { es: "mangueras-y-accesorios", en: "jetter-hose-accessories" },
  destapadoras: { es: "destapadoras-de-drenaje", en: "drain-cleaning-machines" },
  cables: { es: "cables-para-destapadora", en: "drain-cables" },
};
const CATEGORY_BY_SLUG = new Map(Object.entries(CATEGORY_SLUGS).flatMap(([id, names]) => Object.values(names).map((slug) => [slug, id] as const)));

/** Nombre en la URL (en cualquier idioma) → id de la categoría. */
export const categoryIdOf = (slug: string) => CATEGORY_BY_SLUG.get(slug) ?? slug;
/** ¿Es una categoría con dirección propia? (en cualquier idioma) */
export const isCategorySlug = (slug: string) => CATEGORY_BY_SLUG.has(slug);
export const categorySlug = (id: string, lang: Locale) => CATEGORY_SLUGS[id]?.[lang] ?? id;

const PAGE_WORD: Record<Locale, string> = { es: "pagina", en: "page" };

/** Traduce lo que sigue a la página: la categoría y «/pagina/2» (/page/2 en inglés). */
function translateRest(page: PageKey, rest: string, lang: Locale): string {
  let out = rest;
  if (page === "categorias") out = out.replace(/^\/([^/?#]+)/, (_, slug: string) => `/${categorySlug(categoryIdOf(slug), lang)}`);
  if (page === "categorias" || page === "marcas" || page === "catalogo") out = out.replace(/\/(?:pagina|page)\/(\d+)(?=\/?(?:$|[?#]))/, `/${PAGE_WORD[lang]}/$1`);
  return out;
}

/** Segmento (en cualquier idioma) → página interna. */
const BY_SEGMENT = new Map<string, PageKey>(
  Object.entries(PAGES).flatMap(([key, names]) => Object.values(names).map((seg) => [seg, key as PageKey] as const)),
);

/**
 * Dirección visible para un idioma. `path` va sin idioma y con los nombres internos:
 * "" (inicio), "/catalogo", "/catalogo/<slug>", "/catalogo#vactor",
 * "/marcas/<id>", "/categorias/<id>", "/catalogo/pagina/2".
 */
export function localePath(lang: Locale, path = ""): string {
  const m = /^\/([^/?#]+)(.*)$/.exec(path);
  if (!m) return `/${lang}${path}`;
  const page = BY_SEGMENT.get(m[1]);
  return page ? `/${lang}/${PAGES[page][lang]}${translateRest(page, m[2], lang)}` : `/${lang}/${m[1]}${m[2]}`;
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
  if (!p) return null;
  const right = localePath(p.lang, `/${p.page}${p.rest}`);
  return right === pathname ? null : right;
}

/** Carpeta interna para una dirección visible (/en/catalog/x → /en/catalogo/x); null si es la misma. */
export function internalPath(pathname: string): string | null {
  const p = parse(pathname);
  if (!p) return null;
  const internal = `/${p.lang}/${p.page}${translateRest(p.page, p.rest, "es")}`;
  return internal === pathname ? null : internal;
}

/** La misma página en el otro idioma: /es/catalogo/x → /en/catalog/x. */
export function switchLocale(pathname: string, target: Locale): string {
  const m = /^\/(es|en)(\/[^/]+)?(.*)$/.exec(pathname);
  if (!m) return `/${target}`;
  if (!m[2]) return `/${target}${m[3]}`;
  return localePath(target, `${m[2]}${m[3]}`);
}

import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, locales } from "@/i18n/config";
import { correctedPath, internalPath, isCategorySlug } from "@/i18n/rutas";
import { getDictionary } from "@/i18n/dictionaries";
import { products as localProducts } from "@/data/catalog";
import { SESSION_COOKIE } from "@/lib/admin/roles";
import { mysqlPublishedSlugs } from "@/lib/db/catalogo-mysql";
import { isMysqlConfigured } from "@/lib/db/mysql";
import { createSlugChecker } from "@/lib/slugs-publicados";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/supabase/config";
import { site } from "@/lib/site";

/** Dominio principal (sin www) para mandar www.dominio a una sola dirección. */
const SITE_HOST = new URL(site.url).host;

/** Equipos publicados (con la clave pública, RLS solo deja ver los publicados). */
const isPublished = createSlugChecker(async () => {
  if (isMysqlConfigured) return mysqlPublishedSlugs();
  if (!isSupabaseConfigured) return localProducts.map((p) => p.slug);
  const res = await fetch(`${supabaseUrl}/rest/v1/products?select=slug`, {
    headers: { apikey: supabaseAnonKey },
    signal: AbortSignal.timeout(3_000),
  });
  if (!res.ok) throw new Error(`catálogo ${res.status}`);
  return ((await res.json()) as { slug: string }[]).map((p) => p.slug);
});

/** Marcas y categorías con página propia (/es/marcas/gorlitz, /es/categorias/…). */
const BRAND_IDS = new Set(getDictionary("es").brands.items.map((b) => b.id));
const LISTING_PATH = /^\/(es|en)\/(marcas|categorias)\/([^/]+)/;
/** La página 1 es el listado mismo: una sola dirección. */
const FIRST_PAGE = /\/(?:pagina|page)\/0*1\/?$/;

const PRODUCT_PATH = /^\/(es|en)\/catalogo\/([^/]+)\/?$/;

/** Una dirección mal escrita (por ejemplo %E0) cuenta como equipo inexistente: 404, no error 500. */
function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return "";
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // www.dominio → dominio, con redirección permanente: Google cuenta una sola versión del sitio.
  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "").split(",")[0].trim().toLowerCase();
  if (host === `www.${SITE_HOST}`) {
    return NextResponse.redirect(`${site.url}${pathname}${request.nextUrl.search}`, 301);
  }
  // Dirección con caracteres mal codificados (%E0…): no existe. Sin esto, el servidor
  // de Node responde error 500 al intentar leerla.
  if (!safeDecode(pathname)) return new NextResponse("No encontrada", { status: 404 });
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return adminProxy(request);
  // Catálogo para PDF: ya trae el idioma al final (/imprimir/es).
  if (pathname.startsWith("/imprimir/")) return;

  // Página con el nombre del otro idioma (/en/catalogo, /es/catalog): a su dirección correcta.
  const corrected = correctedPath(pathname);
  if (corrected) return redirectTo(request, corrected, true);
  if (FIRST_PAGE.test(pathname)) return redirectTo(request, pathname.replace(FIRST_PAGE, ""), true);
  // Dirección en inglés (/en/catalog/x): se sirve desde la carpeta en español.
  const internal = internalPath(pathname);

  // Si la URL no trae idioma (/catalogo), manda a /es/... o /en/... según el navegador.
  // Ficha de un equipo que no existe: 404 real. La ficha se envía en partes y, una vez
  // empezada, ya no podría cambiar el código de respuesta.
  const product = PRODUCT_PATH.exec(internal ?? pathname);
  const listing = LISTING_PATH.exec(internal ?? pathname);
  const unknownListing = listing && !(listing[2] === "marcas" ? BRAND_IDS.has(listing[3]) : isCategorySlug(listing[3]));
  if ((product && !(await isPublished(safeDecode(product[2])))) || unknownListing) {
    const url = request.nextUrl.clone();
    url.pathname = `/${(product ?? listing)![1]}/no-encontrado`;
    return NextResponse.rewrite(url, { status: 404 });
  }

  if (internal) {
    const url = request.nextUrl.clone();
    url.pathname = internal;
    return NextResponse.rewrite(url);
  }

  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLocale) return;

  const accept = request.headers.get("accept-language")?.toLowerCase() ?? "";
  const preferred = accept.split(",").map((part) => part.trim().slice(0, 2));
  const locale = preferred.find((l) => (locales as readonly string[]).includes(l)) ?? defaultLocale;

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  url.pathname = correctedPath(url.pathname) ?? url.pathname;
  return NextResponse.redirect(url);
}

/**
 * Panel: sin cookie de sesión → al login. Si la cookie existe, cada página revisa
 * en la base que la sesión siga vigente y que el rol alcance (requireRole).
 */
function adminProxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublic = pathname === "/admin/login" || pathname.startsWith("/admin/auth/");
  const hasSession = isMysqlConfigured && Boolean(request.cookies.get(SESSION_COOKIE)?.value);
  if (!hasSession && !isPublic) return redirectTo(request, "/admin/login");

  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

function redirectTo(request: NextRequest, pathname: string, permanent = false) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  // Al corregir el idioma de la dirección se conservan los parámetros (?q=…).
  if (!permanent) url.search = "";
  return NextResponse.redirect(url, permanent ? 308 : 307);
}

export const config = {
  matcher: ["/((?!api|_next|brand|catalogo-fotos|fotos/|icon|favicon|robots.txt|sitemap.xml).*)"],
};

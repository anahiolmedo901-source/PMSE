import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, locales } from "@/i18n/config";
import { correctedPath, internalPath } from "@/i18n/rutas";
import { products as localProducts } from "@/data/catalog";
import { createSlugChecker } from "@/lib/slugs-publicados";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/supabase/config";

/** Equipos publicados (con la clave pública, RLS solo deja ver los publicados). */
const isPublished = createSlugChecker(async () => {
  if (!isSupabaseConfigured) return localProducts.map((p) => p.slug);
  const res = await fetch(`${supabaseUrl}/rest/v1/products?select=slug`, {
    headers: { apikey: supabaseAnonKey },
    signal: AbortSignal.timeout(3_000),
  });
  if (!res.ok) throw new Error(`catálogo ${res.status}`);
  return ((await res.json()) as { slug: string }[]).map((p) => p.slug);
});

const PRODUCT_PATH = /^\/(es|en)\/catalogo\/([^/]+)\/?$/;

/** Una dirección mal escrita (por ejemplo %E0) cuenta como inexistente: 404, no error 500. */
function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return "";
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // Dirección con caracteres mal codificados (%E0…): no existe.
  if (!safeDecode(pathname)) return new NextResponse("No encontrada", { status: 404 });
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return adminProxy(request);

  // Página con el nombre del otro idioma (/en/catalogo, /es/catalog): a su dirección correcta.
  const corrected = correctedPath(pathname);
  if (corrected) return redirectTo(request, corrected, true);
  // Dirección en inglés (/en/catalog/x): se sirve desde la carpeta en español.
  const internal = internalPath(pathname);

  // Si la URL no trae idioma (/catalogo), manda a /es/... o /en/... según el navegador.
  // Ficha de un equipo que no existe: 404 real. La ficha se envía en partes y, una vez
  // empezada, ya no podría cambiar el código de respuesta.
  const product = PRODUCT_PATH.exec(internal ?? pathname);
  if (product && !(await isPublished(safeDecode(product[2])))) {
    const url = request.nextUrl.clone();
    url.pathname = `/${product[1]}/no-encontrado`;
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

/** Panel: renueva la sesión de Supabase y manda al login a quien no la tiene. */
async function adminProxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublic = pathname === "/admin/login" || pathname.startsWith("/admin/auth/");
  if (!isSupabaseConfigured) return isPublic ? NextResponse.next() : redirectTo(request, "/admin/login");

  let response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
      },
    },
  });

  const { data } = await supabase.auth.getUser();
  if (!data.user && !isPublic) return redirectTo(request, "/admin/login");
  if (data.user && pathname === "/admin/login" && !request.nextUrl.searchParams.has("error")) {
    const to = redirectTo(request, "/admin");
    for (const cookie of response.cookies.getAll()) to.cookies.set(cookie);
    return to;
  }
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
  matcher: ["/((?!api|_next|brand|catalogo-fotos|icon|favicon|robots.txt|sitemap.xml).*)"],
};

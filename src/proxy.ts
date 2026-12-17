import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, locales } from "@/i18n/config";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "@/lib/supabase/config";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return adminProxy(request);

  // Si la URL no trae idioma (/catalogo), manda a /es/... o /en/... según el navegador.
  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLocale) return;

  const accept = request.headers.get("accept-language")?.toLowerCase() ?? "";
  const preferred = accept.split(",").map((part) => part.trim().slice(0, 2));
  const locale = preferred.find((l) => (locales as readonly string[]).includes(l)) ?? defaultLocale;

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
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

function redirectTo(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!api|_next|brand|catalogo-fotos|icon|favicon|robots.txt|sitemap.xml).*)"],
};

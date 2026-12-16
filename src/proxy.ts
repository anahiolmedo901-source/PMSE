import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, locales } from "@/i18n/config";

/** Si la URL no trae idioma (/catalogo), manda a /es/... o /en/... según el navegador. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasLocale = locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLocale) return;

  const accept = request.headers.get("accept-language")?.toLowerCase() ?? "";
  const preferred = accept.split(",").map((part) => part.trim().slice(0, 2));
  const locale = preferred.find((l) => (locales as readonly string[]).includes(l)) ?? defaultLocale;

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!api|_next|brand|catalogo-fotos|icon|favicon|robots.txt|sitemap.xml).*)"],
};

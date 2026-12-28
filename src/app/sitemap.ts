import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { localePath } from "@/i18n/rutas";
import { listProductSlugs } from "@/lib/catalog";
import { site } from "@/lib/site";

/** /sitemap.xml: páginas públicas en los dos idiomas, con sus versiones hreflang. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await listProductSlugs();
  const paths = ["", "/catalogo", "/servicios", "/contacto", "/privacidad", ...slugs.map((s) => `/catalogo/${s}`)];

  return paths.flatMap((path) => {
    const languages = {
      ...Object.fromEntries(locales.map((l) => [l, `${site.url}${localePath(l, path)}`])),
      "x-default": `${site.url}${localePath("es", path)}`,
    };
    return locales.map((lang) => ({
      url: `${site.url}${localePath(lang, path)}`,
      changeFrequency: path.startsWith("/catalogo/") ? ("weekly" as const) : ("monthly" as const),
      priority: path === "" ? 1 : path === "/catalogo" ? 0.9 : 0.7,
      alternates: { languages },
    }));
  });
}

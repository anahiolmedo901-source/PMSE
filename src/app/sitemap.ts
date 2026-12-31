import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { localePath } from "@/i18n/rutas";
import { getDictionary } from "@/i18n/dictionaries";
import { listCategories, listProducts } from "@/lib/catalog";
import { marcaDe } from "@/lib/marca";
import { site } from "@/lib/site";

/** /sitemap.xml: páginas públicas en los dos idiomas, con sus versiones hreflang. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories] = await Promise.all([listProducts(), listCategories()]);
  // Solo marcas y categorías con productos (las demás responden 404).
  const items = getDictionary("es").brands.items;
  const brands = new Set(products.map((p) => marcaDe(p, items)));
  const used = new Set(products.map((p) => p.category));
  const listings = [
    ...items.filter((b) => brands.has(b.id)).map((b) => `/marcas/${b.id}`),
    ...categories.filter((c) => used.has(c.id)).map((c) => `/categorias/${c.id}`),
  ];
  const paths = ["", "/catalogo", ...listings, "/servicios", "/contacto", "/privacidad", ...products.map((p) => `/catalogo/${p.slug}`)];

  return paths.flatMap((path) => {
    const languages = {
      ...Object.fromEntries(locales.map((l) => [l, `${site.url}${localePath(l, path)}`])),
      "x-default": `${site.url}${localePath("es", path)}`,
    };
    return locales.map((lang) => ({
      url: `${site.url}${localePath(lang, path)}`,
      changeFrequency: path.startsWith("/catalogo/") ? ("weekly" as const) : ("monthly" as const),
      priority: path === "" ? 1 : path === "/catalogo" || listings.includes(path) ? 0.9 : 0.7,
      alternates: { languages },
    }));
  });
}

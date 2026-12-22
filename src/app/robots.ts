import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

/** /robots.txt: el panel, la API, la lista de cotización y el catálogo para PDF no se indexan. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/es/cotizacion", "/en/quote", "/en/cotizacion", "/imprimir/"] }],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}

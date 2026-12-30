import type { Locale } from "@/i18n/config";
import { localePath } from "@/i18n/rutas";
import { mapsUrl, site } from "@/lib/site";

/*
 * Datos estructurados (schema.org) para buscadores. Se escriben en la página con <JsonLd>.
 * Los datos salen de site.ts: si cambia la dirección o el teléfono, se actualizan aquí solos.
 */

/** Dirección completa (con dominio) de una página del sitio. */
export function absoluteUrl(path: string): string {
  return new URL(path, `${site.url}/`).toString();
}

export const BUSINESS_ID = `${site.url}/#negocio`;

/** El negocio: nombre, dirección, horario y contacto (para la ficha de Google). */
export function businessJsonLd(lang: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": BUSINESS_ID,
    name: site.company,
    alternateName: site.shortName,
    url: absoluteUrl(localePath(lang, "")),
    logo: absoluteUrl("/brand/pmse-logo.png"),
    image: absoluteUrl("/brand/pmse-logo.png"),
    telephone: `+1-${site.phoneOffice}`,
    email: site.email,
    hasMap: mapsUrl,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      addressLocality: site.address.city,
      addressRegion: site.address.region,
      postalCode: site.address.postalCode,
      addressCountry: "US",
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: site.openingHours.days,
      opens: site.openingHours.opens,
      closes: site.openingHours.closes,
    },
    knowsLanguage: ["es", "en"],
  };
}

/** El sitio y quién lo publica. */
export function websiteJsonLd(lang: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.company,
    alternateName: site.shortName,
    url: absoluteUrl(localePath(lang, "")),
    inLanguage: lang,
    publisher: { "@id": BUSINESS_ID },
  };
}

/** Servicios del taller (página /servicios), cada uno a nombre del negocio. */
export function servicesJsonLd(lang: Locale, services: { id: string; name: string; desc: string }[]) {
  const page = absoluteUrl(localePath(lang, "/servicios"));
  return {
    "@context": "https://schema.org",
    "@graph": services.map((s) => ({
      "@type": "Service",
      "@id": `${page}#${s.id}`,
      name: s.name,
      description: s.desc,
      url: `${page}#${s.id}`,
      inLanguage: lang,
      provider: { "@id": BUSINESS_ID },
      areaServed: { "@type": "City", name: site.address.city },
    })),
  };
}

/** Migas de pan: Inicio › Catálogo › Equipo. */
export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: absoluteUrl(it.path),
    })),
  };
}

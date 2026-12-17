import type { Localized } from "@/i18n/config";

/*
 * Datos de contacto (de la tarjeta de presentación).
 * En la fase del panel pasan a "Configuración global" para editarlos sin tocar código.
 */
export const site = {
  company: "Plumber Municipal Sewer Equipment, Inc.",
  shortName: "PMSE",
  /**
   * Dirección pública del sitio (canonical, sitemap, Open Graph).
   * NEXT_PUBLIC_SITE_URL cuando haya dominio; en Vercel, su dirección de producción.
   */
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
  ).replace(/\/$/, ""),
  phoneOffice: "310-400-7911",
  phoneMobile: "310-266-2904",
  email: "beto@pmsewerequipment.com",
  contactName: "Adalberto (Beto) Martin",
  address: {
    street: "330 W. Gardena Blvd",
    city: "Gardena",
    region: "CA",
    postalCode: "90248",
  },
  /** Horario de atención. Pendiente de confirmar: mientras sea null no se muestra. */
  hours: null as Localized | null,
};

export const addressLine = `${site.address.street}, ${site.address.city}, ${site.address.region} ${site.address.postalCode}`;

export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressLine)}`;

export function telHref(phone: string) {
  return `tel:+1${phone.replace(/\D/g, "")}`;
}

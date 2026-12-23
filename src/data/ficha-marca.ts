import type { Localized } from "@/i18n/config";
import type { CategoryId, Product, ProductText } from "./catalog";

/*
 * Ayuda para armar las fichas de las marcas que distribuye PMSE (Hathorn®, Red Dawg®, Copperhead™).
 * Las fotos viven en uploads/productos/<carpeta>/<slug>-<n>.webp (1600×900, fondo blanco),
 * igual que las de Max-Life™; la primera es la principal.
 */

export interface DatosFicha {
  slug: string;
  sku: string;
  category: CategoryId;
  /** Cuántas fotos tiene en uploads/productos/<carpeta>/. */
  fotos: number;
  kpis?: { pressure?: Localized; flow?: Localized; capacity?: Localized; format?: Localized };
  /** Línea de marca propia (por ejemplo, productos de otro fabricante dentro del catálogo). */
  marca?: Localized;
  es: ProductText;
  en: ProductText;
}

const vacio: Localized = { es: "", en: "" };

export function crearFicha(carpeta: string, marca: Localized) {
  return (d: DatosFicha): Product => {
    const linea = d.marca ?? marca;
    return {
      slug: d.slug,
      sku: d.sku,
      category: d.category,
      condition: "new",
      featured: false,
      kpis: {
        pressure: d.kpis?.pressure ?? vacio,
        flow: d.kpis?.flow ?? vacio,
        capacity: d.kpis?.capacity ?? vacio,
        format: d.kpis?.format ?? vacio,
      },
      images: Array.from({ length: d.fotos }, (_, i) => `productos/${carpeta}/${d.slug}-${i + 1}.webp`),
      es: { ...d.es, specs: [...d.es.specs, linea.es] },
      en: { ...d.en, specs: [...d.en.specs, linea.en] },
    };
  };
}

/** Mismo texto en los dos idiomas (medidas, modelos). */
export const igual = (s: string): Localized => ({ es: s, en: s });

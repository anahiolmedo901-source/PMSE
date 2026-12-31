import type { Locale, Localized } from "./config";

/*
 * Textos de las páginas de marca (/es/marcas/gorlitz) y de categoría (/es/categorias/...).
 * El título también es el <title> para buscadores. Una marca o categoría nueva sin texto aquí
 * usa su nombre y su descripción normal.
 */

const marcas: Record<string, Localized> = {
  "max-life": { es: "Herramientas Max-Life™ para drenaje", en: "Max-Life™ Sewer Cleaning Tools" },
  pipehunter: { es: "Jetters y camiones combinados PipeHunter™", en: "PipeHunter™ Jetters & Combination Trucks" },
  hathorn: { es: "Cámaras de inspección Hathorn®", en: "Hathorn® Sewer Inspection Cameras" },
  "red-dawg": { es: "Boquillas y accesorios Red Dawg®", en: "Red Dawg® Jetter Nozzles & Accessories" },
  copperhead: { es: "Boquillas Copperhead™ para colectores", en: "Copperhead™ Sewer Nozzles" },
  hotjet: { es: "Jetters HotJet USA® de agua caliente y fría", en: "HotJet USA® Hot & Cold Water Jetters" },
  gorlitz: { es: "Destapadoras, cables y herramientas Gorlitz™", en: "Gorlitz™ Drain Machines, Cables & Tools" },
};

const categorias: Record<string, Localized> = {
  desasolve: {
    es: "Jetters de remolque, de carrito y montados en camión, de agua fría o caliente, para limpiar drenajes y colectores con agua a presión.",
    en: "Trailer, cart and truck-mounted jetters, cold or hot water, to clean drains and sewer mains with high-pressure water.",
  },
  alcantarillado: {
    es: "Cámaras para revisar tuberías por dentro, carretes con Wi-Fi, localizadores y transmisores para ubicar fallas y obstrucciones.",
    en: "Cameras to inspect pipes from the inside, Wi-Fi reels, locators and transmitters to find damage and blockages.",
  },
  vactor: {
    es: "Unidades que juntan succión e hidrolavado en un solo equipo para limpiar colectores, laterales y coladeras.",
    en: "Units that combine vacuum and jetting in one machine to clean mains, laterals and catch basins.",
  },
  "succion-cono": {
    es: "Camiones de vacío, hidroexcavadoras y boquillas para sacar escombro y excavar con agua y succión.",
    en: "Vacuum trucks, hydro excavators and nozzles to remove debris and dig with water and vacuum.",
  },
  herramientas: {
    es: "Herramientas para abrir, limpiar e inspeccionar pozos de visita y para el trabajo diario en drenajes.",
    en: "Tools to open, clean and inspect manholes, and for everyday drain work.",
  },
  varillado: {
    es: "Varilladoras, varillas, cortadores y accesorios para destapar y limpiar tuberías con varilla.",
    en: "Power rodders, rods, cutters and accessories to clear and clean pipes by rodding.",
  },
  boquillas: {
    es: "Boquillas para jetter en varias medidas: rotativas, de penetración y para raíces, grasa o arena.",
    en: "Jetter nozzles in several sizes: rotating, penetrating, and for roots, grease or sand.",
  },
  accesorios: {
    es: "Mangueras para jetter, mangueras guía, protectores, pistolas de lavado y conexiones.",
    en: "Jetter hoses, leader hoses, hose protectors, wash guns and fittings.",
  },
  destapadoras: {
    es: "Máquinas de cable para destapar tuberías, desde líneas de diámetro chico hasta el drenaje principal.",
    en: "Cable machines to clear pipes, from small-diameter lines to the main sewer line.",
  },
  cables: {
    es: "Cables de repuesto, cuchillas, conectores y terminales para máquinas destapadoras, en varios diámetros y largos.",
    en: "Replacement cables, cutters, connectors and cable ends for drain machines, in several diameters and lengths.",
  },
};

export const tituloMarca = (id: string, lang: Locale, name: string) => marcas[id]?.[lang] ?? name;
export const textoCategoria = (id: string, lang: Locale) => categorias[id]?.[lang] ?? "";

export const listadosUi = {
  es: {
    brandNote: "PMSE los vende como distribuidor, con cotización sin compromiso desde Gardena, CA.",
    categoryNote: "Cotiza con PMSE en Gardena, CA, sin compromiso.",
    forSale: "en venta",
    page: "Página",
    byCategory: "Explora por categoría",
    byBrand: "Explora por marca",
    breadcrumb: "Ruta de navegación",
  },
  en: {
    brandNote: "PMSE sells them as a distributor, with no-obligation quotes from Gardena, CA.",
    categoryNote: "Get a no-obligation quote from PMSE in Gardena, CA.",
    forSale: "for Sale",
    page: "Page",
    byCategory: "Browse by category",
    byBrand: "Browse by brand",
    breadcrumb: "Breadcrumb",
  },
} as const;

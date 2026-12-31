import type { Localized } from "@/i18n/config";
import { maxLifeCategories, maxLifeProducts } from "./catalogo-max-life.ts";
import { copperheadProducts } from "./catalogo-copperhead.ts";
import { hathornProducts } from "./catalogo-hathorn.ts";
import { hotJetProducts } from "./catalogo-hotjet.ts";
import { gorlitzProducts } from "./catalogo-gorlitz.ts";
import { pipeHunterProducts } from "./catalogo-pipehunter.ts";
import { redDawgProducts } from "./catalogo-red-dawg.ts";

/*
 * Catálogo inicial de PMSE, tomado de los prototipos.
 * En la fase de base de datos estos datos pasan a Supabase como datos semilla;
 * el resto del sitio solo los lee a través de src/lib/catalog.ts.
 *
 * Imágenes: rutas del bucket "catalogo" de Supabase (la primera de cada producto es la principal).
 */

export type CategoryId =
  | "desasolve"
  | "alcantarillado"
  | "vactor"
  | "succion-cono"
  | "casas"
  | "partes"
  | "herramientas"
  | "varillado"
  | "boquillas"
  | "accesorios"
  | "destapadoras"
  | "cables";

export type Condition = "new" | "refurbished" | "used";

export interface Category {
  id: CategoryId;
  order: number;
  tag: Localized;
  name: Localized;
  image: string | null;
}

export interface ProductText {
  name: string;
  summary: string;
  /** Descripción larga de la ficha (párrafos separados por una línea en blanco). Vacía = no se muestra. */
  description: string;
  specs: string[];
  apps: string[];
  incl: string[];
}

export interface Product {
  slug: string;
  sku: string;
  category: CategoryId;
  condition: Condition;
  featured: boolean;
  /** Datos clave que se muestran en la tarjeta y en la ficha. */
  kpis: {
    pressure: Localized;
    flow: Localized;
    capacity: Localized;
    format: Localized;
  };
  images: string[];
  /** Precio de lista en USD, solo si se publica (ver src/lib/precio.ts). Sin precio = se cotiza. */
  price?: number | null;
  es: ProductText;
  en: ProductText;
}

/** Lo que necesita una tarjeta del catálogo (para no mandar al navegador las fichas completas). */
export type ProductCardData = Pick<Product, "slug" | "sku" | "category" | "condition" | "kpis" | "images" | "price"> & {
  es: Pick<ProductText, "name" | "summary">;
  en: Pick<ProductText, "name" | "summary">;
};

export function toCardData(p: Product): ProductCardData {
  return {
    slug: p.slug,
    sku: p.sku,
    category: p.category,
    condition: p.condition,
    kpis: p.kpis,
    images: p.images.slice(0, 1),
    price: p.price ?? null,
    es: { name: p.es.name, summary: p.es.summary },
    en: { name: p.en.name, summary: p.en.summary },
  };
}

export interface HeroSlide {
  id: string;
  image: string | null;
  title: Localized;
  desc: Localized;
}

export const categories: Category[] = [
  {
    id: "desasolve",
    order: 1,
    tag: { es: "Categoría 01 · Hasta 4,000 PSI", en: "Category 01 · Up to 4,000 PSI" },
    name: { es: "Maquinaria para desasolvar drenajes", en: "Drain Jetting Machinery" },
    image: "sitio/categoria-desasolve.webp",
  },
  {
    id: "alcantarillado",
    order: 2,
    tag: { es: "Categoría 02 · Inspección CCTV", en: "Category 02 · CCTV Inspection" },
    name: { es: "Cámaras de inspección y localización", en: "Sewer Inspection Cameras & Locators" },
    image: "sitio/categoria-camaras.webp",
  },
  {
    id: "vactor",
    order: 3,
    tag: { es: "Categoría 03 · Combinados", en: "Category 03 · Combination" },
    name: { es: "Camiones combinados (succión e hidrolavado)", en: "Combination Sewer Trucks" },
    image: "sitio/categoria-vactor.webp",
  },
  {
    id: "succion-cono",
    order: 4,
    tag: { es: "Categoría 04 · Succión", en: "Category 04 · Vacuum" },
    name: { es: "Succión e hidroexcavación", en: "Vacuum & Hydro Excavation" },
    image: "sitio/categoria-succion-cono.webp",
  },
  ...maxLifeCategories,
  {
    id: "boquillas",
    order: 7,
    tag: { es: "Categoría 07 · Boquillas", en: "Category 07 · Nozzles" },
    name: { es: "Boquillas para hidrolavado", en: "Sewer Jetter Nozzles" },
    image: "sitio/categoria-boquillas.webp",
  },
  {
    id: "accesorios",
    order: 8,
    tag: { es: "Categoría 08 · Accesorios", en: "Category 08 · Accessories" },
    name: { es: "Mangueras y accesorios para hidrolavado", en: "Jetter Hose & Accessories" },
    image: "sitio/categoria-accesorios.webp",
  },
  {
    id: "destapadoras",
    order: 9,
    tag: { es: "Categoría 09 · Destapadoras", en: "Category 09 · Drain Machines" },
    name: { es: "Máquinas destapadoras de drenaje", en: "Drain Cleaning Machines" },
    image: "sitio/categoria-destapadoras.webp",
  },
  {
    id: "cables",
    order: 10,
    tag: { es: "Categoría 10 · Cables", en: "Category 10 · Cables" },
    name: { es: "Cables, cuchillas y conectores para destapadora", en: "Drain Cables, Cutters & Connectors" },
    image: "sitio/categoria-cables.webp",
  },
];

/*
 * Equipos PipeHunter™ y herramientas Max-Life™. Los 6 equipos de ejemplo de los prototipos
 * (camión V311HNA, jetter 4000 PSI, cámara CCTV, succión bajo cono, destapadora y kit de boquillas)
 * se quitaron en diciembre de 2026: no eran inventario real.
 * Destacados en inicio: herramientas Max-Life con foto, hasta que haya fotos de los equipos PipeHunter.
 */
const FEATURED = new Set(["varilladora-de-gasolina", "carro-para-servidumbres-ec1", "rodillos-para-pozo"]);

export const products: Product[] = [
  ...pipeHunterProducts,
  ...hotJetProducts,
  ...hathornProducts,
  ...redDawgProducts,
  ...copperheadProducts,
  ...maxLifeProducts.map((p) => (FEATURED.has(p.slug) ? { ...p, featured: true } : p)),
  ...gorlitzProducts,
];

export const heroSlides: HeroSlide[] = [
  {
    id: "drenaje",
    image: "sitio/hero-planta.webp",
    title: {
      es: "Equipos de drenaje, limpieza e inspección",
      en: "Drainage, Sewer Cleaning & Inspection",
    },
    desc: {
      es: "Camiones combinados y hidrolavadores PipeHunter™, jetters HotJet USA®, cámaras Hathorn®, boquillas Red Dawg® y Copperhead™, destapadoras Gorlitz™ y herramientas Max-Life™, con refacciones y servicio en Gardena, CA.",
      en: "PipeHunter™ combination trucks and jetters, HotJet USA® jetters, Hathorn® inspection cameras, Red Dawg® and Copperhead™ nozzles, Gorlitz™ drain machines and Max-Life™ tools, with parts and service in Gardena, CA.",
    },
  },
  {
    id: "cctv",
    image: "sitio/hero-cctv.webp",
    title: {
      es: "Camiones combinados y de vacío PipeHunter™",
      en: "PipeHunter™ Combination & Vacuum Trucks",
    },
    desc: {
      es: "Combinados de 3 a 15 yardas, unidades de vacío VacHunter™ e hidroexcavadoras, incluso modelos que no requieren licencia CDL. Sobre pedido.",
      en: "3 to 15 yard combination units, VacHunter™ vacuum units and hydro excavators, including non-CDL models. Built to order.",
    },
  },
  {
    id: "taller",
    image: "sitio/hero-taller.webp",
    title: {
      es: "Boquillas, cámaras y refacciones",
      en: "Nozzles, Cameras & Parts",
    },
    desc: {
      es: "Boquillas Red Dawg® y Copperhead™, cámaras de inspección Hathorn® y herramientas Max-Life™ para sacarle más provecho a tu equipo. Sobre pedido.",
      en: "Red Dawg® and Copperhead™ nozzles, Hathorn® inspection cameras and Max-Life™ tools to get more out of your equipment. Available to order.",
    },
  },
];

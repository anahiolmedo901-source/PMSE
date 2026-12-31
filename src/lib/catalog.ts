import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import * as local from "@/data/catalog";
import type { Category, CategoryId, Condition, HeroSlide, Product } from "@/data/catalog";
import type { Localized } from "@/i18n/config";
import { mysqlCategories, mysqlHeroSlides, mysqlProducts, mysqlVisibleSectionKeys } from "./db/catalogo-mysql";
import { isMysqlConfigured } from "./db/mysql";
import { isSupabaseConfigured, storageUrl } from "./supabase/config";
import { createPublicClient } from "./supabase/server";

/*
 * Acceso al catálogo.
 * - Con MySQL configurado (DATABASE_URL, Hostinger): lee de MySQL, solo lo publicado.
 * - Con Supabase configurado (.env.local): lee de la base, solo lo publicado (RLS).
 * - Sin configurar: usa los datos locales de src/data/catalog.ts.
 * Las páginas no notan la diferencia.
 *
 * Las consultas se guardan en caché (etiqueta "catalogo"). Cuando el panel
 * de administración cambie algo, llamará a revalidateTag("catalogo").
 */

export const CATALOG_TAG = "catalogo";

const loc = (es: string | null, en: string | null): Localized => ({ es: es ?? "", en: en || es || "" });

interface ProductRow {
  slug: string;
  sku: string;
  category_id: string;
  condition: Condition;
  featured: boolean;
  kpis: Product["kpis"];
  name_es: string;
  name_en: string | null;
  summary_es: string | null;
  summary_en: string | null;
  /** Solo MySQL: la base de Supabase (versión anterior) no tiene esta columna. */
  description_es?: string | null;
  description_en?: string | null;
  specs_es: string[];
  specs_en: string[];
  apps_es: string[];
  apps_en: string[];
  incl_es: string[];
  incl_en: string[];
  /** Solo MySQL: precio de lista ya filtrado por show_price. */
  price_public?: number | null;
  product_images: { path: string; sort_order: number }[];
}

const PRODUCT_COLUMNS =
  "slug, sku, category_id, condition, featured, kpis, name_es, name_en, summary_es, summary_en, specs_es, specs_en, apps_es, apps_en, incl_es, incl_en, product_images(path, sort_order)";

function toProduct(row: ProductRow): Product {
  const pick = (es: string[], en: string[]) => (en.length > 0 ? en : es);
  return {
    slug: row.slug,
    sku: row.sku,
    category: row.category_id as CategoryId,
    condition: row.condition,
    featured: row.featured,
    kpis: row.kpis,
    images: [...row.product_images]
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((img) => storageUrl(img.path))
      .filter((url): url is string => url !== null),
    price: row.price_public ?? null,
    es: {
      name: row.name_es,
      summary: row.summary_es ?? "",
      description: row.description_es ?? "",
      specs: row.specs_es,
      apps: row.apps_es,
      incl: row.incl_es,
    },
    en: {
      name: row.name_en || row.name_es,
      summary: row.summary_en || row.summary_es || "",
      description: row.description_en || row.description_es || "",
      specs: pick(row.specs_es, row.specs_en),
      apps: pick(row.apps_es, row.apps_en),
      incl: pick(row.incl_es, row.incl_en),
    },
  };
}

export async function listCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  if (!isMysqlConfigured && !isSupabaseConfigured)
    return [...local.categories].sort((a, b) => a.order - b.order).map((c) => ({ ...c, image: storageUrl(c.image) }));

  let data;
  if (isMysqlConfigured) data = await mysqlCategories();
  else {
    const res = await createPublicClient()
      .from("categories")
      .select("id, name_es, name_en, tag_es, tag_en, image_path, sort_order")
      .order("sort_order");
    if (res.error) throw new Error(`categorías: ${res.error.message}`);
    data = res.data;
  }
  return data.map((c) => ({
    id: c.id as CategoryId,
    order: c.sort_order,
    name: loc(c.name_es, c.name_en),
    tag: loc(c.tag_es, c.tag_en),
    image: storageUrl(c.image_path),
  }));
}

export async function listProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  if (isMysqlConfigured) return (await mysqlProducts()).map(toProduct);
  if (!isSupabaseConfigured)
    return local.products.map((p) => ({ ...p, images: p.images.map(storageUrl).filter((url): url is string => url !== null) }));

  const { data, error } = await createPublicClient()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .order("sort_order");
  if (error) throw new Error(`productos: ${error.message}`);
  return (data as unknown as ProductRow[]).map(toProduct);
}

export async function listProductSlugs(): Promise<string[]> {
  return (await listProducts()).map((p) => p.slug);
}

export async function listFeaturedProducts(limit = 3) {
  return (await listProducts()).filter((p) => p.featured).slice(0, limit);
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  return (await listProducts()).find((p) => p.slug === slug);
}

export async function listRelatedProducts(product: Product, limit = 3) {
  const all = await listProducts();
  const sameCategory = all.filter((p) => p.slug !== product.slug && p.category === product.category);
  const others = all.filter((p) => p.slug !== product.slug && p.category !== product.category);
  return [...sameCategory, ...others].slice(0, limit);
}

export async function listHeroSlides(): Promise<HeroSlide[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CATALOG_TAG);
  if (!isMysqlConfigured && !isSupabaseConfigured)
    return local.heroSlides.map((s) => ({ ...s, image: storageUrl(s.image) }));

  if (isMysqlConfigured) return (await mysqlHeroSlides()).map(toSlide);
  // RLS ya filtra los inactivos y los que están fuera de sus fechas.
  const { data, error } = await createPublicClient()
    .from("hero_slides")
    .select("id, key, title_es, title_en, desc_es, desc_en, image_desktop, sort_order")
    .order("sort_order");
  if (error) throw new Error(`carrusel: ${error.message}`);
  return data.map(toSlide);
}

interface SlideRow {
  id: string;
  key: string | null;
  image_desktop: string | null;
  title_es: string;
  title_en: string | null;
  desc_es: string | null;
  desc_en: string | null;
}

function toSlide(s: SlideRow): HeroSlide {
  return {
    id: s.key ?? s.id,
    image: storageUrl(s.image_desktop),
    title: loc(s.title_es, s.title_en),
    desc: loc(s.desc_es, s.desc_en),
  };
}

/** Secciones de la página de inicio que el panel puede ocultar. */
export const HOME_SECTIONS = ["hero", "confianza", "lineas", "destacados", "marcas", "taller"] as const;
export type HomeSection = (typeof HOME_SECTIONS)[number];

/** Claves de las secciones visibles. Sin Supabase, todas. */
export async function listVisibleSections(): Promise<HomeSection[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CATALOG_TAG);
  if (isMysqlConfigured) {
    const visible = new Set(await mysqlVisibleSectionKeys());
    return HOME_SECTIONS.filter((k) => visible.has(k));
  }
  if (!isSupabaseConfigured) return [...HOME_SECTIONS];

  // RLS solo deja ver al público las filas visibles.
  const { data, error } = await createPublicClient().from("page_sections").select("key").eq("is_visible", true);
  if (error) throw new Error(`secciones: ${error.message}`);
  const keys = new Set(data.map((r) => r.key));
  return HOME_SECTIONS.filter((k) => keys.has(k));
}

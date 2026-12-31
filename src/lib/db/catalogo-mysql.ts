import "server-only";
import type { RowDataPacket } from "mysql2/promise";
import type { Condition, Product } from "@/data/catalog";
import { json, query } from "./mysql";

/*
 * Lecturas públicas desde MySQL / MariaDB. Lo que en Supabase filtraba RLS
 * (solo lo publicado, activo y dentro de fechas) se filtra aquí en cada consulta.
 * Devuelven las filas con la misma forma que las de Supabase para reutilizar el mapeo.
 */

export async function mysqlCategories() {
  return query<RowDataPacket>(
    "SELECT id, name_es, name_en, tag_es, tag_en, image_path, sort_order FROM categories WHERE is_active = 1 ORDER BY sort_order, id",
  );
}

const NO_KPIS: Product["kpis"] = {
  pressure: { es: "", en: "" },
  flow: { es: "", en: "" },
  capacity: { es: "", en: "" },
  format: { es: "", en: "" },
};

const PUBLISHED = "status = 'published' AND deleted_at IS NULL";

export async function mysqlProducts() {
  const products = await query<RowDataPacket>(
    `SELECT id, slug, sku, category_id, \`condition\`, featured, kpis, name_es, name_en, summary_es, summary_en,
            description_es, description_en, specs_es, specs_en, apps_es, apps_en, incl_es, incl_en, price_public, show_price
       FROM products WHERE ${PUBLISHED} ORDER BY sort_order, slug`,
  );
  if (products.length === 0) return [];
  const images = await query<RowDataPacket>(
    "SELECT product_id, path, sort_order FROM product_images WHERE product_id IN (?) ORDER BY product_id, sort_order",
    [products.map((p) => p.id)],
  );
  const byProduct = new Map<string, { path: string; sort_order: number }[]>();
  for (const img of images) {
    const list = byProduct.get(img.product_id) ?? [];
    list.push({ path: img.path, sort_order: img.sort_order });
    byProduct.set(img.product_id, list);
  }
  return products.map((p) => ({
    slug: p.slug as string,
    sku: p.sku as string,
    category_id: p.category_id as string,
    condition: p.condition as Condition,
    featured: Boolean(p.featured),
    kpis: { ...NO_KPIS, ...json<Partial<Product["kpis"]>>(p.kpis, {}) },
    name_es: p.name_es as string,
    name_en: p.name_en as string | null,
    summary_es: p.summary_es as string | null,
    summary_en: p.summary_en as string | null,
    description_es: p.description_es as string | null,
    description_en: p.description_en as string | null,
    specs_es: json<string[]>(p.specs_es, []),
    specs_en: json<string[]>(p.specs_en, []),
    apps_es: json<string[]>(p.apps_es, []),
    apps_en: json<string[]>(p.apps_en, []),
    incl_es: json<string[]>(p.incl_es, []),
    incl_en: json<string[]>(p.incl_en, []),
    // El precio solo sale si el panel lo marcó para mostrarse.
    price_public: p.show_price && p.price_public != null ? Number(p.price_public) : null,
    product_images: byProduct.get(p.id) ?? [],
  }));
}

export async function mysqlPublishedSlugs(): Promise<string[]> {
  return (await query<RowDataPacket>(`SELECT slug FROM products WHERE ${PUBLISHED}`)).map((r) => r.slug as string);
}

/** Diapositivas activas y dentro de sus fechas (en UTC). */
interface SlideRow extends RowDataPacket {
  id: string;
  key: string | null;
  title_es: string;
  title_en: string | null;
  desc_es: string | null;
  desc_en: string | null;
  image_desktop: string | null;
}

export async function mysqlHeroSlides() {
  return query<SlideRow>(
    `SELECT id, \`key\`, title_es, title_en, desc_es, desc_en, image_desktop, sort_order FROM hero_slides
      WHERE is_active = 1
        AND (starts_at IS NULL OR starts_at <= UTC_TIMESTAMP(3))
        AND (ends_at IS NULL OR ends_at > UTC_TIMESTAMP(3))
      ORDER BY sort_order`,
  );
}

export async function mysqlVisibleSectionKeys(): Promise<string[]> {
  return (await query<RowDataPacket>("SELECT `key` FROM page_sections WHERE is_visible = 1")).map((r) => r.key as string);
}

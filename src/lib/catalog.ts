import { categories, heroSlides, products, type CategoryId, type Product } from "@/data/catalog";

/*
 * Acceso al catálogo. Hoy lee los datos locales de src/data/catalog.ts;
 * en la fase de base de datos estas funciones pasan a consultar Supabase
 * sin que cambien las páginas que las usan.
 */

export async function listCategories() {
  return [...categories].sort((a, b) => a.order - b.order);
}

export async function listProducts() {
  return products;
}

export async function listFeaturedProducts(limit = 3) {
  return products.filter((p) => p.featured).slice(0, limit);
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  return products.find((p) => p.slug === slug);
}

export async function listRelatedProducts(product: Product, limit = 3) {
  const sameCategory = products.filter(
    (p) => p.slug !== product.slug && p.category === product.category,
  );
  const others = products.filter(
    (p) => p.slug !== product.slug && p.category !== product.category,
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export async function listHeroSlides() {
  return heroSlides;
}

export function isCategoryId(value: string): value is CategoryId {
  return categories.some((c) => c.id === value);
}

export const productSlugs = products.map((p) => p.slug);

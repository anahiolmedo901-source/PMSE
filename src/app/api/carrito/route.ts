import { NextResponse } from "next/server";
import type { CartProduct } from "@/components/Cart";
import { listProducts } from "@/lib/catalog";

/*
 * Lo mínimo de cada equipo publicado para mostrar el carrito (nombre, SKU, foto y precio público).
 * Antes iba incrustado en todas las páginas; con cientos de productos pesaba demasiado,
 * así que el carrito lo pide aquí solo cuando tiene algo guardado.
 * La lista sale del catálogo en caché (etiqueta "catalogo"), así que es barata.
 */
export async function GET() {
  const products: CartProduct[] = (await listProducts()).map((p) => ({
    slug: p.slug,
    sku: p.sku,
    image: p.images[0] ?? null,
    price: p.price ?? null,
    name: { es: p.es.name, en: p.en.name },
  }));
  return NextResponse.json(products, {
    headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=3600" },
  });
}

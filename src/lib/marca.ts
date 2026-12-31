import type { Product } from "@/data/catalog";

interface Marca {
  id: string;
  name: string;
}

const limpiar = (s: string) => s.replace(/[®™]/g, "").toLowerCase();

/**
 * Marca del catálogo a la que pertenece un producto, para el filtro. Sale de la línea «Marca: …»
 * de sus especificaciones (se edita en el panel); si no la tiene, del nombre o del resto de la ficha.
 * Una pieza de otro fabricante surtida por una marca («Warthog® · la surte Gorlitz™») cuenta en esa marca.
 */
export function marcaDe(product: Pick<Product, "es">, marcas: readonly Marca[]): string | null {
  const { name, specs } = product.es;
  const linea = specs.find((s) => /^marca\s*:/i.test(s.trim()));
  for (const texto of [linea, name, specs.join("\n")]) {
    if (!texto) continue;
    const marca = marcas.find((m) => limpiar(texto).includes(limpiar(m.name)));
    if (marca) return marca.id;
  }
  return null;
}

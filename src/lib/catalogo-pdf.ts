import type { Category, Product } from "@/data/catalog";

/** Catálogo en PDF: cómo se reparten categorías y equipos en hojas carta. */

/** Alto útil de una hoja de equipos y lo que ocupa cada pieza, en pulgadas (con su separación). */
const ALTO_HOJA = 9.25;
const ALTO_FRANJA = 1.58;
const ALTO_FICHA = 2.96;

export type Pieza = { tipo: "franja"; category: Category; total: number } | { tipo: "ficha"; product: Product };

/**
 * Acomoda franjas de categoría y fichas en hojas. Una categoría empieza en la hoja actual
 * si caben su franja y su primer equipo; así las categorías chicas comparten hoja.
 */
export function paginar(categorias: Category[], productos: Product[]) {
  const hojas: { piezas: Pieza[]; alto: number }[] = [];
  const nueva = () => (hojas.push({ piezas: [], alto: 0 }), hojas[hojas.length - 1]);
  let hoja = nueva();
  for (const category of categorias) {
    const deCategoria = productos.filter((p) => p.category === category.id);
    if (deCategoria.length === 0) continue;
    if (hoja.alto + ALTO_FRANJA + ALTO_FICHA > ALTO_HOJA) hoja = nueva();
    hoja.piezas.push({ tipo: "franja", category, total: deCategoria.length });
    hoja.alto += ALTO_FRANJA;
    for (const product of deCategoria) {
      if (hoja.alto + ALTO_FICHA > ALTO_HOJA) hoja = nueva();
      hoja.piezas.push({ tipo: "ficha", product });
      hoja.alto += ALTO_FICHA;
    }
  }
  return hojas.filter((h) => h.piezas.length > 0).map((h) => h.piezas);
}

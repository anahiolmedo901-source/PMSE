import { describe, expect, it } from "vitest";
import type { Category, Product } from "@/data/catalog";
import { paginar } from "@/lib/catalogo-pdf";

const cat = (id: string) => ({ id, name: { es: id, en: id } }) as unknown as Category;
const prods = (category: string, n: number) =>
  Array.from({ length: n }, (_, i) => ({ slug: `${category}-${i}`, category }) as unknown as Product);

const resumen = (hojas: ReturnType<typeof paginar>) =>
  hojas.map((h) => h.map((pz) => (pz.tipo === "franja" ? `[${pz.category.id}]` : pz.product.slug)).join(" "));

describe("paginar el catálogo en PDF", () => {
  it("dos categorías de un equipo comparten hoja", () => {
    expect(resumen(paginar([cat("a"), cat("b"), cat("c")], [...prods("a", 1), ...prods("b", 1), ...prods("c", 1)]))).toEqual([
      "[a] a-0 [b] b-0",
      "[c] c-0",
    ]);
  });

  it("una categoría grande sigue en hojas de tres equipos", () => {
    const hojas = paginar([cat("a")], prods("a", 8));
    expect(hojas.map((h) => h.filter((pz) => pz.tipo === "ficha").length)).toEqual([2, 3, 3]);
  });

  it("no deja una franja sola al final de la hoja ni incluye categorías vacías", () => {
    const hojas = paginar([cat("a"), cat("vacia"), cat("b")], [...prods("a", 3), ...prods("b", 2)]);
    expect(resumen(hojas)).toEqual(["[a] a-0 a-1", "a-2 [b] b-0", "b-1"]);
  });
});

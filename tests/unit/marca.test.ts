import { describe, expect, it } from "vitest";
import { products } from "@/data/catalog";
import { getDictionary } from "@/i18n/dictionaries";
import { marcaDe } from "@/lib/marca";

const marcas = getDictionary("es").brands.items;
const con = (name: string, specs: string[]) => ({ es: { name, summary: "", description: "", specs, apps: [], incl: [] } });

describe("marca de un producto", () => {
  it("todos los productos del catálogo tienen marca", () => {
    const cuenta: Record<string, number> = {};
    for (const p of products) cuenta[marcaDe(p, marcas) ?? "ninguna"] = (cuenta[marcaDe(p, marcas) ?? "ninguna"] ?? 0) + 1;
    expect(cuenta).toEqual({
      pipehunter: 15,
      hotjet: 20,
      hathorn: 19,
      "red-dawg": 42,
      copperhead: 1,
      "max-life": 37,
      gorlitz: 560,
    });
  });

  it("manda la línea «Marca:» y, si falta, el nombre", () => {
    expect(marcaDe(con("Adaptador para Max-Life™", ["Marca: Hathorn®"]), marcas)).toBe("hathorn");
    expect(marcaDe(con("Boquilla Warthog®", ["Marca: Warthog® · la surte Gorlitz™"]), marcas)).toBe("gorlitz");
    expect(marcaDe(con("Jetter hotjet usa", []), marcas)).toBe("hotjet");
    expect(marcaDe(con("Manguera sin marca", ["1/2\""]), marcas)).toBeNull();
  });
});

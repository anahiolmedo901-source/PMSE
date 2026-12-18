import { describe, expect, it } from "vitest";
import { folioSeq, sqlDate, sqlInsert, sqlString, sqlValue } from "../../scripts/mysql-valores.ts";
import { folioFor } from "@/lib/db/cotizaciones-mysql";
import { json } from "@/lib/db/mysql";

describe("exportar datos de Supabase a MySQL", () => {
  it("escapa comillas, diagonales y saltos de línea", () => {
    expect(sqlString(`Tubo 1/2" de O'Brien\nC:\\x`)).toBe(`'Tubo 1/2\\" de O\\'Brien\\nC:\\\\x'`);
  });

  it("convierte fechas de Postgres a UTC sin zona", () => {
    expect(sqlDate("2026-12-16T18:30:00.123-08:00")).toBe("2026-12-17 02:30:00.123");
    expect(() => sqlDate("mañana")).toThrow();
  });

  it("listas y objetos van como JSON; sí/no como 1/0; vacío como NULL", () => {
    expect(sqlValue("specs_es", ["4,000 PSI", "Motor"])).toBe(`'[\\"4,000 PSI\\",\\"Motor\\"]'`);
    expect(sqlValue("hours", { es: "Lunes" })).toBe(`'{\\"es\\":\\"Lunes\\"}'`);
    expect(sqlValue("featured", true)).toBe("1");
    expect(sqlValue("deleted_at", null)).toBe("NULL");
    expect(sqlValue("created_at", "2026-01-01T00:00:00+00:00")).toBe("'2026-01-01 00:00:00.000'");
  });

  it("arma un INSERT con varias filas y columnas entre comillas invertidas", () => {
    expect(sqlInsert("page_sections", ["key", "is_visible"], [{ key: "hero", is_visible: true }, { key: "taller" }])).toBe(
      "INSERT INTO `page_sections` (`key`, `is_visible`) VALUES\n  ('hero', 1),\n  ('taller', NULL);\n",
    );
    expect(sqlInsert("media", ["id"], [])).toBe("-- media: sin filas\n");
  });

  it("toma el número del folio para continuar la cuenta", () => {
    expect(folioSeq("PMSE-2026-0012")).toBe(12);
    expect(folioSeq("sin número")).toBeNull();
  });
});

describe("MySQL en el sitio", () => {
  it("el folio usa el año de California", () => {
    // 1 de enero 05:00 UTC = 31 de diciembre en California.
    expect(folioFor(7, new Date("2027-01-01T05:00:00Z"))).toBe("PMSE-2026-0007");
    expect(folioFor(1234, new Date("2027-06-01T12:00:00Z"))).toBe("PMSE-2027-1234");
  });

  it("lee JSON igual de MariaDB (texto) que de MySQL (objeto)", () => {
    expect(json<string[]>('["a"]', [])).toEqual(["a"]);
    expect(json<string[]>(["a"], [])).toEqual(["a"]);
    expect(json<string[]>(null, [])).toEqual([]);
    expect(json<string[]>("no es json", [])).toEqual([]);
  });
});

import { describe, expect, it, vi } from "vitest";
import { createSlugChecker } from "@/lib/slugs-publicados";

describe("createSlugChecker", () => {
  it("reconoce equipos publicados y rechaza los demás", async () => {
    const check = createSlugChecker(async () => ["a", "b"]);
    expect(await check("a")).toBe(true);
    expect(await check("zzz")).toBe(false);
  });

  it("un equipo nuevo se reconoce sin esperar: vuelve a consultar al no encontrarlo", async () => {
    let now = 0;
    const lists = [["a"], ["a", "nuevo"]];
    const fetch = vi.fn(async () => lists.shift() ?? ["a", "nuevo"]);
    const check = createSlugChecker(fetch, { now: () => now, minRefreshMs: 5_000, maxAgeMs: 60_000 });
    expect(await check("a")).toBe(true);
    now = 6_000;
    expect(await check("nuevo")).toBe(true);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("no consulta de más con direcciones inventadas", async () => {
    let now = 0;
    const fetch = vi.fn(async () => ["a"]);
    const check = createSlugChecker(fetch, { now: () => now, minRefreshMs: 5_000, maxAgeMs: 60_000 });
    await check("x1");
    now = 1_000;
    await check("x2");
    await check("x3");
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("refresca la lista vieja: un equipo archivado deja de reconocerse", async () => {
    let now = 0;
    const lists = [["a", "viejo"], ["a"]];
    const check = createSlugChecker(async () => lists.shift() ?? ["a"], { now: () => now, minRefreshMs: 5_000, maxAgeMs: 60_000 });
    expect(await check("viejo")).toBe(true);
    now = 61_000;
    expect(await check("viejo")).toBe(false);
  });

  it("si la base no responde, deja pasar (la página decide)", async () => {
    const check = createSlugChecker(async () => {
      throw new Error("sin conexión");
    });
    expect(await check("a")).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { isRateLimited } from "@/lib/rate-limit";
import { alternatesFor } from "@/lib/seo";

describe("alternatesFor", () => {
  it("da canonical, las dos versiones e x-default en español", () => {
    expect(alternatesFor("/catalogo", "en")).toEqual({
      canonical: "/en/catalogo",
      languages: { es: "/es/catalogo", en: "/en/catalogo", "x-default": "/es/catalogo" },
    });
  });

  it("inicio sin barra final", () => {
    expect(alternatesFor("", "es")?.canonical).toBe("/es");
  });
});

describe("isRateLimited", () => {
  it("deja pasar 5 envíos y bloquea el sexto", () => {
    const key = `prueba-${Math.random()}`;
    const results = Array.from({ length: 6 }, () => isRateLimited(key));
    expect(results).toEqual([false, false, false, false, false, true]);
  });

  it("cada IP tiene su propio conteo", () => {
    const a = `a-${Math.random()}`;
    for (let i = 0; i < 5; i++) isRateLimited(a);
    expect(isRateLimited(`b-${Math.random()}`)).toBe(false);
  });
});

import { expect, test } from "@playwright/test";

const productLinks = (html: string, base: string) =>
  new Set([...html.replace(/<script[\s\S]*?<\/script>/g, "").matchAll(/<a\b[^>]*href="([^"#?]+)"/g)].map((m) => m[1]).filter((h) => h.startsWith(base) && !/\/(pagina|page)\//.test(h)));

test.describe("páginas de marca y categoría", () => {
  for (const [first, word] of [
    ["/es/catalogo", "pagina"],
    ["/en/catalog", "page"],
  ]) {
    test(`los buscadores llegan a todos los productos por enlaces, sin JavaScript: ${first}`, async ({ request }, testInfo) => {
      test.skip(testInfo.project.name !== "escritorio", "el HTML es el mismo en celular");
      // La primera página enlaza la última, y cada una enlaza la siguiente.
      const html = await (await request.get(first)).text();
      const last = Math.max(...[...html.matchAll(new RegExp(`href="${first}/${word}/(\\d+)"`, "g"))].map((m) => Number(m[1])));
      expect(last).toBe(14);
      const pages = [html];
      for (let n = 2; n <= last; n += 4) {
        const batch = Array.from({ length: Math.min(4, last - n + 1) }, (_, i) => `${first}/${word}/${n + i}`);
        pages.push(...(await Promise.all(batch.map(async (u) => (await request.get(u)).text()))));
      }
      pages.slice(0, -1).forEach((h, i) => expect(h).toContain(`href="${first}/${word}/${i + 2}"`));
      const found = new Set(pages.flatMap((h) => [...productLinks(h, `${first}/`)]));
      expect(found.size).toBe(694);
    });
  }

  test("cada página tiene su título, su dirección canónica y su versión en el otro idioma", async ({ request }) => {
    const titles = new Set<string>();
    for (const [path, other] of [
      ["/es/catalogo", "/en/catalog"],
      ["/es/catalogo/pagina/2", "/en/catalog/page/2"],
      ["/es/marcas/gorlitz", "/en/brands/gorlitz"],
      ["/es/marcas/gorlitz/pagina/3", "/en/brands/gorlitz/page/3"],
      ["/es/categorias/boquillas-para-hidrolavado", "/en/categories/sewer-jetter-nozzles"],
      ["/en/categories/drain-cables/page/2", "/es/categorias/cables-para-destapadora/pagina/2"],
    ]) {
      const html = await (await request.get(path)).text();
      expect(html, path).toMatch(new RegExp(`rel="canonical" href="[^"]*${path}"`));
      expect(html, path).toMatch(new RegExp(`hrefLang="(es|en)" href="[^"]*${other}"`, "i"));
      titles.add(/<title>(.*?)<\/title>/.exec(html)![1]);
    }
    expect(titles.size).toBe(6);
  });

  test("direcciones que no existen o están en otro idioma", async ({ request }) => {
    for (const path of ["/es/marcas/no-existe", "/en/brands/no-existe", "/es/categorias/no-existe"]) {
      expect((await request.get(path)).status(), path).toBe(404);
    }
    // Una página que ya no existe (menos productos) no se indexa.
    for (const path of ["/es/catalogo/pagina/99", "/es/marcas/hotjet/pagina/2"]) {
      expect(await (await request.get(path)).text(), path).toMatch(/name="robots" content="noindex/);
    }
    for (const [from, to] of [
      ["/es/catalogo/pagina/1", "/es/catalogo"],
      ["/en/marcas/gorlitz", "/en/brands/gorlitz"],
      ["/es/categorias/drain-cables", "/es/categorias/cables-para-destapadora"],
      ["/es/marcas", "/es/catalogo"],
    ]) {
      const res = await request.get(from, { maxRedirects: 0 });
      expect([307, 308], from).toContain(res.status());
      expect(new URL(res.headers()["location"], "http://x").pathname, from).toBe(to);
    }
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/es/marcas/gorlitz<");
    expect(sitemap).toContain("/en/categories/drain-cables<");
  });

  test("cambiar de página actualiza la dirección, y Atrás y los filtros funcionan", async ({ page }) => {
    await page.goto("/es/marcas/gorlitz");
    const main = page.locator("main:visible");
    const estado = main.getByRole("status");
    await expect(main.getByRole("heading", { level: 1 })).toContainText("Gorlitz™");
    await expect(main.getByLabel("Marca", { exact: true })).toHaveCount(0);
    await expect(estado).toHaveText("Página 1 de 12 · 1–50 de 560 productos");
    await main.getByRole("link", { name: "Siguiente" }).click();
    await expect(page).toHaveURL(/\/es\/marcas\/gorlitz\/pagina\/2$/);
    await expect(estado).toContainText("Página 2 de 12");
    await page.goBack();
    await expect(page).toHaveURL(/\/es\/marcas\/gorlitz$/);
    await expect(estado).toContainText("Página 1 de 12");

    await page.goto("/es/marcas/gorlitz/pagina/3");
    await expect(estado).toContainText("Página 3 de 12 · 101–150");
    await main.getByRole("searchbox").fill("GO 68HD");
    await expect(page).toHaveURL(/\/es\/marcas\/gorlitz$/);
    await expect(main.locator("article").first()).toContainText("GO 68HD");
    await main.getByRole("searchbox").fill("");
    await expect(estado).toContainText("Página 1 de 12");
  });
});

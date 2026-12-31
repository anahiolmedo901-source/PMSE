import { expect, test } from "@playwright/test";

/* Precios publicados (solo Gorlitz™): de US$3,000 en adelante se restan US$30. */
const MAQUINA = "/es/catalogo/destapadora-de-alcantarillado-con-reductor-gorlitz-go-68hd";
const CABLE = "/en/catalog/cable-estandar-de-3-8-x-65-ft-con-1-terminal-gorlitz-c-05-1end";

test.describe("precios", () => {
  test("máquina de más de US$3,000: precio con descuento y oferta para buscadores", async ({ page }) => {
    await page.goto(MAQUINA);
    const main = page.locator("main:visible");
    await expect(main.getByText("$3,555 USD", { exact: true }).first()).toBeVisible();
    await expect(main.locator(".line-through", { hasText: "$3,585 USD" }).first()).toBeVisible();
    await expect(main.getByText("Ahorras $30 USD").first()).toBeVisible();
    await expect(main.getByText(/No incluye impuestos ni envío/)).toBeVisible();

    const datos = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((els) => els.map((el) => JSON.parse(el.textContent ?? "{}")));
    const producto = datos.flatMap((d) => d["@graph"] ?? [d]).find((d) => d["@type"] === "Product");
    expect(producto?.offers).toMatchObject({ "@type": "Offer", price: "3555.00", priceCurrency: "USD" });
  });

  test("pieza de menos de US$3,000: precio de lista, sin descuento", async ({ page }) => {
    const res = await page.goto(CABLE);
    expect(res?.status()).toBe(200);
    const main = page.locator("main:visible");
    await expect(main.getByText("$125 USD", { exact: true })).toBeVisible();
    await expect(main.getByText(/You save/)).toHaveCount(0);
  });

  test("los equipos de otras marcas se siguen cotizando, sin precio", async ({ page }) => {
    await page.goto("/es/catalogo#desasolve");
    const tarjeta = page.locator("main:visible article").filter({ hasNotText: "Gorlitz" }).first();
    await expect(tarjeta).toBeVisible();
    await expect(tarjeta.getByText(/\$[\d,]+ USD/)).toHaveCount(0);
  });

  test("el catálogo muestra 50 productos por página", async ({ page }) => {
    await page.goto("/es/catalogo");
    const main = page.locator("main:visible");
    const tarjetas = main.locator("article");
    const paginas = main.getByRole("navigation", { name: "Páginas del catálogo" });
    await expect(tarjetas).toHaveCount(50);
    await expect(main.getByRole("status")).toHaveText(/^Página 1 de \d+ · 1–50 de \d+ productos$/);
    await expect(paginas.getByRole("button", { name: "Anterior" })).toBeDisabled();
    const primera = await tarjetas.first().getByRole("heading").textContent();

    await paginas.getByRole("button", { name: "Siguiente" }).click();
    await expect(main.getByRole("status")).toHaveText(/^Página 2 de \d+ · 51–100 de/);
    await expect(main.getByRole("status")).toBeInViewport();
    await expect(tarjetas).toHaveCount(50);
    await expect(tarjetas.first().getByRole("heading")).not.toHaveText(primera!);

    // La última página trae el resto y ya no deja avanzar.
    await paginas.getByRole("listitem").last().getByRole("button").click();
    await expect(paginas.getByRole("button", { name: "Siguiente" })).toBeDisabled();
    const total = Number((await main.getByRole("status").textContent())!.match(/(\d+) productos/)![1]);
    await expect(tarjetas).toHaveCount(total % 50 || 50);

    // Al filtrar se vuelve a la primera página; con pocos resultados no hay páginas.
    await main.getByRole("searchbox").fill("GO 68HD");
    await expect(paginas).toHaveCount(0);
    await expect(tarjetas.first()).toBeVisible();
  });

  test("el filtro por marca muestra solo esa marca y se combina con la categoría", async ({ page }) => {
    await page.goto("/es/catalogo");
    const main = page.locator("main:visible");
    const estado = main.getByRole("status");
    const marca = main.getByLabel("Marca", { exact: true });
    await marca.selectOption({ label: "HotJet USA®" });
    await expect(estado).toHaveText(/^20 productos$/);
    await expect(main.locator("article")).toHaveCount(20);

    await marca.selectOption({ label: "Gorlitz™" });
    await expect(estado).toContainText("Página 1 de 12 · 1–50 de 560 productos");
    await main.getByRole("group", { name: "Filtrar por categoría" }).getByRole("button", { name: /inspección/i }).first().click();
    await marca.selectOption({ label: "Copperhead™" });
    await main.getByRole("button", { name: "Quitar filtros" }).click();
    await expect(marca).toHaveValue("all");
    await expect(estado).toContainText("694 productos");
  });

  test("Gorlitz™ aparece en marcas y en el aviso de marcas", async ({ page }) => {
    await page.goto("/es");
    const marca = page.locator("main:visible").getByRole("link", { name: /Gorlitz/ }).first();
    await expect(marca).toHaveAttribute("href", "/es/catalogo#destapadoras");
    await expect(page.locator("footer:visible")).toContainText("Gorlitz™");
  });
});

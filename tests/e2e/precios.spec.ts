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

  test("el catálogo muestra 24 tarjetas y «Ver más» carga las siguientes", async ({ page }) => {
    await page.goto("/es/catalogo");
    const tarjetas = page.locator("main:visible article");
    await expect(tarjetas).toHaveCount(24);
    await page.getByRole("button", { name: /^Ver más/ }).click();
    await expect(tarjetas).toHaveCount(48);
  });

  test("Gorlitz™ aparece en marcas y en el aviso de marcas", async ({ page }) => {
    await page.goto("/es");
    const marca = page.locator("main:visible").getByRole("link", { name: /Gorlitz/ }).first();
    await expect(marca).toHaveAttribute("href", "/es/catalogo#destapadoras");
    await expect(page.locator("footer:visible")).toContainText("Gorlitz™");
  });
});

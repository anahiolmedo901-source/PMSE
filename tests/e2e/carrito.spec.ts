import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("mi cotización", () => {
  test("agregar, cambiar cantidad, quitar y cerrar con Esc", async ({ page }) => {
    await page.goto("/es/catalogo");
    const cartButton = page.getByRole("banner").getByRole("button", { name: /^Mi cotización/ });
    await expect(cartButton).toHaveAccessibleName("Mi cotización 0 equipos");

    const addButton = page.getByRole("button", { name: "Agregar a cotización" }).first();
    await addButton.click();
    const cart = page.getByRole("dialog", { name: /Mi cotización/ });
    // Agregar no abre la lista: solo se actualiza el número.
    await expect(cartButton).toHaveAccessibleName("Mi cotización 1 equipo");
    await expect(cart).toBeHidden();
    await cartButton.click();
    await expect(cart).toBeVisible();
    await expect(cart.getByRole("listitem")).toHaveCount(1);

    await cart.getByRole("button", { name: "Aumentar cantidad" }).click();
    await expect(cart.getByRole("heading")).toContainText("2 equipos");

    // Esc cierra y el foco vuelve al botón que abrió la lista.
    await page.keyboard.press("Escape");
    await expect(cart).toBeHidden();
    await expect(cartButton).toBeFocused();
    await expect(cartButton).toHaveAccessibleName("Mi cotización 2 equipos");

    // La lista se conserva al cambiar de página.
    await page.goto("/es/contacto");
    await page.getByRole("banner").getByRole("button", { name: "Mi cotización 2 equipos" }).click();
    await cart.getByRole("button", { name: /^Quitar:/ }).click();
    await expect(cart.getByText("Aún no agregas equipos a tu cotización.")).toBeVisible();
    await cart.getByRole("button", { name: "Cerrar mi cotización" }).click();
    await expect(cart).toBeHidden();
  });

  test("con la lista abierta, la página de fondo no se desplaza", async ({ page }) => {
    await page.goto("/en/catalog");
    await page.getByRole("button", { name: "Add to quote" }).first().click();
    await page.getByRole("banner").getByRole("button", { name: /^My quote/ }).click();
    await expect(page.getByRole("dialog", { name: /My quote/ })).toBeVisible();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
    await page.getByRole("button", { name: "Close my quote" }).click();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
  });

  test("el aviso al agregar deja seguir viendo o cotizar", async ({ page }) => {
    await page.goto("/es/catalogo");
    const add = page.getByRole("button", { name: "Agregar a cotización" }).first();
    await add.click();
    await expect(page.getByText("Agregado a tu cotización")).toBeVisible();
    await page.getByRole("button", { name: "Seguir viendo" }).click();
    await expect(page.getByText("Agregado a tu cotización")).toBeHidden();
    await expect(page.locator(":focus")).toHaveText(/Agregar a cotización/);
    await add.click();
    await page.getByRole("link", { name: "Cotizar ahora" }).click();
    await expect(page).toHaveURL(/\/es\/cotizacion$/);
    await expect(page.getByText("Agregado a tu cotización")).toBeHidden();
  });

  test("muestra precios, subtotal y lo que falta por cotizar", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem(
        "pmse.quote.v1",
        JSON.stringify([
          { slug: "destapadora-de-alcantarillado-con-reductor-gorlitz-go-68hd", qty: 2 },
          { slug: "camion-combinado-pipehunter-7-15-yardas", qty: 1 },
        ]),
      );
    });
    await page.goto("/es/cotizacion");
    await page.getByRole("banner").getByRole("button", { name: /^Mi cotización/ }).click();
    for (const zona of [page.getByRole("dialog"), page.locator("main:visible")]) {
      await expect(zona.getByText("$7,110 USD", { exact: true })).toBeVisible();
      await expect(zona.getByText("($3,555 USD c/u)")).toBeVisible();
      await expect(zona.getByText("Por cotizar", { exact: true })).toBeVisible();
      await expect(zona.getByText("+ 1 equipo por cotizar")).toBeVisible();
    }
  });

  test("ignora equipos que ya no están publicados", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("pmse.quote.v1", JSON.stringify([{ slug: "equipo-retirado", qty: 3 }, { slug: "camion-combinado-pipehunter-7-15-yardas", qty: 1 }]));
    });
    await page.goto("/es");
    await expect(page.getByRole("banner").getByRole("button", { name: /^Mi cotización/ })).toHaveAccessibleName("Mi cotización 1 equipo");
  });

  test("WCAG AA en el aviso y con la lista abierta", async ({ page }) => {
    const revisar = async () => {
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
    };
    await page.goto("/es/catalogo");
    await page.getByRole("button", { name: "Agregar a cotización" }).first().click();
    await expect(page.getByText("Agregado a tu cotización")).toBeVisible();
    await revisar();
    await page.getByRole("banner").getByRole("button", { name: /^Mi cotización/ }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await revisar();
  });

  test("barra inferior del celular abre la lista", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "movil", "solo en celular");
    await page.goto("/es/catalogo");
    const barButton = page.locator("div.fixed.inset-x-0.bottom-0").getByRole("button", { name: /^Mi cotización/ });
    await expect(barButton).toHaveAccessibleName("Mi cotización 0 equipos");
    await page.getByRole("button", { name: "Agregar a cotización" }).first().click();
    const cart = page.getByRole("dialog", { name: /Mi cotización/ });
    await expect(barButton).toHaveAccessibleName("Mi cotización 1 equipo");
    await barButton.click();
    await expect(cart).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(barButton).toBeFocused();
  });

  test("botón flotante en computadora aparece con equipos y abre la lista", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "escritorio", "solo en computadora");
    await page.goto("/es/catalogo");
    const fab = page.locator("button.rounded-full", { hasText: /\d/ });
    await expect(fab).toHaveCount(0);
    await page.getByRole("button", { name: "Agregar a cotización" }).first().click();
    const cart = page.getByRole("dialog", { name: /Mi cotización/ });
    await expect(fab).toBeVisible();
    await expect(fab).toHaveAccessibleName("Mi cotización 1 equipo");
    await fab.click();
    await expect(cart).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(fab).toBeFocused();
  });
});

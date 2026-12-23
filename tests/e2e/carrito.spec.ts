import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("carrito", () => {
  test("agregar, cambiar cantidad, quitar y cerrar con Esc", async ({ page }) => {
    await page.goto("/es/catalogo");
    const cartButton = page.getByRole("banner").getByRole("button", { name: /^Carrito/ });
    await expect(cartButton).toHaveAccessibleName("Carrito 0 equipos");

    const addButton = page.getByRole("button", { name: "Agregar al carrito" }).first();
    await addButton.click();
    const cart = page.getByRole("dialog", { name: /Tu carrito/ });
    await expect(cart).toBeVisible();
    await expect(cart.getByRole("listitem")).toHaveCount(1);

    await cart.getByRole("button", { name: "Aumentar cantidad" }).click();
    await expect(cart.getByRole("heading")).toContainText("2 equipos");

    // Esc cierra y el foco vuelve al botón que abrió el carrito.
    await page.keyboard.press("Escape");
    await expect(cart).toBeHidden();
    await expect(page.locator(":focus")).toHaveText(/carrito/i);
    await expect(cartButton).toHaveAccessibleName("Carrito 2 equipos");

    // El carrito se conserva al cambiar de página.
    await page.goto("/es/contacto");
    await page.getByRole("banner").getByRole("button", { name: "Carrito 2 equipos" }).click();
    await cart.getByRole("button", { name: /^Quitar:/ }).click();
    await expect(cart.getByText("Tu carrito está vacío.")).toBeVisible();
    await cart.getByRole("button", { name: "Cerrar carrito" }).click();
    await expect(cart).toBeHidden();
  });

  test("con el carrito abierto, la página de fondo no se desplaza", async ({ page }) => {
    await page.goto("/en/catalog");
    await page.getByRole("button", { name: "Add to cart" }).first().click();
    await expect(page.getByRole("dialog", { name: /Your cart/ })).toBeVisible();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
    await page.getByRole("button", { name: "Close cart" }).click();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
  });

  test("ignora equipos que ya no están publicados", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("pmse.quote.v1", JSON.stringify([{ slug: "equipo-retirado", qty: 3 }, { slug: "camion-combinado-pipehunter-7-15-yardas", qty: 1 }]));
    });
    await page.goto("/es");
    await expect(page.getByRole("banner").getByRole("button", { name: /^Carrito/ })).toHaveAccessibleName("Carrito 1 equipo");
  });

  test("WCAG AA con el carrito abierto", async ({ page }) => {
    await page.goto("/es/catalogo");
    await page.getByRole("button", { name: "Agregar al carrito" }).first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
  });

  test("barra inferior del celular abre el carrito", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "movil", "solo en celular");
    await page.goto("/es/catalogo");
    const barButton = page.locator("div.fixed.inset-x-0.bottom-0").getByRole("button", { name: /^Carrito/ });
    await expect(barButton).toHaveAccessibleName("Carrito 0 equipos");
    await page.getByRole("button", { name: "Agregar al carrito" }).first().click();
    const cart = page.getByRole("dialog", { name: /Tu carrito/ });
    await cart.getByRole("button", { name: "Cerrar carrito" }).click();
    await expect(barButton).toHaveAccessibleName("Carrito 1 equipo");
    await barButton.click();
    await expect(cart).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(barButton).toBeFocused();
  });

  test("botón flotante en computadora aparece con equipos y abre el carrito", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "escritorio", "solo en computadora");
    await page.goto("/es/catalogo");
    const fab = page.locator("button.rounded-full", { hasText: /\d/ });
    await expect(fab).toHaveCount(0);
    await page.getByRole("button", { name: "Agregar al carrito" }).first().click();
    const cart = page.getByRole("dialog", { name: /Tu carrito/ });
    await cart.getByRole("button", { name: "Cerrar carrito" }).click();
    await expect(fab).toBeVisible();
    await expect(fab).toHaveAccessibleName("Carrito 1 equipo");
    await fab.click();
    await expect(cart).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(fab).toBeFocused();
  });
});

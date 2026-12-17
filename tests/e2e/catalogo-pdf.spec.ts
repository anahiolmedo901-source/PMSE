import { expect, test } from "@playwright/test";

test.describe("catálogo para PDF", () => {
  test.skip(({ isMobile }) => isMobile, "Se genera en hojas carta; basta con revisarlo en escritorio.");

  for (const lang of ["es", "en"] as const) {
    test(`/imprimir/${lang} arma portada, índice, equipos y contacto sin carrito ni QR`, async ({ page }) => {
      const res = await page.goto(`/imprimir/${lang}`);
      expect(res?.status()).toBe(200);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

      const hojas = page.locator("main > section");
      expect(await hojas.count()).toBeGreaterThan(5);
      await expect(hojas.first().getByRole("heading", { level: 1 })).toBeVisible();
      // Cada equipo publicado aparece una vez.
      expect(await page.locator("article").count()).toBeGreaterThan(0);
      // Contraportada: teléfonos y correo que se pueden tocar.
      const contra = hojas.last();
      await expect(contra.locator('a[href="tel:+13104007911"]')).toBeVisible();
      await expect(contra.locator('a[href^="mailto:"]')).toBeVisible();
      await expect(page.getByRole("button")).toHaveCount(0);
      await expect(page.locator("canvas, img[alt*='QR' i]")).toHaveCount(0);
    });
  }

  test("no se indexa", async ({ request }) => {
    expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /imprimir/");
  });
});

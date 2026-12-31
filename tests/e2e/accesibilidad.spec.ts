import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/* Revisión automática WCAG 2.1 AA con axe en cada página pública y en el login del panel. */
const pages = [
  "/es",
  "/en",
  "/es/catalogo",
  "/en/catalog",
  "/es/marcas/gorlitz",
  "/en/categories/sewer-jetter-nozzles",
  "/es/catalogo/camion-combinado-pipehunter-7-15-yardas",
  "/en/catalog/jetter-pipehunter-remolque-doble-eje",
  "/es/servicios",
  "/en/services",
  "/es/cotizacion",
  "/es/contacto",
  "/en/contact",
  "/admin/login",
];

for (const path of pages) {
  test(`WCAG AA: ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    const summary = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`);
    expect(summary).toEqual([]);
  });

  test(`sin desborde horizontal: ${path}`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

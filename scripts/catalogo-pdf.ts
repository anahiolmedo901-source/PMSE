/*
 * Genera el catálogo en PDF, en español y en inglés, desde la página /imprimir/<idioma>.
 * Usa los mismos datos que el sitio, así que después de agregar equipos basta con volver a correrlo.
 *
 *   npm run build && npm run start      (en otra terminal)
 *   npm run catalogo:pdf                (o: npm run catalogo:pdf -- http://localhost:3100 carpeta-salida)
 */
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const salida = resolve(process.argv[3] ?? "catalogo-pdf");
mkdirSync(salida, { recursive: true });

// Edge en Windows; en otros sistemas, el Chromium de Playwright (npx playwright install chromium).
const browser = await chromium.launch(process.platform === "win32" ? { channel: "msedge" } : {});
try {
  for (const lang of ["es", "en"] as const) {
    const page = await browser.newPage();
    // Chromium mete las WebP al PDF sin comprimir (75 MB). En JPEG queda en unos pocos MB.
    await page.route(/\.(webp|png|jpe?g)(\?|$)/i, async (route) => {
      const res = await route.fetch();
      if (!res.ok()) return route.fulfill({ response: res });
      const jpeg = await sharp(await res.body())
        .flatten({ background: "#ffffff" })
        .resize({ width: 1600, withoutEnlargement: true })
        .jpeg({ quality: 80, mozjpeg: true })
        .toBuffer();
      await route.fulfill({ status: 200, contentType: "image/jpeg", body: jpeg });
    });
    const res = await page.goto(`${base}/imprimir/${lang}`, { waitUntil: "networkidle", timeout: 120_000 });
    if (!res?.ok()) throw new Error(`/imprimir/${lang} respondió ${res?.status()}`);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((img) => (img.complete ? null : new Promise((ok) => img.addEventListener("load", ok, { once: true })))));
    });
    const rotas = await page.evaluate(() => [...document.images].filter((img) => img.naturalWidth === 0).map((img) => img.src));
    if (rotas.length) console.warn(`Aviso (${lang}): ${rotas.length} imágenes no cargaron:\n  ${rotas.join("\n  ")}`);

    const archivo = resolve(salida, lang === "es" ? "Catalogo-PMSE-ES.pdf" : "Catalog-PMSE-EN.pdf");
    await page.pdf({ path: archivo, format: "Letter", printBackground: true, preferCSSPageSize: true });
    const hojas = await page.locator("main > section").count();
    console.log(`${archivo} · ${hojas} páginas`);
    await page.close();
  }
} finally {
  await browser.close();
}

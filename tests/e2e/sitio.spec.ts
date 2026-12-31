import { expect, test } from "@playwright/test";

test.describe("idioma", () => {
  test("/ manda al idioma del navegador", async ({ browser }) => {
    const en = await browser.newContext({ locale: "en-US", extraHTTPHeaders: { "Accept-Language": "en-US,en;q=0.9" } });
    const page = await en.newPage();
    await page.goto("/");
    await expect(page).toHaveURL(/\/en$/);
    await en.close();
  });

  test("el selector ES/EN cambia de idioma en la misma página", async ({ page, isMobile }) => {
    await page.goto("/es/catalogo");
    const en = page.locator('a[hreflang="en"]:visible');
    if (isMobile && (await en.count()) === 0) await page.getByRole("button", { name: "Menú" }).click();
    await en.first().click();
    await expect(page).toHaveURL(/\/en\/catalog$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });
});

test.describe("catálogo y cotización", () => {
  test("filtrar por categoría actualiza la lista y la URL", async ({ page }) => {
    await page.goto("/es/catalogo");
    const count = page.getByRole("status").filter({ hasText: /producto/ });
    await expect(count).toHaveText(/^Página 1 de \d+ · 1–50 de \d+ productos$/);
    const total = await count.textContent();
    const filters = page.getByRole("group", { name: "Filtrar por categoría" });
    await filters.getByRole("button").nth(1).click();
    await expect(page).toHaveURL(/#.+/);
    await expect(count).not.toHaveText(total ?? "");
    await page.getByLabel("Buscar en el catálogo").fill("zzz-no-existe");
    await expect(page.getByText("No hay equipos con esos filtros.")).toBeVisible();
  });

  test("agregar equipos y enviar la cotización", async ({ page }) => {
    let sent: Record<string, unknown> | null = null;
    await page.route("**/api/cotizacion", async (route) => {
      sent = route.request().postDataJSON();
      await route.fulfill({ status: 201, json: { folio: "PMSE-2026-9999" } });
    });

    await page.goto("/es/catalogo/camion-combinado-pipehunter-7-15-yardas");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/7 a 15 yardas/i);
    await page.getByRole("button", { name: "Agregar a cotización" }).first().click();
    await page.getByRole("link", { name: "Cotizar ahora" }).click();
    await expect(page).toHaveURL(/\/es\/cotizacion$/);
    await expect(page.getByRole("link", { name: "Camión combinado PipeHunter™ de 7 a 15 yardas" })).toBeVisible();

    await page.locator("main:visible").getByRole("button", { name: "Aumentar cantidad" }).click();

    await page.getByLabel(/Nombre completo/).fill("Ana Pérez");
    await page.getByLabel(/Empresa/).fill("Ciudad de Prueba");
    await page.getByLabel(/Tipo de cliente/).selectOption("municipality");
    await page.getByLabel(/Teléfono/).fill("310-555-0100");
    await page.getByLabel(/Correo/).fill("ana@example.com");
    await page.getByRole("button", { name: /Enviar solicitud/ }).click();

    await expect(page.getByText("PMSE-2026-9999")).toBeVisible();
    expect(sent).toMatchObject({ company: "Ciudad de Prueba", locale: "es", items: [{ slug: "camion-combinado-pipehunter-7-15-yardas", qty: 2 }] });
    // La lista se vacía después de enviar.
    await expect(page.getByRole("banner").getByRole("button", { name: "Mi cotización 0 equipos" })).toBeVisible();
  });

  test("un particular puede cotizar sin empresa", async ({ page }) => {
    let sent: Record<string, unknown> | null = null;
    await page.route("**/api/cotizacion", async (route) => {
      sent = route.request().postDataJSON();
      await route.fulfill({ status: 201, json: { folio: "PMSE-2026-9998" } });
    });
    await page.goto("/es/cotizacion");
    await expect(page.getByText("Te respondemos en menos de 24 horas hábiles")).toBeVisible();
    const empresa = page.getByLabel(/Empresa/);
    await expect(empresa).toHaveAttribute("required", "");
    await page.getByLabel(/Tipo de cliente/).selectOption("homeowner");
    await expect(empresa).not.toHaveAttribute("required", "");
    await expect(page.getByLabel("Empresa / Municipio (opcional)")).toBeVisible();
    await page.getByLabel(/Nombre completo/).fill("Ana Pérez");
    await page.getByLabel(/Teléfono/).fill("310-555-0100");
    await page.getByLabel(/Correo/).fill("ana@example.com");
    await page.getByRole("button", { name: /Enviar solicitud/ }).click();
    await expect(page.getByText("PMSE-2026-9998")).toBeVisible();
    expect(sent).toMatchObject({ company: "", clientType: "homeowner" });
  });

  test("si el servidor rechaza un campo, se marca", async ({ page }) => {
    await page.route("**/api/cotizacion", (route) => route.fulfill({ status: 422, json: { error: "invalid", fields: ["phone"] } }));
    await page.goto("/en/quote");
    await page.getByLabel(/Full name/i).fill("Ana Pérez");
    await page.getByLabel(/Company/i).fill("City of Test");
    await page.getByLabel(/Customer type/i).selectOption("contractor");
    await page.getByLabel(/Phone/i).fill("310-555-0100");
    await page.getByLabel(/Email/i).fill("ana@example.com");
    await page.getByRole("button", { name: /Send quote request|Submit/i }).click();
    await expect(page.locator("main").getByRole("alert")).toBeVisible();
    await expect(page.getByLabel(/Phone/i)).toHaveAttribute("aria-invalid", "true");
  });

  test("formulario de contacto", async ({ page }) => {
    await page.route("**/api/contacto", (route) => route.fulfill({ status: 201, json: { ok: true } }));
    await page.goto("/es/contacto");
    await page.getByLabel(/^Nombre/).fill("Luis");
    await page.getByLabel(/Correo electrónico/).fill("luis@example.com");
    await page.getByLabel(/Consulta/).fill("¿Tienen boquillas para 4000 PSI?");
    await page.getByRole("button", { name: "Enviar mensaje" }).click();
    await expect(page.getByText(/Mensaje recibido/)).toBeVisible();
  });
});

test.describe("panel", () => {
  test("sin sesión, /admin manda al login", async ({ page }) => {
    await page.goto("/admin/productos");
    await expect(page).toHaveURL(/\/admin\/login$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Portal Administrativo/i);
  });
});

test.describe("SEO", () => {
  test("canonical y hreflang en la ficha", async ({ page }) => {
    await page.goto("/en/catalog/camion-combinado-pipehunter-7-15-yardas");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/en\/catalog\/camion-combinado-pipehunter-7-15-yardas$/);
    await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute("href", /\/es\/catalogo\/camion-combinado-pipehunter-7-15-yardas$/);
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute("href", /\/es\/catalogo\/camion-combinado-pipehunter-7-15-yardas$/);
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent()) ?? "{}");
    expect(ld["@type"]).toBe("Product");
  });

  test("datos del negocio en inicio, migas en la ficha y descripciones propias", async ({ page, request }) => {
    await page.goto("/es");
    const types = await page.locator('script[type="application/ld+json"]').evaluateAll((els) => els.map((e) => JSON.parse(e.textContent ?? "{}")["@type"]));
    expect(types).toEqual(expect.arrayContaining(["LocalBusiness", "WebSite"]));
    const homeDesc = await page.locator('meta[name="description"]').getAttribute("content");
    await page.goto("/es/catalogo");
    expect(await page.locator('meta[name="description"]').getAttribute("content")).not.toBe(homeDesc);
    await page.goto("/es/contacto");
    expect(await page.locator('meta[name="description"]').getAttribute("content")).not.toBe(homeDesc);
    await page.goto("/en/catalog/camion-combinado-pipehunter-7-15-yardas");
    const crumbs = await page.locator('script[type="application/ld+json"]').evaluateAll((els) => els.map((e) => JSON.parse(e.textContent ?? "{}")).find((o) => o["@type"] === "BreadcrumbList"));
    expect(crumbs.itemListElement).toHaveLength(4);
    // www.dominio manda al dominio principal (el dominio sale del canonical, igual en cualquier build).
    await page.goto("/es");
    const siteHost = new URL((await page.locator('link[rel="canonical"]').getAttribute("href")) ?? "").host;
    const www = await request.get("/es", { headers: { host: `www.${siteHost}` }, maxRedirects: 0 });
    expect(www.status()).toBe(301);
  });

  test("sitemap y robots", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/es/catalogo/camion-combinado-pipehunter-7-15-yardas");
    expect(sitemap).toContain("/en/catalog/camion-combinado-pipehunter-7-15-yardas");
    expect(sitemap).not.toContain("/en/catalogo");
    expect(sitemap).toContain("/es/servicios");
    expect(sitemap).toContain("/en/services");
    expect(sitemap).toContain('hreflang="en"');
    expect(sitemap).not.toContain("/admin");
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toMatch(/Disallow: \/admin/);
    expect(robots).toMatch(/Sitemap: .*\/sitemap\.xml/);
  });
});

test.describe("direcciones por idioma", () => {
  test("cada idioma usa sus nombres y las mezcladas se corrigen", async ({ request }) => {
    for (const [from, to] of [
      ["/en/catalogo", "/en/catalog"],
      ["/en/catalogo/camion-combinado-pipehunter-7-15-yardas", "/en/catalog/camion-combinado-pipehunter-7-15-yardas"],
      ["/en/cotizacion", "/en/quote"],
      ["/en/servicios", "/en/services"],
      ["/es/services", "/es/servicios"],
      ["/es/catalog", "/es/catalogo"],
      ["/en/catalog/vac-con-v311hna", "/en/catalog/camion-combinado-pipehunter-7-15-yardas"],
      ["/es/catalogo/kit-boquillas-rotativas-manguera", "/es/catalogo"],
    ]) {
      const res = await request.get(from, { maxRedirects: 0 });
      expect(res.status(), from).toBe(308);
      expect(new URL(res.headers()["location"], "http://x").pathname, from).toBe(to);
    }
    for (const path of ["/en/catalog", "/en/quote", "/en/contact", "/en/privacy", "/en/services", "/es/catalogo", "/es/privacidad", "/es/servicios"]) {
      expect((await request.get(path)).status(), path).toBe(200);
    }
  });
});

test.describe("servicios", () => {
  test("la página de servicios está en el menú y lista las instalaciones", async ({ page }) => {
    await page.goto("/es/servicios");
    const main = page.locator("main:visible");
    await expect(main.getByRole("heading", { level: 1 })).toHaveText(/Servicios/i);
    await expect(main.getByRole("heading", { name: /luces de emergencia/i })).toBeVisible();
    await expect(main.getByRole("heading", { name: /cámaras de reversa/i })).toBeVisible();
    const graph = await page.locator('script[type="application/ld+json"]').evaluateAll((els) => els.flatMap((e) => JSON.parse(e.textContent ?? "{}")["@graph"] ?? []));
    expect(graph.filter((o: { "@type"?: string }) => o["@type"] === "Service")).toHaveLength(4);
    await expect(page.locator('footer:visible a[href="/es/servicios"]')).toHaveCount(1);
    await expect(page.locator('header a[href="/es/servicios"]').first()).toBeAttached();
  });

  for (const [lang, path] of [["es", "/es/servicios"], ["en", "/en/services"]]) {
    test(`el video del taller se ofrece en su idioma y no se descarga solo (${lang})`, async ({ page, request }) => {
      const pedidos: string[] = [];
      page.on("request", (r) => r.url().endsWith(".mp4") && pedidos.push(r.url()));
      await page.goto(path);
      const video = page.locator("#trabajos video");
      await video.scrollIntoViewIfNeeded();
      await expect(video).toHaveAttribute("controls", "");
      await page.waitForLoadState("networkidle");
      expect(pedidos).toEqual([]);

      const src = await video.locator("source").getAttribute("src");
      expect(src).toBe(`/brand/trabajos/taller-${lang}.mp4`);
      // Safari solo reproduce si el servidor entrega el archivo por partes.
      const parte = await request.get(src!, { headers: { Range: "bytes=0-99" } });
      expect(parte.status()).toBe(206);
      expect(parte.headers()["content-type"]).toBe("video/mp4");
      const poster = await request.get((await video.getAttribute("poster"))!);
      expect(poster.status()).toBe(200);
    });
  }
});

test.describe("imágenes de referencia", () => {
  // Ya ningún equipo publicado usa fotos de referencia (eran de los prototipos retirados);
  // la regla que las marca se prueba en tests/unit. Aquí: las fotos del fabricante no llevan el aviso.
  test("las fotos propias y del fabricante no se marcan como referencia", async ({ page }) => {
    await page.goto("/es/catalogo/camion-combinado-pipehunter-7-15-yardas");
    // Sin base de datos ni Supabase (como en GitHub) no hay fotos: se ve «Foto pendiente» y no hay aviso que revisar.
    const sinFotos = await page.getByRole("main").getByText("Foto pendiente").first().isVisible();
    test.skip(sinFotos, "sin fotos configuradas");
    await expect(page.getByRole("main").locator("img").first()).toBeVisible();
    await expect(page.getByText("Imagen de referencia")).toHaveCount(0);
    await page.goto("/es/catalogo/sierras-para-raices");
    await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("Imagen de referencia")).toHaveCount(0);
  });
});

test.describe("horario", () => {
  test("se muestra en contacto, en el pie y en los datos para buscadores", async ({ page }) => {
    await page.goto("/es/contacto");
    await expect(page.getByRole("main").getByText("Lunes a viernes, 7:00 a.m. a 4:30 p.m.")).toBeVisible();
    await expect(page.getByRole("contentinfo").getByText("Lunes a viernes, 7:00 a.m. a 4:30 p.m.")).toBeVisible();
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent()) ?? "{}");
    expect(ld.openingHoursSpecification).toMatchObject({ opens: "07:00", closes: "16:30" });
    await page.goto("/en/contact");
    await expect(page.getByRole("main").getByText("Monday to Friday, 7:00 a.m. to 4:30 p.m.")).toBeVisible();
  });
});

test.describe("no encontrado", () => {
  for (const path of ["/es/catalogo/no-existe", "/en/catalog/no-existe", "/es/pagina-inexistente"]) {
    test(`404 real con la página del sitio: ${path}`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1 })).toContainText("Página no encontrada");
      await expect(page.getByRole("banner").getByRole("button", { name: /^(Mi cotización|My quote)/ })).toBeVisible();
    });
  }
});

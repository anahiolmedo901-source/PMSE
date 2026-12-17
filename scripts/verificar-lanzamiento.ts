/*
 * Revisa que la configuración esté lista para publicar con el dominio propio.
 * Nunca imprime las claves: solo dice si funcionan.
 *
 *   npm run lanzamiento:verificar                       → revisa .env.local
 *   npm run lanzamiento:verificar -- .env.produccion    → revisa otro archivo
 *   npm run lanzamiento:verificar -- --en-linea         → además revisa el sitio ya publicado
 *
 * Sale con código 1 si algo falla (✗). Los avisos (!) no bloquean.
 */
import { existsSync } from "node:fs";

const args = process.argv.slice(2);
const online = args.includes("--en-linea");
const envFile = args.find((a) => !a.startsWith("--")) ?? ".env.local";
if (!existsSync(envFile)) {
  console.error(`No existe ${envFile}.`);
  process.exit(1);
}
process.loadEnvFile(envFile);
const env = process.env;

let failures = 0;
const ok = (msg: string) => console.log(`  ✓ ${msg}`);
const warn = (msg: string) => console.log(`  ! ${msg}`);
const fail = (msg: string) => {
  failures++;
  console.log(`  ✗ ${msg}`);
};

async function request(url: string, init?: RequestInit) {
  try {
    return await fetch(url, { ...init, redirect: "manual", signal: AbortSignal.timeout(10_000) });
  } catch {
    return null;
  }
}

console.log(`Revisando ${envFile}\n`);

// 1. Dirección del sitio
console.log("Dirección del sitio");
let siteUrl: URL | null = null;
const rawSite = env.NEXT_PUBLIC_SITE_URL ?? "";
if (!rawSite) fail("Falta NEXT_PUBLIC_SITE_URL (por ejemplo https://www.tu-dominio.com).");
else {
  try {
    siteUrl = new URL(rawSite);
    if (siteUrl.protocol !== "https:") fail("NEXT_PUBLIC_SITE_URL debe empezar con https://.");
    else if (rawSite.endsWith("/")) fail("NEXT_PUBLIC_SITE_URL no debe terminar en /.");
    else if (siteUrl.pathname !== "/") fail("NEXT_PUBLIC_SITE_URL debe ser solo el dominio, sin rutas.");
    else ok(`Sitio: ${siteUrl.origin}`);
    if (siteUrl.hostname.endsWith(".vercel.app")) warn("Es una dirección de Vercel, no el dominio propio.");
  } catch {
    fail("NEXT_PUBLIC_SITE_URL no es una dirección válida.");
  }
}
const siteDomain = siteUrl?.hostname.replace(/^www\./, "") ?? "";

// 2. Supabase
console.log("\nBase de datos (Supabase)");
const sbUrl = env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const service = env.SUPABASE_SERVICE_ROLE_KEY ?? "";
if (!sbUrl || !anon) fail("Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY.");
else {
  const r = await request(`${sbUrl}/rest/v1/products?select=slug&limit=1`, { headers: { apikey: anon } });
  if (r?.ok) ok("Clave pública: lee el catálogo.");
  else fail(`Clave pública: no se pudo leer el catálogo (${r?.status ?? "sin conexión"}).`);
}
if (!service) fail("Falta SUPABASE_SERVICE_ROLE_KEY.");
else if (sbUrl) {
  const r = await request(`${sbUrl}/auth/v1/admin/users?per_page=1`, {
    headers: { apikey: service, Authorization: `Bearer ${service}` },
  });
  if (r?.ok) ok("Clave secreta: válida.");
  else fail(`Clave secreta: rechazada (${r?.status ?? "sin conexión"}).`);
}
for (const [name, value] of Object.entries(env)) {
  if (name.startsWith("NEXT_PUBLIC_") && /SECRET|SERVICE_ROLE|RESEND/.test(name) && value) {
    fail(`${name}: una clave secreta nunca lleva el prefijo NEXT_PUBLIC_.`);
  }
}

// 3. Correos
console.log("\nCorreos (Resend)");
const resendKey = env.RESEND_API_KEY ?? "";
if (!resendKey) fail("Falta RESEND_API_KEY: no saldrían avisos ni confirmaciones.");
else if (!resendKey.startsWith("re_")) fail("RESEND_API_KEY no parece una clave de Resend (empiezan con re_).");
else {
  const r = await request("https://api.resend.com/domains", { headers: { Authorization: `Bearer ${resendKey}` } });
  const body = r ? await r.text() : "";
  if (r?.ok) {
    ok("Clave de Resend: válida.");
    try {
      const domains = (JSON.parse(body).data ?? []) as { name: string; status: string }[];
      const mine = domains.find((d) => siteDomain && (d.name === siteDomain || siteDomain.endsWith(`.${d.name}`) || d.name.endsWith(siteDomain)));
      if (!mine) warn(`El dominio ${siteDomain || "del sitio"} no está agregado en Resend → Domains.`);
      else if (mine.status !== "verified") fail(`El dominio ${mine.name} está en Resend pero sin verificar (${mine.status}): revisa los registros DNS.`);
      else ok(`Dominio ${mine.name} verificado en Resend.`);
    } catch {
      /* sin lista de dominios */
    }
  } else if (r?.status === 401 && body.includes("restricted")) {
    ok("Clave de Resend: válida (solo envío; la verificación del dominio se revisa en resend.com → Domains).");
  } else fail(`Clave de Resend: rechazada (${r?.status ?? "sin conexión"}).`);
}
const from = env.EMAIL_FROM ?? "";
const fromAddress = from.match(/<([^>]+)>/)?.[1] ?? from;
const fromDomain = fromAddress.split("@")[1]?.toLowerCase() ?? "";
if (!from) fail("Falta EMAIL_FROM (por ejemplo PMSE <cotizaciones@tu-dominio.com>).");
else if (fromDomain === "resend.dev") fail("EMAIL_FROM usa resend.dev: solo llegaría al correo de la cuenta de Resend. Usa tu dominio.");
else if (siteDomain && fromDomain !== siteDomain && !fromDomain.endsWith(`.${siteDomain}`)) {
  warn(`EMAIL_FROM (${fromDomain}) no es del dominio del sitio (${siteDomain}). Está bien si ese dominio también está verificado en Resend.`);
} else ok(`Remitente: ${from}`);

// 4. Anti-spam
console.log("\nAnti-spam (Cloudflare Turnstile)");
const tsSite = env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
const tsSecret = env.TURNSTILE_SECRET_KEY ?? "";
if (!tsSite && !tsSecret) warn("Sin Turnstile: los formularios funcionan, pero sin protección contra spam.");
else if (!tsSite || !tsSecret) fail("Turnstile necesita las dos claves (pública y secreta).");
else if (tsSite.startsWith("1x0000") || tsSite.startsWith("2x0000") || tsSite.startsWith("3x0000")) fail("Turnstile usa claves de prueba de Cloudflare.");
else {
  const r = await request("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ secret: tsSecret, response: "prueba" }),
  });
  const codes: string[] = r ? ((await r.json().catch(() => ({}))) as { "error-codes"?: string[] })["error-codes"] ?? [] : [];
  if (codes.includes("invalid-input-secret")) fail("Clave secreta de Turnstile rechazada.");
  else if (r) ok("Claves de Turnstile presentes; la secreta es válida. Agrega el dominio en los Hostnames del widget.");
  else fail("No se pudo contactar a Cloudflare.");
}

// 5. Buscadores (opcional)
console.log("\nBuscadores");
if (env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION) ok("Código de verificación de Google Search Console presente.");
else warn("Sin NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION (opcional; también se puede verificar por DNS).");

// 6. Sitio publicado
if (online && siteUrl) {
  console.log(`\nSitio publicado (${siteUrl.origin})`);
  const home = await request(`${siteUrl.origin}/es`);
  if (home?.status === 200) ok("/es responde.");
  else fail(`/es respondió ${home?.status ?? "sin conexión"}.`);

  const http = await request(`http://${siteUrl.host}/es`);
  const loc = http?.headers.get("location") ?? "";
  if (http && http.status >= 300 && http.status < 400 && loc.startsWith("https://")) ok("http redirige a https.");
  else fail("http:// no redirige a https://.");

  const otherHost = siteUrl.hostname.startsWith("www.") ? siteUrl.hostname.slice(4) : `www.${siteUrl.hostname}`;
  const other = await request(`https://${otherHost}/es`);
  if (other && other.status >= 300 && other.status < 400 && (other.headers.get("location") ?? "").includes(siteUrl.hostname)) {
    ok(`${otherHost} redirige a ${siteUrl.hostname}.`);
  } else warn(`${otherHost} no redirige a ${siteUrl.hostname} (agrégalo en Vercel → Domains).`);

  const robots = await request(`${siteUrl.origin}/robots.txt`);
  const robotsText = robots?.ok ? await robots.text() : "";
  if (robotsText.includes(`${siteUrl.origin}/sitemap.xml`)) ok("robots.txt apunta al sitemap del dominio.");
  else fail("robots.txt no apunta a este dominio: revisa NEXT_PUBLIC_SITE_URL en Vercel y vuelve a desplegar.");

  const sitemap = await request(`${siteUrl.origin}/sitemap.xml`);
  const sitemapText = sitemap?.ok ? await sitemap.text() : "";
  if (sitemapText.includes(`${siteUrl.origin}/es/catalogo`)) ok("sitemap.xml usa el dominio.");
  else fail("sitemap.xml no usa este dominio.");

  const canonical = home?.ok ? (await home.text()).match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? "" : "";
  if (canonical.startsWith(siteUrl.origin)) ok("Canonical con el dominio.");
  else fail(`Canonical incorrecto: ${canonical || "no encontrado"}.`);

  const admin = await request(`${siteUrl.origin}/admin/login`);
  if (admin?.headers.get("x-robots-tag")?.includes("noindex")) ok("El panel no se indexa.");
  else fail("El panel no tiene X-Robots-Tag: noindex.");
}

console.log(failures ? `\n${failures} problema(s) por resolver.` : "\nTodo listo.");
process.exit(failures ? 1 : 0);

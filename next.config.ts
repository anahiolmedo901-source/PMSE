import type { NextConfig } from "next";

// Fotos guardadas en Supabase Storage.
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : undefined;

/*
 * Cabeceras de seguridad para todas las páginas:
 * - nadie puede mostrar el sitio (ni el panel) dentro de un marco de otro sitio (clickjacking);
 * - el navegador solo carga scripts, estilos, fotos y conexiones de los orígenes que usamos
 *   (el propio sitio, Supabase para las fotos y Cloudflare Turnstile contra spam);
 * - https obligatorio y sin pistas de la tecnología del servidor.
 * 'unsafe-inline' en scripts lo necesita Next.js para sus scripts propios sin forzar
 * que cada página se arme en cada visita.
 */
const isProd = process.env.NODE_ENV === "production";
const supabaseOrigin = supabaseHost ? `https://${supabaseHost}` : "";
const turnstile = "https://challenges.cloudflare.com";
// Barra de comentarios de Vercel, solo en las vistas previas.
const vercelLive = process.env.VERCEL_ENV === "preview" ? "https://vercel.live" : "";

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isProd ? "" : " 'unsafe-eval'"} ${turnstile} ${vercelLive}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabaseOrigin} ${vercelLive}`,
  "font-src 'self' data:",
  `connect-src 'self' ${supabaseOrigin} ${turnstile} ${vercelLive}`,
  `frame-src ${turnstile} ${vercelLive}`,
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isProd ? ["upgrade-insecure-requests"] : []),
]
  .map((d) => d.replace(/\s+/g, " ").trim())
  .join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  ...(isProd ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    // Equipos de ejemplo que se quitaron del catálogo (diciembre de 2026): sus direcciones
    // mandan al equipo PipeHunter™ más parecido, o al catálogo si no hay uno equivalente.
    const retired: [string, string][] = [
      ["vac-con-v311hna", "camion-combinado-pipehunter-7-15-yardas"],
      ["camion-combinado-v311hna", "camion-combinado-pipehunter-7-15-yardas"],
      ["hydro-jetter-remolque-4000-psi", "jetter-pipehunter-remolque-doble-eje"],
      ["camara-cctv-autonivelante-200-ft", "camara-pipehunter-jet-eye"],
      ["sistema-succion-bajo-cono-3200-cfm", "camion-de-vacio-vachunter"],
      ["destapadora-electrica-residencial", ""],
      ["kit-boquillas-rotativas-manguera", ""],
    ];
    // Las páginas de marcas y categorías se eligen desde el catálogo; no hay un índice aparte.
    const indexes = [
      { source: "/es/:lista(marcas|categorias|brands|categories)", destination: "/es/catalogo", permanent: false },
      { source: "/en/:lista(marcas|categorias|brands|categories)", destination: "/en/catalog", permanent: false },
    ];
    return retired
      .flatMap(([from, to]) => [
        { source: `/es/:catalogo(catalogo|catalog)/${from}`, destination: to ? `/es/catalogo/${to}` : "/es/catalogo", permanent: true },
        { source: `/en/:catalogo(catalogo|catalog)/${from}`, destination: to ? `/en/catalog/${to}` : "/en/catalog", permanent: true },
      ])
      .concat(indexes);
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  images: {
    remotePatterns: supabaseHost ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }] : [],
  },
  experimental: {
    // Fotos del panel: hasta 10 MB por archivo (se reducen y pasan a WebP al guardarlas).
    serverActions: { bodySizeLimit: "11mb" },
    proxyClientMaxBodySize: "11mb",
    // Hostinger no deja que el compilador hable con sus procesos auxiliares por TCP local
    // (ECONNREFUSED 127.0.0.1 al procesar globals.css): se usan hilos en su lugar.
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

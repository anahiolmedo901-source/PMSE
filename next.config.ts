import type { NextConfig } from "next";

// Fotos guardadas en Supabase Storage.
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : undefined;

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
    // Dirección anterior del camión combinado (cambió de nombre).
    return [
      { source: "/es/:catalogo(catalogo|catalog)/vac-con-v311hna", destination: "/es/catalogo/camion-combinado-v311hna", permanent: true },
      { source: "/en/:catalogo(catalogo|catalog)/vac-con-v311hna", destination: "/en/catalog/camion-combinado-v311hna", permanent: true },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  images: {
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }]
      : [],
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

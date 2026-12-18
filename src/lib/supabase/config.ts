import { isSafeImagePath, localImageUrl } from "@/lib/fotos-rutas";

/*
 * Claves de Supabase (Settings → API en el panel de Supabase).
 * Mientras no estén en .env.local, el sitio usa los datos locales de src/data/catalog.ts.
 */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

/** Con MySQL (versión Hostinger) las fotos están en la carpeta del servidor, en /fotos/... */
const localImages = Boolean(process.env.DATABASE_URL);

/**
 * Ruta guardada en la base → URL pública: /fotos/... con MySQL, o el bucket "catalogo"
 * de Supabase. Las rutas que empiezan con "/" son de /public.
 */
export function storageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith("/") || path.startsWith("http")) return path;
  if (localImages) return isSafeImagePath(path) ? localImageUrl(path) : null;
  // Sin Supabase no hay de dónde servir el bucket: mejor «Foto pendiente» que una imagen rota.
  if (!supabaseUrl) return null;
  return `${supabaseUrl}/storage/v1/object/public/catalogo/${path.split("/").map(encodeURIComponent).join("/")}`;
}

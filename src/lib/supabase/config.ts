/*
 * Claves de Supabase (Settings → API en el panel de Supabase).
 * Mientras no estén en .env.local, el sitio usa los datos locales de src/data/catalog.ts.
 */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

/** Ruta guardada en la base (bucket "catalogo") → URL pública. Las rutas que empiezan con "/" son de /public. */
export function storageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith("/") || path.startsWith("http")) return path;
  return `${supabaseUrl}/storage/v1/object/public/catalogo/${path.split("/").map(encodeURIComponent).join("/")}`;
}

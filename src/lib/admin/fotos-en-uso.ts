import "server-only";
import type { createSessionClient } from "@/lib/supabase/session";

type Db = Awaited<ReturnType<typeof createSessionClient>>;

/**
 * ¿Alguna fila sigue usando esta foto? Las categorías reutilizan fotos de los equipos,
 * así que antes de borrar el archivo de Storage hay que comprobar que nadie más la muestra.
 * Si no se puede comprobar, se responde que sí (mejor dejar un archivo que romper una foto).
 */
export async function isImageInUse(db: Db, path: string): Promise<boolean> {
  const checks = await Promise.all([
    db.from("product_images").select("id", { count: "exact", head: true }).eq("path", path),
    db.from("categories").select("id", { count: "exact", head: true }).eq("image_path", path),
    db.from("hero_slides").select("id", { count: "exact", head: true }).eq("image_desktop", path),
    db.from("hero_slides").select("id", { count: "exact", head: true }).eq("image_mobile", path),
  ]);
  return checks.some((r) => r.error || (r.count ?? 0) > 0);
}

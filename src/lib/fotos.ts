import "server-only";
import { createServiceClient } from "@/lib/supabase/server";

/*
 * Borra el archivo de una foto que se quitó del catálogo.
 * Por ahora las fotos siguen en Supabase Storage; en la fase 3 pasan a una carpeta
 * del servidor y solo cambia este archivo.
 * Las rutas que empiezan con "/" son fotos de /public: no se borran.
 */
export async function deleteStoredImage(path: string) {
  if (!path || path.startsWith("/") || path.includes("..")) return;
  const db = createServiceClient();
  if (!db) return;
  const { error } = await db.storage.from("catalogo").remove([path]);
  if (error) console.error("[fotos] no se pudo borrar el archivo", error.message);
}

"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabaseAnonKey, supabaseUrl } from "./config";

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_BYTES = 10 * 1024 * 1024;

/**
 * Sube una foto al bucket "catalogo" desde el navegador, con la sesión del panel.
 * Storage revisa con RLS que el usuario sea admin o editor.
 * Devuelve la ruta guardada, por ejemplo productos/<id>/1734400000000-frente.jpg.
 */
export async function uploadCatalogImage(file: File, folder: string): Promise<string> {
  if (!ALLOWED.includes(file.type)) throw new Error("type");
  if (file.size > MAX_BYTES) throw new Error("size");

  const base = file.name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(-60);
  const path = `${folder}/${Date.now()}-${base || "foto"}`;

  const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);
  const { error } = await supabase.storage.from("catalogo").upload(path, file, {
    contentType: file.type,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw error;
  return path;
}

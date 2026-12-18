/*
 * Copia todas las fotos del bucket "catalogo" de Supabase a la carpeta del servidor
 * (versión Hostinger / MySQL). Se puede correr varias veces: salta las que ya están.
 *
 *   npm run fotos:copiar                 # a UPLOADS_DIR o, si no está, a ./uploads
 *   npm run fotos:copiar -- C:/ruta      # a otra carpeta
 *
 * Lee NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY de .env.local.
 * Las rutas quedan iguales que en la base (productos/<id>/foto.webp...), así que la
 * base exportada con npm run mysql:exportar ya apunta a estos archivos.
 */
import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { isSafeImagePath } from "../src/lib/fotos-rutas.ts";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY en .env.local.");
  process.exit(1);
}
const dest = path.resolve(process.argv[2] || process.env.UPLOADS_DIR || "uploads");
const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const bucket = supabase.storage.from("catalogo");

/** Lista todos los archivos del bucket, entrando en cada carpeta. */
async function listAll(prefix = ""): Promise<{ path: string; size: number }[]> {
  const files: { path: string; size: number }[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await bucket.list(prefix, { limit: 1000, offset, sortBy: { column: "name", order: "asc" } });
    if (error) throw new Error(`No se pudo listar «${prefix || "/"}»: ${error.message}`);
    for (const item of data) {
      const full = prefix ? `${prefix}/${item.name}` : item.name;
      if (item.id === null) files.push(...(await listAll(full)));
      else if (item.name !== ".emptyFolderPlaceholder") files.push({ path: full, size: Number(item.metadata?.size ?? 0) });
    }
    if (data.length < 1000) return files;
  }
}

const files = await listAll();
console.log(`${files.length} archivos en Supabase → ${dest}`);
let copied = 0;
let skipped = 0;
const failed: string[] = [];

for (const file of files) {
  if (!isSafeImagePath(file.path)) {
    failed.push(`${file.path} (nombre no válido)`);
    continue;
  }
  const target = path.join(dest, ...file.path.split("/"));
  if (existsSync(target) && (!file.size || statSync(target).size === file.size)) {
    skipped++;
    continue;
  }
  const { data, error } = await bucket.download(file.path);
  if (error || !data) {
    failed.push(`${file.path} (${error?.message ?? "sin datos"})`);
    continue;
  }
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, Buffer.from(await data.arrayBuffer()));
  copied++;
  if (copied % 25 === 0) console.log(`  ${copied} copiadas…`);
}

console.log(`Listo: ${copied} copiadas, ${skipped} ya estaban.`);
if (failed.length) {
  console.error(`No se pudieron copiar ${failed.length}:`);
  for (const f of failed) console.error(`  - ${f}`);
  process.exit(1);
}

import "server-only";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { isMysqlConfigured } from "@/lib/db/mysql";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, imageFileName, isSafeImagePath, isUploadFolder } from "@/lib/fotos-rutas";
import { createServiceClient } from "@/lib/supabase/server";

/*
 * Fotos del catálogo en una carpeta del servidor (versión Hostinger / MySQL).
 * UPLOADS_DIR debe estar FUERA de la carpeta de la app, para que no se borre al
 * volver a publicar. Sin UPLOADS_DIR se usa ./uploads (para trabajar en local).
 */
// turbopackIgnore: la carpeta se decide al correr, no al compilar (no empaquetar el proyecto).
export const UPLOADS_DIR = path.resolve(/* turbopackIgnore: true */ process.env.UPLOADS_DIR || path.join(/* turbopackIgnore: true */ process.cwd(), "uploads"));

/** Ruta en disco de una foto, o null si la ruta no es segura. */
export function diskPath(relative: string): string | null {
  if (!isSafeImagePath(relative)) return null;
  const full = path.resolve(/* turbopackIgnore: true */ UPLOADS_DIR, relative);
  return full.startsWith(UPLOADS_DIR + path.sep) ? full : null;
}

export class ImageError extends Error {}

/**
 * Guarda una foto subida desde el panel: la endereza según la cámara, la reduce a
 * 2400 px como máximo y la pasa a WebP (más ligera). Devuelve la ruta relativa.
 */
export async function saveUploadedImage(file: File, folder: string): Promise<string> {
  if (!isUploadFolder(folder)) throw new ImageError("carpeta");
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) throw new ImageError("tipo");
  if (file.size === 0 || file.size > MAX_IMAGE_BYTES) throw new ImageError("tamaño");

  let webp: Buffer;
  try {
    webp = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 60_000_000 })
      .rotate()
      .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    throw new ImageError("imagen dañada");
  }

  const relative = `${folder}/${imageFileName(file.name)}`;
  const full = diskPath(relative);
  if (!full) throw new ImageError("ruta");
  await mkdir(/* turbopackIgnore: true */ path.dirname(full), { recursive: true });
  await writeFile(/* turbopackIgnore: true */ full, webp, { flag: "wx" });
  return relative;
}

export async function readStoredImage(relative: string): Promise<Buffer | null> {
  const full = diskPath(relative);
  if (!full) return null;
  try {
    return await readFile(/* turbopackIgnore: true */ full);
  } catch {
    return null;
  }
}

/**
 * Borra el archivo de una foto que se quitó del catálogo.
 * Las rutas que empiezan con "/" son fotos de /public: no se borran.
 */
export async function deleteStoredImage(relative: string) {
  if (!relative || relative.startsWith("/")) return;
  if (isMysqlConfigured) {
    const full = diskPath(relative);
    if (!full) return;
    await unlink(/* turbopackIgnore: true */ full).catch((err: NodeJS.ErrnoException) => {
      if (err.code !== "ENOENT") console.error("[fotos] no se pudo borrar el archivo", err.message);
    });
    return;
  }
  const db = createServiceClient();
  if (!db) return;
  const { error } = await db.storage.from("catalogo").remove([relative]);
  if (error) console.error("[fotos] no se pudo borrar el archivo", error.message);
}

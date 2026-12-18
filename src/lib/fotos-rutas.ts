/*
 * Reglas de nombres y rutas de las fotos del catálogo. Sin dependencias del servidor:
 * lo usan el sitio, el panel, los scripts y las pruebas.
 *
 * Una foto se guarda en la base con su ruta relativa, por ejemplo
 * "productos/<id>/1734400000000-frente.webp" o "carrusel/1734400000000-portada.webp".
 */

/** Tipos de imagen que se aceptan al subir. */
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
/** Tamaño máximo del archivo original (se reduce y pasa a WebP al guardarlo). */
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

/** Ruta relativa segura: letras, números, punto, guion y guion bajo; sin «..» ni rutas absolutas. */
const SAFE = /^[A-Za-z0-9][\w.-]*(?:\/[A-Za-z0-9][\w.-]*)*$/;

export function isSafeImagePath(path: string): boolean {
  return path.length <= 300 && SAFE.test(path) && !path.split("/").some((part) => part === ".." || part === ".");
}

/** Nombre de archivo nuevo a partir del original: "Frente Camión.JPG" → "1734400000000-frente-camion.webp". */
export function imageFileName(original: string, now = Date.now()): string {
  const base = original
    .replace(/\.[^.]+$/, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
  return `${now}-${base || "foto"}.webp`;
}

/** Carpeta donde se puede subir: la de un producto o la del carrusel. */
export function isUploadFolder(folder: string): boolean {
  return folder === "carrusel" || /^productos\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(folder);
}

/** URL pública de una foto guardada en la carpeta del servidor. */
export function localImageUrl(path: string): string {
  return `/fotos/${path.split("/").map(encodeURIComponent).join("/")}`;
}

const TYPES: Record<string, string> = {
  webp: "image/webp",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  avif: "image/avif",
  gif: "image/gif",
};

/** Tipo de contenido por extensión. null = no es una foto que se sirva. */
export function imageContentType(path: string): string | null {
  return TYPES[path.split(".").pop()?.toLowerCase() ?? ""] ?? null;
}

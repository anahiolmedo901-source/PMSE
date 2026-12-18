import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/fotos-rutas";

/** Revisa la foto en el navegador (para no subir de balde) y la prepara para enviarla. */
export function checkImageFile(file: File): FormData {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) throw new Error("tipo");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("tamaño");
  const form = new FormData();
  form.set("file", file);
  return form;
}

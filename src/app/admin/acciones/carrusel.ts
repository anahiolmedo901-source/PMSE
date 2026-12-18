"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { CATALOG_ROLES, guardAction, type ActionResult } from "@/lib/admin/auth";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { deleteSlideRow, isImageInUse, saveSlideRow, setSlideImageRow, toggleSlideRow } from "@/lib/admin/datos";
import { CATALOG_TAG } from "@/lib/catalog";
import { deleteStoredImage, ImageError, saveUploadedImage } from "@/lib/fotos";

const optional = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((s) => (s === "" ? null : s));

const slideSchema = z.object({
  title_es: z.string().trim().min(2).max(140),
  title_en: optional(140),
  desc_es: optional(400),
  desc_en: optional(400),
  sort_order: z.coerce.number().int().min(0).max(999),
  is_active: z.boolean(),
});

export async function saveSlide(_prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(CATALOG_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };

  const parsed = slideSchema.safeParse({
    title_es: String(form.get("title_es") ?? ""),
    title_en: String(form.get("title_en") ?? ""),
    desc_es: String(form.get("desc_es") ?? ""),
    desc_en: String(form.get("desc_en") ?? ""),
    sort_order: String(form.get("sort_order") ?? "0"),
    is_active: form.get("is_active") === "on",
  });
  if (!parsed.success) return { ok: false, error: t.common.error };

  const id = String(form.get("id") ?? "");
  if (id && !z.uuid().safeParse(id).success) return { ok: false, error: t.common.error };
  const saved = await saveSlideRow(id || null, parsed.data, ctx.user.id).catch(() => null);
  if (!saved) return { ok: false, error: t.common.error };
  updateTag(CATALOG_TAG);
  return { ok: true, message: t.common.saved, id: saved };
}

export async function toggleSlide(id: string, active: boolean) {
  const ctx = await guardAction(CATALOG_ROLES);
  if (!ctx) return;
  if (!z.uuid().safeParse(id).success || typeof active !== "boolean") return;
  await toggleSlideRow(id, active, ctx.user.id);
  updateTag(CATALOG_TAG);
}

export async function deleteSlide(id: string) {
  const ctx = await guardAction(CATALOG_ROLES);
  if (!ctx) return;
  if (!z.uuid().safeParse(id).success) return;
  const image = await deleteSlideRow(id, ctx.user.id);
  if (image?.startsWith("carrusel/") && !(await isImageInUse(image))) await deleteStoredImage(image);
  updateTag(CATALOG_TAG);
}

/** Sube la imagen de una diapositiva (campo "file") y borra la anterior. */
export async function uploadSlideImage(id: string, form: FormData): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(CATALOG_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };
  const file = form.get("file");
  if (!z.uuid().safeParse(id).success || !(file instanceof File)) return { ok: false, error: t.prod.uploadError };

  let path: string;
  try {
    path = await saveUploadedImage(file, "carrusel");
  } catch (err) {
    if (!(err instanceof ImageError)) console.error("[fotos]", err instanceof Error ? err.message : err);
    return { ok: false, error: t.prod.uploadError };
  }
  const previous = await setSlideImageRow(id, path, ctx.user.id).catch((err: unknown) => {
    console.error("[carrusel]", err instanceof Error ? err.message : err);
    return undefined;
  });
  if (previous === undefined) {
    await deleteStoredImage(path);
    return { ok: false, error: t.prod.uploadError };
  }
  if (previous?.startsWith("carrusel/") && previous !== path && !(await isImageInUse(previous))) await deleteStoredImage(previous);
  updateTag(CATALOG_TAG);
  return { ok: true };
}

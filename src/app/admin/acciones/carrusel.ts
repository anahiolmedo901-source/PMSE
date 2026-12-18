"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { CATALOG_ROLES, guardAction, type ActionResult } from "@/lib/admin/auth";
import { isImageInUse } from "@/lib/admin/fotos-en-uso";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { CATALOG_TAG } from "@/lib/catalog";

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
  const { data, error } = id
    ? await ctx.supabase.from("hero_slides").update(parsed.data).eq("id", id).select("id").single()
    : await ctx.supabase.from("hero_slides").insert(parsed.data).select("id").single();
  if (error) return { ok: false, error: t.common.error };
  updateTag(CATALOG_TAG);
  return { ok: true, message: t.common.saved, id: data.id };
}

export async function toggleSlide(id: string, active: boolean) {
  const ctx = await guardAction(CATALOG_ROLES);
  if (!ctx) return;
  if (!z.uuid().safeParse(id).success || typeof active !== "boolean") return;
  await ctx.supabase.from("hero_slides").update({ is_active: active }).eq("id", id);
  updateTag(CATALOG_TAG);
}

export async function deleteSlide(id: string) {
  const ctx = await guardAction(CATALOG_ROLES);
  if (!ctx) return;
  if (!z.uuid().safeParse(id).success) return;
  const { data: slide } = await ctx.supabase.from("hero_slides").select("image_desktop").eq("id", id).maybeSingle();
  const { error } = await ctx.supabase.from("hero_slides").delete().eq("id", id);
  if (!error && slide?.image_desktop?.startsWith("carrusel/") && !(await isImageInUse(ctx.supabase, slide.image_desktop))) {
    await ctx.supabase.storage.from("catalogo").remove([slide.image_desktop]);
  }
  updateTag(CATALOG_TAG);
}

/** Guarda la imagen que el navegador ya subió a Storage y borra la anterior. */
export async function setSlideImage(id: string, path: string): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(CATALOG_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };
  if (!z.uuid().safeParse(id).success || !path.startsWith("carrusel/") || path.includes("..")) {
    return { ok: false, error: t.prod.uploadError };
  }

  const { data: slide } = await ctx.supabase.from("hero_slides").select("image_desktop").eq("id", id).maybeSingle();
  const { error } = await ctx.supabase.from("hero_slides").update({ image_desktop: path, image_mobile: path }).eq("id", id);
  if (error) return { ok: false, error: t.prod.uploadError };
  if (slide?.image_desktop?.startsWith("carrusel/") && slide.image_desktop !== path && !(await isImageInUse(ctx.supabase, slide.image_desktop))) {
    await ctx.supabase.storage.from("catalogo").remove([slide.image_desktop]);
  }
  updateTag(CATALOG_TAG);
  return { ok: true };
}

"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { CATALOG_ROLES, guardAction, type ActionResult } from "@/lib/admin/auth";
import { isImageInUse } from "@/lib/admin/fotos-en-uso";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { CATALOG_TAG } from "@/lib/catalog";

const line = z.string().trim().max(240);
/** Textarea con un elemento por línea → lista sin vacíos. */
const lines = z
  .string()
  .default("")
  .transform((s) => s.split(/\r?\n/).map((x) => x.trim()).filter(Boolean))
  .pipe(z.array(line).max(40));
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((s) => (s === "" ? null : s));
const kpi = z.string().trim().max(60).default("");

const productSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120),
  sku: z.string().trim().min(1).max(40),
  category_id: z.string().regex(/^[a-z0-9-]+$/),
  condition: z.enum(["new", "refurbished", "used"]),
  availability: z.enum(["available", "on_order", "sold"]),
  status: z.enum(["draft", "published", "archived"]),
  featured: z.boolean(),
  sort_order: z.coerce.number().int().min(0).max(9999),
  name_es: z.string().trim().min(2).max(160),
  name_en: optionalText(160),
  summary_es: optionalText(1200),
  summary_en: optionalText(1200),
  specs_es: lines,
  specs_en: lines,
  apps_es: lines,
  apps_en: lines,
  incl_es: lines,
  incl_en: lines,
  kpi_pressure_es: kpi,
  kpi_pressure_en: kpi,
  kpi_flow_es: kpi,
  kpi_flow_en: kpi,
  kpi_capacity_es: kpi,
  kpi_capacity_en: kpi,
  kpi_format_es: kpi,
  kpi_format_en: kpi,
});

const TEXT_FIELDS = Object.keys(productSchema.shape).filter((k) => k !== "featured");

export type ProductFormResult = ActionResult & { fields?: string[] };

export async function saveProduct(_prev: ProductFormResult | null, form: FormData): Promise<ProductFormResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(CATALOG_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };

  const raw: Record<string, unknown> = { featured: form.get("featured") === "on" };
  for (const key of TEXT_FIELDS) raw[key] = String(form.get(key) ?? "");
  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: t.common.error, fields: [...new Set(parsed.error.issues.map((i) => String(i.path[0])))] };
  }

  const d = parsed.data;
  const both = (es: string, en: string) => ({ es, en: en || es });
  const row = {
    slug: d.slug,
    sku: d.sku,
    category_id: d.category_id,
    condition: d.condition,
    availability: d.availability,
    status: d.status,
    featured: d.featured,
    sort_order: d.sort_order,
    name_es: d.name_es,
    name_en: d.name_en,
    summary_es: d.summary_es,
    summary_en: d.summary_en,
    specs_es: d.specs_es,
    specs_en: d.specs_en,
    apps_es: d.apps_es,
    apps_en: d.apps_en,
    incl_es: d.incl_es,
    incl_en: d.incl_en,
    kpis: {
      pressure: both(d.kpi_pressure_es, d.kpi_pressure_en),
      flow: both(d.kpi_flow_es, d.kpi_flow_en),
      capacity: both(d.kpi_capacity_es, d.kpi_capacity_en),
      format: both(d.kpi_format_es, d.kpi_format_en),
    },
  };

  const id = String(form.get("id") ?? "");
  const query = id
    ? ctx.supabase.from("products").update(row).eq("id", id).select("id").single()
    : ctx.supabase.from("products").insert(row).select("id").single();
  const { data, error } = await query;

  if (error) {
    if (error.code === "23505") return { ok: false, error: t.prod.slugTaken, fields: ["slug", "sku"] };
    return { ok: false, error: t.common.error };
  }
  updateTag(CATALOG_TAG);
  if (!id) redirect(`/admin/productos/${data.id}?creado=1`);
  return { ok: true, message: t.common.saved, id: data.id };
}

export async function archiveProduct(id: string) {
  const ctx = await guardAction(CATALOG_ROLES);
  if (!ctx) return;
  await ctx.supabase.from("products").update({ status: "archived", featured: false }).eq("id", id);
  updateTag(CATALOG_TAG);
  redirect("/admin/productos");
}

/** Registra una foto que el navegador ya subió a Storage. */
export async function addProductImage(productId: string, path: string): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(CATALOG_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };
  if (!z.uuid().safeParse(productId).success || !path.startsWith(`productos/${productId}/`) || path.includes("..")) {
    return { ok: false, error: t.prod.uploadError };
  }

  const { data: last } = await ctx.supabase
    .from("product_images")
    .select("sort_order")
    .eq("product_id", productId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await ctx.supabase
    .from("product_images")
    .insert({ product_id: productId, path, sort_order: (last?.sort_order ?? -1) + 1 });
  if (error) return { ok: false, error: t.prod.uploadError };
  updateTag(CATALOG_TAG);
  return { ok: true };
}

export async function deleteProductImage(imageId: string): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(CATALOG_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };

  const { data: image } = await ctx.supabase.from("product_images").select("path").eq("id", imageId).maybeSingle();
  if (!image) return { ok: false, error: t.common.error };
  const { error } = await ctx.supabase.from("product_images").delete().eq("id", imageId);
  if (error) return { ok: false, error: t.common.error };
  // Las rutas que empiezan con "/" son fotos de /public; no están en Storage.
  if (!image.path.startsWith("/") && !(await isImageInUse(ctx.supabase, image.path))) {
    await ctx.supabase.storage.from("catalogo").remove([image.path]);
  }
  updateTag(CATALOG_TAG);
  return { ok: true };
}

/** Pone una foto como principal (la primera del orden). */
export async function setMainImage(imageId: string): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(CATALOG_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };

  const { data: image } = await ctx.supabase.from("product_images").select("product_id").eq("id", imageId).maybeSingle();
  if (!image) return { ok: false, error: t.common.error };
  const { data: first } = await ctx.supabase
    .from("product_images")
    .select("sort_order")
    .eq("product_id", image.product_id)
    .order("sort_order")
    .limit(1)
    .single();
  const { error } = await ctx.supabase
    .from("product_images")
    .update({ sort_order: (first?.sort_order ?? 0) - 1 })
    .eq("id", imageId);
  if (error) return { ok: false, error: t.common.error };
  updateTag(CATALOG_TAG);
  return { ok: true };
}

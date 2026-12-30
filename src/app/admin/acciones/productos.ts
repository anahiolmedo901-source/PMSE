"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { CATALOG_ROLES, guardAction, type ActionResult } from "@/lib/admin/auth";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import {
  addProductImageRow,
  archiveProductRow,
  deleteProductForeverRow,
  deleteProductImageRow,
  isImageInUse,
  restoreProductRow,
  saveProductRow,
  setMainImageRow,
} from "@/lib/admin/datos";
import { CATALOG_TAG } from "@/lib/catalog";
import { deleteStoredImage, ImageError, saveUploadedImage } from "@/lib/fotos";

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
  // Se acomoda sola: "Hydro Jetter 4000" → "hydro-jetter-4000".
  slug: z
    .string()
    .transform((s) =>
      s
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, ""),
    )
    .pipe(z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120)),
  sku: z.string().trim().min(1).max(40),
  category_id: z.string().regex(/^[a-z0-9-]+$/),
  condition: z.enum(["new", "refurbished", "used"]),
  availability: z.enum(["available", "on_order", "sold"]),
  status: z.enum(["draft", "published", "archived"]),
  featured: z.boolean(),
  show_price: z.boolean(),
  // Precio de lista en USD; vacío = sin precio (se cotiza).
  price_public: z
    .string()
    .trim()
    .transform((s) => s.replace(/[$,\s]/g, ""))
    .pipe(z.string().regex(/^(\d{1,8}(\.\d{1,2})?)?$/))
    .transform((s) => (s === "" ? null : Number(s))),
  sort_order: z.coerce.number().int().min(0).max(9999),
  name_es: z.string().trim().min(2).max(160),
  name_en: optionalText(160),
  summary_es: optionalText(1200),
  summary_en: optionalText(1200),
  description_es: optionalText(6000),
  description_en: optionalText(6000),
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

const TEXT_FIELDS = Object.keys(productSchema.shape).filter((k) => k !== "featured" && k !== "show_price");

export type ProductFormResult = ActionResult & { fields?: string[] };

export async function saveProduct(_prev: ProductFormResult | null, form: FormData): Promise<ProductFormResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(CATALOG_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };

  const raw: Record<string, unknown> = { featured: form.get("featured") === "on", show_price: form.get("show_price") === "on" };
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
    price_public: d.price_public,
    // Sin precio no hay nada que mostrar.
    show_price: d.show_price && d.price_public !== null,
    name_es: d.name_es,
    name_en: d.name_en,
    summary_es: d.summary_es,
    summary_en: d.summary_en,
    description_es: d.description_es,
    description_en: d.description_en,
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
  if (id && !z.uuid().safeParse(id).success) return { ok: false, error: t.common.error };
  let data: { id: string } | "duplicate";
  try {
    data = await saveProductRow(id || null, row, ctx.user.id);
  } catch (err) {
    console.error("[productos]", err instanceof Error ? err.message : err);
    return { ok: false, error: t.common.error };
  }
  if (data === "duplicate") return { ok: false, error: t.prod.slugTaken, fields: ["slug", "sku"] };
  updateTag(CATALOG_TAG);
  if (!id) redirect(`/admin/productos/${data.id}?creado=1`);
  return { ok: true, message: t.common.saved, id: data.id };
}

export async function archiveProduct(id: string) {
  const ctx = await guardAction(CATALOG_ROLES);
  if (!ctx) return;
  if (!z.uuid().safeParse(id).success) return;
  await archiveProductRow(id, ctx.user.id);
  updateTag(CATALOG_TAG);
  redirect("/admin/productos?vista=archivados");
}

/** Saca el producto de Archivados como borrador y abre su editor para revisarlo y publicarlo. */
export async function restoreProduct(id: string) {
  const ctx = await guardAction(CATALOG_ROLES);
  if (!ctx) return;
  if (!z.uuid().safeParse(id).success) return;
  if (!(await restoreProductRow(id, ctx.user.id))) return;
  updateTag(CATALOG_TAG);
  redirect(`/admin/productos/${id}?recuperado=1`);
}

/** Borra para siempre un producto archivado. Pide escribir su SKU como confirmación. */
export async function deleteProductForever(id: string, _prev: ActionResult | null, form: FormData): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(CATALOG_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };
  const sku = String(form.get("sku") ?? "");
  if (!z.uuid().safeParse(id).success || !sku.trim()) return { ok: false, error: t.prod.skuMismatch };

  let paths: string[] | null;
  try {
    paths = await deleteProductForeverRow(id, sku, ctx.user.id);
  } catch {
    return { ok: false, error: t.common.error };
  }
  if (!paths) return { ok: false, error: t.prod.skuMismatch };
  // Los archivos se borran solo si ninguna otra fila (categoría, carrusel) los usa.
  for (const path of paths) if (!(await isImageInUse(path))) await deleteStoredImage(path);
  updateTag(CATALOG_TAG);
  redirect("/admin/productos?vista=archivados&eliminado=1");
}

/** Sube una foto (campo "file") a la carpeta del producto y la agrega al final. */
export async function uploadProductImage(productId: string, form: FormData): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(CATALOG_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };
  const file = form.get("file");
  if (!z.uuid().safeParse(productId).success || !(file instanceof File)) return { ok: false, error: t.prod.uploadError };

  let path: string;
  try {
    path = await saveUploadedImage(file, `productos/${productId}`);
  } catch (err) {
    if (!(err instanceof ImageError)) console.error("[fotos]", err instanceof Error ? err.message : err);
    return { ok: false, error: t.prod.uploadError };
  }
  try {
    await addProductImageRow(productId, path, ctx.user.id);
  } catch {
    // Producto inexistente u otro problema: no dejar el archivo suelto.
    await deleteStoredImage(path);
    return { ok: false, error: t.prod.uploadError };
  }
  updateTag(CATALOG_TAG);
  return { ok: true };
}

export async function deleteProductImage(imageId: string): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(CATALOG_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };

  if (!z.uuid().safeParse(imageId).success) return { ok: false, error: t.common.error };
  const path = await deleteProductImageRow(imageId, ctx.user.id);
  if (!path) return { ok: false, error: t.common.error };
  if (!(await isImageInUse(path))) await deleteStoredImage(path);
  updateTag(CATALOG_TAG);
  return { ok: true };
}

/** Pone una foto como principal (la primera del orden). */
export async function setMainImage(imageId: string): Promise<ActionResult> {
  const t = getAdminDictionary(await getAdminLang());
  const ctx = await guardAction(CATALOG_ROLES);
  if (!ctx) return { ok: false, error: t.common.noPermission };

  if (!z.uuid().safeParse(imageId).success || !(await setMainImageRow(imageId, ctx.user.id))) {
    return { ok: false, error: t.common.error };
  }
  updateTag(CATALOG_TAG);
  return { ok: true };
}

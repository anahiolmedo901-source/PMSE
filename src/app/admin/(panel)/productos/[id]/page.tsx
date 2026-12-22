import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { archiveProduct } from "@/app/admin/acciones/productos";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { ProductForm, type ProductFormValues } from "@/components/admin/ProductForm";
import { Card, PageHeader, ghostButton } from "@/components/admin/ui";
import { CATALOG_ROLES, requireRole } from "@/lib/admin/auth";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { storageUrl } from "@/lib/supabase/config";
import { createSessionClient } from "@/lib/supabase/session";
import { localePath } from "@/i18n/rutas";

export const metadata: Metadata = { title: "Editar producto" };

const kpiKeys = ["pressure", "flow", "capacity", "format"] as const;

export default async function EditProductPage({ params, searchParams }: PageProps<"/admin/productos/[id]">) {
  await requireRole(CATALOG_ROLES);
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const { creado } = await searchParams;
  const lang = await getAdminLang();
  const t = getAdminDictionary(lang);
  const supabase = await createSessionClient();

  const [{ data: p }, { data: categories }] = await Promise.all([
    supabase
      .from("products")
      .select("*, product_images(id, path, sort_order)")
      .eq("id", id)
      .is("deleted_at", null)
      .maybeSingle(),
    supabase.from("categories").select("id, name_es, name_en").order("sort_order"),
  ]);
  if (!p) notFound();

  const rawKpis = (p.kpis ?? {}) as Record<string, { es?: string; en?: string } | undefined>;
  const kpis = Object.fromEntries(
    kpiKeys.map((k) => {
      const v = rawKpis[k];
      // En inglés solo se muestra si es distinto; vacío = "igual que en español".
      return [k, { es: v?.es ?? "", en: v?.en && v.en !== v.es ? v.en : "" }];
    }),
  ) as ProductFormValues["kpis"];

  const values: ProductFormValues = {
    id: p.id,
    slug: p.slug,
    sku: p.sku,
    category_id: p.category_id,
    condition: p.condition,
    availability: p.availability,
    status: p.status,
    featured: p.featured,
    sort_order: p.sort_order,
    name_es: p.name_es,
    name_en: p.name_en ?? "",
    summary_es: p.summary_es ?? "",
    summary_en: p.summary_en ?? "",
    specs_es: p.specs_es,
    specs_en: p.specs_en,
    apps_es: p.apps_es,
    apps_en: p.apps_en,
    incl_es: p.incl_es,
    incl_en: p.incl_en,
    kpis,
  };
  const images = [...(p.product_images as { id: string; path: string; sort_order: number }[])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img) => ({ id: img.id, url: storageUrl(img.path) ?? "" }))
    .filter((img) => img.url);
  const archive = archiveProduct.bind(null, p.id);

  return (
    <section className="flex flex-col gap-gutter-md">
      <Link href="/admin/productos" className="font-body text-label-sm uppercase text-primary hover:underline">{t.common.back}</Link>
      <PageHeader
        title={t.prod.editTitle}
        action={
          p.status === "published" ? (
            <Link href={localePath(lang, `/catalogo/${p.slug}`)} target="_blank" className={ghostButton}>{t.nav.site} ↗</Link>
          ) : undefined
        }
      />
      <ProductForm
        values={values}
        categories={(categories ?? []).map((c) => ({ id: c.id, name: (lang === "en" && c.name_en) || c.name_es }))}
        t={{ prod: t.prod, conditions: t.conditions, availabilities: t.availabilities, statuses: t.statuses, common: t.common }}
        savedNotice={creado ? t.prod.created : undefined}
      />
      <Card className="lg:p-gutter-lg">
        <ImageUploader
          productId={p.id}
          images={images}
          t={{
            photos: t.prod.photos,
            photosHelp: t.prod.photosHelp,
            upload: t.prod.upload,
            uploading: t.prod.uploading,
            uploadError: t.prod.uploadError,
            makeMain: t.prod.makeMain,
            delete: t.common.delete,
          }}
        />
      </Card>
      {p.status !== "archived" && (
        <form action={archive} className="self-start">
          <ConfirmButton message={t.prod.deleteConfirm} className="font-body text-label-sm uppercase text-error hover:underline">{t.prod.deleteProduct}</ConfirmButton>
        </form>
      )}
    </section>
  );
}

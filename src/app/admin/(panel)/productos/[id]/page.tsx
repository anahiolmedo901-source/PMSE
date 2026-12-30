import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { archiveProduct, restoreProduct } from "@/app/admin/acciones/productos";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { DeleteForeverForm } from "@/components/admin/DeleteForeverForm";
import { Notice } from "@/components/admin/Notice";
import { FlashToast } from "@/components/admin/Toaster";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { ProductThumb } from "@/components/admin/ProductThumb";
import { ProductForm, type ProductFormValues } from "@/components/admin/ProductForm";
import { Card, PageHeader, ghostButton } from "@/components/admin/ui";
import { CATALOG_ROLES, requireRole } from "@/lib/admin/auth";
import { getProductAdmin, listCategoriesAdmin } from "@/lib/admin/datos";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { storageUrl } from "@/lib/supabase/config";
import { localePath } from "@/i18n/rutas";

export const metadata: Metadata = { title: "Editar producto" };

const kpiKeys = ["pressure", "flow", "capacity", "format"] as const;

export default async function EditProductPage({ params, searchParams }: PageProps<"/admin/productos/[id]">) {
  await requireRole(CATALOG_ROLES);
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const { creado, recuperado } = await searchParams;
  const lang = await getAdminLang();
  const t = getAdminDictionary(lang);
  const [p, categories] = await Promise.all([getProductAdmin(id), listCategoriesAdmin()]);
  if (!p) notFound();

  const rawKpis = p.kpis as Record<string, { es?: string; en?: string } | undefined>;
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
    price_public: p.price_public,
    show_price: p.show_price,
    name_es: p.name_es,
    name_en: p.name_en ?? "",
    summary_es: p.summary_es ?? "",
    summary_en: p.summary_en ?? "",
    description_es: p.description_es ?? "",
    description_en: p.description_en ?? "",
    specs_es: p.specs_es,
    specs_en: p.specs_en,
    apps_es: p.apps_es,
    apps_en: p.apps_en,
    incl_es: p.incl_es,
    incl_en: p.incl_en,
    kpis,
  };
  const images = [...p.product_images]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((img) => ({ id: img.id, url: storageUrl(img.path) ?? "" }))
    .filter((img) => img.url);
  const archive = archiveProduct.bind(null, p.id);

  return (
    <section className="flex flex-col gap-gutter-md">
      <Link href={p.status === "archived" ? "/admin/productos?vista=archivados" : "/admin/productos"} className="font-body text-label-sm uppercase text-primary hover:underline">{t.common.back}</Link>
      <PageHeader
        title={t.prod.editTitle}
        action={
          p.status === "published" ? (
            <Link href={localePath(lang, `/catalogo/${p.slug}`)} target="_blank" className={ghostButton}>{t.nav.site} ↗</Link>
          ) : undefined
        }
      />
      <div className="flex items-center gap-gutter-md rounded border border-outline-variant bg-surface px-gutter-md py-3">
        <ProductThumb path={[...p.product_images].sort((a, b) => a.sort_order - b.sort_order)[0]?.path} size="xl" noPhoto={t.prod.noPhoto} />
        <div className="min-w-0">
          <p className="font-display text-title-lg uppercase">{(lang === "en" && p.name_en) || p.name_es}</p>
          <p className="mt-1 font-mono text-label-sm text-on-surface-variant">
            {p.sku}
          </p>
        </div>
      </div>
      {p.status === "archived" && (
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <Notice tone="info" className="flex-1">{t.prod.archivedBanner}</Notice>
          <form action={restoreProduct.bind(null, p.id)}>
            <ConfirmButton title={t.prod.restoreTitle} message={t.prod.restoreConfirm} confirmLabel={t.prod.restoreBtn} cancelLabel={t.common.cancel} tone="primary" className={ghostButton}>{t.prod.restore}</ConfirmButton>
          </form>
        </div>
      )}
      {recuperado && p.status === "draft" && (
        <FlashToast tone="ok" text={t.prod.restored} />
      )}
      {/* key: al archivar o recuperar, el formulario se vuelve a armar con el estado nuevo
          (Next guarda el estado de las páginas ya visitadas y mostraría el anterior). */}
      <ProductForm
        key={`${p.id}-${p.status}`}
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
      {p.status !== "archived" ? (
        <form action={archive} className="self-start">
          <ConfirmButton title={t.prod.archiveTitle} message={t.prod.deleteConfirm} confirmLabel={t.prod.archiveBtn} cancelLabel={t.common.cancel} className="font-body text-label-sm uppercase text-error hover:underline">{t.prod.deleteProduct}</ConfirmButton>
        </form>
      ) : (
        <div className="max-w-xl self-start">
          <DeleteForeverForm
            id={p.id}
            sku={p.sku}
            t={{ deleteForever: t.prod.deleteForever, deleteForeverHelp: t.prod.deleteForeverHelp, deleteForeverBtn: t.prod.deleteForeverBtn, cancel: t.common.cancel }}
          />
        </div>
      )}
    </section>
  );
}

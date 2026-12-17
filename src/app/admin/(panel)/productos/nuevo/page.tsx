import type { Metadata } from "next";
import Link from "next/link";
import { ProductForm, type ProductFormValues } from "@/components/admin/ProductForm";
import { PageHeader } from "@/components/admin/ui";
import { CATALOG_ROLES, requireRole } from "@/lib/admin/auth";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { createSessionClient } from "@/lib/supabase/session";

export const metadata: Metadata = { title: "Nuevo producto" };

const emptyKpi = { es: "", en: "" };

export default async function NewProductPage() {
  await requireRole(CATALOG_ROLES);
  const lang = await getAdminLang();
  const t = getAdminDictionary(lang);
  const supabase = await createSessionClient();
  const { data: categories } = await supabase.from("categories").select("id, name_es, name_en").order("sort_order");
  const cats = (categories ?? []).map((c) => ({ id: c.id, name: (lang === "en" && c.name_en) || c.name_es }));

  const values: ProductFormValues = {
    slug: "",
    sku: "",
    category_id: cats[0]?.id ?? "",
    condition: "new",
    availability: "available",
    status: "draft",
    featured: false,
    sort_order: 100,
    name_es: "",
    name_en: "",
    summary_es: "",
    summary_en: "",
    specs_es: [],
    specs_en: [],
    apps_es: [],
    apps_en: [],
    incl_es: [],
    incl_en: [],
    kpis: { pressure: emptyKpi, flow: emptyKpi, capacity: emptyKpi, format: emptyKpi },
  };

  return (
    <section className="flex flex-col gap-gutter-md">
      <Link href="/admin/productos" className="font-body text-label-sm uppercase text-primary hover:underline">{t.common.back}</Link>
      <PageHeader title={t.prod.newTitle} />
      <ProductForm values={values} categories={cats} t={{ prod: t.prod, conditions: t.conditions, availabilities: t.availabilities, statuses: t.statuses, common: t.common }} />
      <p className="font-body text-body-md text-on-surface-variant">{t.prod.photosAfterSave}</p>
    </section>
  );
}

import type { Metadata } from "next";
import { SlideForm } from "@/components/admin/SlideForm";
import { PageHeader } from "@/components/admin/ui";
import { CATALOG_ROLES, requireRole } from "@/lib/admin/auth";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { storageUrl } from "@/lib/supabase/config";
import { createSessionClient } from "@/lib/supabase/session";

export const metadata: Metadata = { title: "Carrusel" };

export default async function CarouselPage() {
  await requireRole(CATALOG_ROLES);
  const lang = await getAdminLang();
  const t = getAdminDictionary(lang);
  const supabase = await createSessionClient();
  const { data: slides } = await supabase
    .from("hero_slides")
    .select("id, title_es, title_en, desc_es, desc_en, image_desktop, sort_order, is_active")
    .order("sort_order");
  const nextOrder = Math.max(0, ...(slides ?? []).map((s) => s.sort_order)) + 1;

  return (
    <section className="flex flex-col gap-gutter-md">
      <PageHeader title={t.car.title} />
      <p className="font-body text-body-md text-on-surface-variant">{t.car.hint}</p>
      {(slides ?? []).map((s) => (
        <SlideForm
          key={`${s.id}-${s.is_active}-${s.image_desktop ?? ""}`}
          t={{ car: t.car, common: t.common, prod: t.prod }}
          values={{
            id: s.id,
            title_es: s.title_es,
            title_en: s.title_en ?? "",
            desc_es: s.desc_es ?? "",
            desc_en: s.desc_en ?? "",
            sort_order: s.sort_order,
            is_active: s.is_active,
            imageUrl: storageUrl(s.image_desktop),
          }}
        />
      ))}
      <h2 className="mt-gutter-md font-display text-title-lg uppercase">{t.car.newBtn}</h2>
      <SlideForm
        t={{ car: t.car, common: t.common, prod: t.prod }}
        values={{ title_es: "", title_en: "", desc_es: "", desc_en: "", sort_order: nextOrder, is_active: true, imageUrl: null }}
      />
    </section>
  );
}

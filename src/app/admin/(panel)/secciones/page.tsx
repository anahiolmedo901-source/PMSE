import type { Metadata } from "next";
import { SectionToggle } from "@/components/admin/SectionToggle";
import { PageHeader } from "@/components/admin/ui";
import { CATALOG_ROLES, requireRole } from "@/lib/admin/auth";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { HOME_SECTIONS } from "@/lib/catalog";
import { createSessionClient } from "@/lib/supabase/session";

export const metadata: Metadata = { title: "Secciones" };

export default async function SectionsPage() {
  await requireRole(CATALOG_ROLES);
  const lang = await getAdminLang();
  const t = getAdminDictionary(lang);
  const supabase = await createSessionClient();
  const { data } = await supabase.from("page_sections").select("key, is_visible, sort_order").order("sort_order");
  const rows = (data ?? []).filter((r) => (HOME_SECTIONS as readonly string[]).includes(r.key));

  return (
    <section className="flex flex-col gap-gutter-md">
      <PageHeader title={t.sec.title} />
      <p className="font-body text-body-md text-on-surface-variant">{t.sec.hint}</p>
      <div className="divide-y divide-outline-variant rounded border border-outline-variant bg-surface">
        {rows.map((r) => (
          <SectionToggle
            key={r.key}
            sectionKey={r.key}
            name={t.sec.names[r.key] ?? r.key}
            visible={r.is_visible}
            t={{ visible: t.sec.visible, hidden: t.sec.hidden }}
          />
        ))}
        {rows.length === 0 && <p className="p-gutter-md font-body text-body-md text-on-surface-variant">{t.common.empty}</p>}
      </div>
    </section>
  );
}

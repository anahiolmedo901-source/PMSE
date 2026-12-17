import type { Metadata } from "next";
import Link from "next/link";
import { Badge, ButtonLink, Card, PageHeader } from "@/components/admin/ui";
import { CATALOG_ROLES, requireRole } from "@/lib/admin/auth";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { createSessionClient } from "@/lib/supabase/session";

export const metadata: Metadata = { title: "Productos" };

export default async function ProductsPage() {
  await requireRole(CATALOG_ROLES);
  const lang = await getAdminLang();
  const t = getAdminDictionary(lang);
  const supabase = await createSessionClient();

  const [{ data: products }, { data: categories }] = await Promise.all([
    supabase
      .from("products")
      .select("id, slug, sku, name_es, name_en, summary_en, status, featured, category_id, sort_order")
      .is("deleted_at", null)
      .order("status", { ascending: false })
      .order("sort_order"),
    supabase.from("categories").select("id, name_es, name_en"),
  ]);
  const catName = new Map((categories ?? []).map((c) => [c.id, (lang === "en" && c.name_en) || c.name_es]));
  const statusTone = { published: "ok", draft: "warn", archived: "muted" } as const;

  return (
    <section className="flex flex-col gap-gutter-md">
      <PageHeader title={t.prod.title} action={<ButtonLink href="/admin/productos/nuevo">{t.prod.newBtn}</ButtonLink>} />
      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[40rem] text-left">
          <thead className="border-b border-outline-variant font-body text-label-sm uppercase text-on-surface-variant">
            <tr>
              <th scope="col" className="px-gutter-md py-3">{t.prod.colName}</th>
              <th scope="col" className="px-3 py-3">{t.prod.colSku}</th>
              <th scope="col" className="px-3 py-3">{t.prod.colCategory}</th>
              <th scope="col" className="px-3 py-3">{t.prod.colStatus}</th>
              <th scope="col" className="px-3 py-3">{t.prod.colEn}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant font-body text-body-md">
            {(products ?? []).map((p) => (
              <tr key={p.id} className="hover:bg-surface-container-low">
                <td className="px-gutter-md py-3">
                  <Link href={`/admin/productos/${p.id}`} className="font-medium text-on-surface hover:text-primary hover:underline">
                    {(lang === "en" && p.name_en) || p.name_es}
                  </Link>
                  {p.featured && <span className="ml-2 font-mono text-label-sm text-secondary-hover">★</span>}
                </td>
                <td className="px-3 py-3 font-mono text-mono-md">{p.sku}</td>
                <td className="px-3 py-3">{catName.get(p.category_id) ?? p.category_id}</td>
                <td className="px-3 py-3">
                  <Badge tone={statusTone[p.status as keyof typeof statusTone]}>{t.statuses[p.status as keyof typeof t.statuses]}</Badge>
                </td>
                <td className="px-3 py-3">
                  {p.name_en && p.summary_en ? <Badge tone="ok">EN ✓</Badge> : <Badge tone="warn">{t.prod.missingEn}</Badge>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {(products ?? []).length === 0 && <p className="p-gutter-md font-body text-body-md text-on-surface-variant">{t.common.empty}</p>}
      </Card>
    </section>
  );
}

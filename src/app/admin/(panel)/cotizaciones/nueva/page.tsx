import type { Metadata } from "next";
import Link from "next/link";
import { ManualQuoteForm } from "@/components/admin/ManualQuoteForm";
import { PageHeader } from "@/components/admin/ui";
import { QUOTE_ROLES, requireRole } from "@/lib/admin/auth";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { listProducts } from "@/lib/catalog";
import { clientTypes } from "@/lib/validation";
import { quoteFormText } from "../textos-formulario";

export const metadata: Metadata = { title: "Capturar cotización" };

export default async function NewQuotePage() {
  await requireRole(QUOTE_ROLES);
  const lang = await getAdminLang();
  const t = getAdminDictionary(lang);
  const products = (await listProducts())
    .map((p) => ({ slug: p.slug, sku: p.sku, name: p[lang].name }))
    .sort((a, b) => a.name.localeCompare(b.name, lang));

  return (
    <section className="flex flex-col gap-gutter-md">
      <Link href="/admin/cotizaciones" className="font-body text-label-sm uppercase text-primary hover:underline">{t.common.back}</Link>
      <PageHeader title={t.quotes.newTitle} />
      <p className="max-w-3xl font-body text-body-md text-on-surface-variant">{t.quotes.newIntro}</p>
      <ManualQuoteForm
        lang={lang}
        products={products}
        clientTypes={clientTypes.map((c) => ({ value: c, label: t.clientTypes[c] }))}
        t={quoteFormText(t, t.quotes.save)}
      />
    </section>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ManualQuoteForm, type ManualQuoteInitial } from "@/components/admin/ManualQuoteForm";
import { PageHeader } from "@/components/admin/ui";
import { QUOTE_ROLES, requireRole } from "@/lib/admin/auth";
import { getQuoteAdmin } from "@/lib/admin/datos";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { listProducts } from "@/lib/catalog";
import { splitPhone } from "@/lib/telefono";
import { clientTypes } from "@/lib/validation";
import { quoteFormText } from "../../textos-formulario";

export const metadata: Metadata = { title: "Editar cotización" };

export default async function EditQuotePage({ params }: PageProps<"/admin/cotizaciones/[id]/editar">) {
  await requireRole(QUOTE_ROLES);
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const lang = await getAdminLang();
  const t = getAdminDictionary(lang);
  const [q, catalog] = await Promise.all([getQuoteAdmin(id), listProducts()]);
  if (!q) notFound();

  const products = catalog.map((p) => ({ slug: p.slug, sku: p.sku, name: p[lang].name })).sort((a, b) => a.name.localeCompare(b.name, lang));
  const phone = splitPhone(q.phone);
  const initial: ManualQuoteInitial = {
    name: q.name,
    company: q.company,
    clientType: q.client_type,
    phoneCountry: phone.iso,
    phone: phone.number,
    email: q.email,
    locale: q.locale === "en" ? "en" : "es",
    notes: q.notes ?? "",
    items: q.quote_items.map((i) =>
      i.products
        ? { id: i.id, kind: "catalog" as const, slug: i.products.slug, label: i.product_name, qty: i.qty }
        : { id: i.id, kind: "custom" as const, name: i.product_name, sku: i.sku ?? "", qty: i.qty },
    ),
  };

  return (
    <section className="flex flex-col gap-gutter-md">
      <Link href={`/admin/cotizaciones/${q.id}`} className="font-body text-label-sm uppercase text-primary hover:underline">{t.common.back}</Link>
      <PageHeader title={t.quotes.editTitle.replace("{folio}", q.folio)} />
      <p className="max-w-3xl font-body text-body-md text-on-surface-variant">{t.quotes.editIntro}</p>
      <ManualQuoteForm
        lang={lang}
        products={products}
        clientTypes={clientTypes.map((c) => ({ value: c, label: t.clientTypes[c] }))}
        quoteId={q.id}
        initial={initial}
        t={quoteFormText(t, t.quotes.saveChanges)}
      />
    </section>
  );
}

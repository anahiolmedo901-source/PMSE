import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { QuoteStatusForm } from "@/components/admin/QuoteStatusForm";
import { Card, PageHeader, QuoteStatusBadge, formatDate, ghostButton, type QuoteStatus } from "@/components/admin/ui";
import { QUOTE_ROLES, requireRole } from "@/lib/admin/auth";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { telHref } from "@/lib/site";
import { createSessionClient } from "@/lib/supabase/session";

export const metadata: Metadata = { title: "Cotización" };

export default async function QuoteDetailPage({ params }: PageProps<"/admin/cotizaciones/[id]">) {
  await requireRole(QUOTE_ROLES);
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const lang = await getAdminLang();
  const t = getAdminDictionary(lang);
  const supabase = await createSessionClient();

  const { data: q } = await supabase
    .from("quote_requests")
    .select("*, quote_items(id, product_name, sku, qty, products(id, slug))")
    .eq("id", id)
    .maybeSingle();
  if (!q) notFound();

  const status = q.status as QuoteStatus;
  const items = q.quote_items as { id: string; product_name: string; sku: string | null; qty: number; products: { id: string; slug: string } | null }[];
  const rows: [string, React.ReactNode][] = [
    [t.quotes.company, q.company],
    [t.quotes.client, q.name],
    [t.quotes.clientType, t.clientTypes[q.client_type as keyof typeof t.clientTypes] ?? q.client_type],
    [t.quotes.phone, <a key="tel" href={telHref(q.phone)} className="text-primary hover:underline">{q.phone}</a>],
    [t.quotes.email, <a key="mail" href={`mailto:${q.email}?subject=${encodeURIComponent(`PMSE ${q.folio}`)}`} className="break-all text-primary hover:underline">{q.email}</a>],
    [t.quotes.lang, q.locale.toUpperCase()],
    [t.quotes.date, formatDate(q.created_at, lang)],
  ];

  return (
    <section className="flex flex-col gap-gutter-md">
      <Link href="/admin/cotizaciones" className="font-body text-label-sm uppercase text-primary hover:underline">{t.common.back}</Link>
      <PageHeader
        title={`${t.quotes.detail} · ${q.folio}`}
        action={<QuoteStatusBadge status={status} label={t.quoteStatus[status]} />}
      />
      <div className="grid gap-gutter-md lg:grid-cols-12">
        <div className="flex flex-col gap-gutter-md lg:col-span-7">
          <Card>
            <dl className="grid gap-x-gutter-md gap-y-2 font-body text-body-md sm:grid-cols-[10rem_1fr]">
              {rows.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="font-body text-label-sm uppercase text-on-surface-variant sm:pt-0.5">{label}</dt>
                  <dd className="mb-2 sm:mb-0">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-gutter-md flex flex-wrap gap-gutter-sm">
              <a href={telHref(q.phone)} className={ghostButton}>{t.quotes.call}</a>
              <a href={`mailto:${q.email}?subject=${encodeURIComponent(`PMSE ${q.folio}`)}`} className={ghostButton}>{t.quotes.write}</a>
            </div>
          </Card>
          <Card>
            <h2 className="mb-2 font-display text-title-lg uppercase">{t.quotes.items}</h2>
            <ul className="divide-y divide-outline-variant">
              {items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-gutter-md py-2 font-body text-body-md">
                  <span>
                    {item.products ? (
                      <Link href={`/admin/productos/${item.products.id}`} className="hover:text-primary hover:underline">{item.product_name}</Link>
                    ) : (
                      item.product_name
                    )}
                    {item.sku && <span className="ml-2 font-mono text-label-sm text-on-surface-variant">{item.sku}</span>}
                  </span>
                  <span className="font-mono text-mono-md tabular-nums">{t.quotes.qty} {item.qty}</span>
                </li>
              ))}
            </ul>
          </Card>
          {q.notes && (
            <Card>
              <h2 className="mb-2 font-display text-title-lg uppercase">{t.quotes.notes}</h2>
              <p className="whitespace-pre-line font-body text-body-md">{q.notes}</p>
            </Card>
          )}
        </div>
        <Card className="h-fit lg:col-span-5">
          <QuoteStatusForm
            id={q.id}
            status={status}
            notes={q.internal_notes ?? ""}
            t={{
              status: t.quotes.status,
              internal: t.quotes.internal,
              internalHelp: t.quotes.internalHelp,
              save: t.common.save,
              saving: t.common.saving,
              labels: t.quoteStatus,
            }}
          />
        </Card>
      </div>
    </section>
  );
}

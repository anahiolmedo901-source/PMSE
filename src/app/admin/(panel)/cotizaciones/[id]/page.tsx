import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { DeleteQuoteButton } from "@/components/admin/DeleteQuoteButton";
import { ProductThumb } from "@/components/admin/ProductThumb";
import { FlashToast } from "@/components/admin/Toaster";
import { QuotePricingForm } from "@/components/admin/QuotePricingForm";
import { QuoteStatusForm } from "@/components/admin/QuoteStatusForm";
import { SendQuotePdfButton } from "@/components/admin/SendQuotePdfButton";
import { Card, PageHeader, QuoteStatusBadge, formatDate, ghostButton, type QuoteStatus } from "@/components/admin/ui";
import { ADMIN_ROLES, QUOTE_ROLES, requireRole } from "@/lib/admin/auth";
import { getQuoteAdmin } from "@/lib/admin/datos";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { PRICING_TEXT, emptyPricing } from "@/lib/cotizacion-precios";
import { buildQuoteReply, mailtoHref } from "@/lib/cotizacion-respuesta";
import { getCompanyMailbox, isEmailConfigured } from "@/lib/email/enviar";
import { telHref } from "@/lib/site";

export const metadata: Metadata = { title: "Cotización" };

export default async function QuoteDetailPage({ params, searchParams }: PageProps<"/admin/cotizaciones/[id]">) {
  const user = await requireRole(QUOTE_ROLES);
  const { id } = await params;
  const { creada, editada } = await searchParams;
  if (!z.uuid().safeParse(id).success) notFound();
  const lang = await getAdminLang();
  const t = getAdminDictionary(lang);
  const q = await getQuoteAdmin(id);
  if (!q) notFound();

  const status = q.status as QuoteStatus;
  const items = q.quote_items;
  const clientLang = q.locale === "en" ? "en" : "es";
  const otherLang = clientLang === "es" ? "en" : "es";
  const replyHref = mailtoHref(q.email, buildQuoteReply({ ...q, items }, clientLang, { name: user.name || user.email }, false), getCompanyMailbox());
  const pdfBase = `/admin/cotizaciones/${q.id}/pdf`;
  const rows: [string, React.ReactNode][] = [
    [t.quotes.company, q.company],
    [t.quotes.client, q.name],
    [t.quotes.clientType, t.clientTypes[q.client_type as keyof typeof t.clientTypes] ?? q.client_type],
    [t.quotes.phone, q.phone ? <a key="tel" href={telHref(q.phone)} className="text-primary hover:underline">{q.phone}</a> : "—"],
    [
      t.quotes.email,
      q.email ? (
        <a key="mail" href={mailtoHref(q.email, { subject: `PMSE ${q.folio}`, text: "" }, getCompanyMailbox())} className="break-all text-primary hover:underline">{q.email}</a>
      ) : (
        <span key="mail" className="text-on-surface-variant">{t.quotes.noEmail}</span>
      ),
    ],
    [t.quotes.lang, t.quotes.langNames[clientLang]],
    [t.quotes.date, formatDate(q.created_at, lang)],
  ];

  return (
    <section className="flex flex-col gap-gutter-md">
      <Link href="/admin/cotizaciones" className="font-body text-label-sm uppercase text-primary hover:underline">{t.common.back}</Link>
      <PageHeader
        title={`${t.quotes.detail} · ${q.folio}`}
        action={
          <span className="flex items-center gap-gutter-sm">
            <QuoteStatusBadge status={status} label={t.quoteStatus[status]} />
            <Link href={`/admin/cotizaciones/${q.id}/editar`} className={ghostButton}>{t.quotes.edit}</Link>
          </span>
        }
      />
      {creada === "1" && <FlashToast tone="ok" text={t.quotes.created} />}
      {editada === "1" && <FlashToast tone="ok" text={t.quotes.edited} />}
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
              {q.phone && <a href={telHref(q.phone)} className={ghostButton}>{t.quotes.call}</a>}
              {q.email && <a href={replyHref} className={ghostButton}>{t.pricing.reply}</a>}
              {q.email && <Link href={`/admin/correo?cotizacion=${q.id}`} className={ghostButton}>{t.mail.writeToClient}</Link>}
            </div>
          </Card>
          <Card>
            <h2 className="mb-2 font-display text-title-lg uppercase">{t.quotes.items}</h2>
            <ul className="divide-y divide-outline-variant">
              {items.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-gutter-md py-2 font-body text-body-md">
                  <span className="flex min-w-0 items-center gap-gutter-sm">
                    <ProductThumb path={item.image_path} size="sm" noPhoto={t.prod.noPhoto} />
                    <span className="min-w-0">
                    {item.products ? (
                      <Link href={`/admin/productos/${item.products.id}`} className="hover:text-primary hover:underline">{item.product_name}</Link>
                    ) : (
                      item.product_name
                    )}
                    {item.sku && <span className="ml-2 font-mono text-label-sm text-on-surface-variant">{item.sku}</span>}
                    </span>
                  </span>
                  <span className="shrink-0 font-mono text-mono-md tabular-nums">{t.quotes.qty} {item.qty}</span>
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
          {items.length > 0 && (
            <Card>
              <QuotePricingForm
                quoteId={q.id}
                lang={lang}
                items={items.map((i) => ({ id: i.id, name: i.product_name, sku: i.sku, qty: i.qty }))}
                initial={q.pricing ?? emptyPricing()}
                shippingPresets={PRICING_TEXT[clientLang].shippingPresets}
                t={{ ...t.pricing, saving: t.common.saving }}
              />
            </Card>
          )}
        </div>
        <div className="flex h-fit flex-col gap-gutter-md lg:col-span-5">
          <Card>
            <h2 className="mb-1 font-display text-title-lg uppercase">{t.pricing.pdfTitle}</h2>
            <p className="mb-gutter-sm font-body text-body-md text-on-surface-variant">{t.pricing.pdfHint}</p>
            <p className="mb-gutter-sm font-body text-label-sm uppercase text-on-surface-variant">{t.pricing.pdfLang.replace("{lang}", t.quotes.langNames[clientLang])}</p>
            <div className="flex flex-wrap gap-gutter-sm">
              <a href={pdfBase} target="_blank" rel="noopener" className={ghostButton}>{t.pricing.viewPdf} ↗</a>
              <a href={`${pdfBase}?descargar=1`} className={ghostButton}>{t.pricing.downloadPdf}</a>
              <a href={`${pdfBase}?idioma=${otherLang}`} target="_blank" rel="noopener" className="inline-flex items-center font-body text-label-sm uppercase text-primary hover:underline">
                {t.pricing.otherLang.replace("{lang}", t.quotes.langNames[otherLang])} ↗
              </a>
            </div>
            {q.email ? (
              <>
                <div className="mt-gutter-md flex flex-col gap-2 border-t border-outline-variant pt-gutter-md">
                  <a href={replyHref} className={ghostButton}>{t.pricing.reply}</a>
                  <p className="font-body text-label-sm text-on-surface-variant">{t.pricing.replyHelp}</p>
                </div>
                <div className="mt-gutter-md border-t border-outline-variant pt-gutter-md">
                  <SendQuotePdfButton
                quoteId={q.id}
                email={q.email}
                enabled={isEmailConfigured()}
                t={{ send: t.pricing.send, sendTitle: t.pricing.sendTitle, sendConfirm: t.pricing.sendConfirm, sendBtn: t.pricing.sendBtn, cancel: t.common.cancel, sending: t.pricing.sending, emailOff: t.pricing.emailOff }}
              />
                </div>
                <p className="mt-gutter-sm font-body text-label-sm text-on-surface-variant">{t.pricing.saveFirst}</p>
              </>
            ) : (
              <p className="mt-gutter-md border-t border-outline-variant pt-gutter-md font-body text-body-md text-on-surface-variant">{t.quotes.noEmailHelp}</p>
            )}
          </Card>
          <Card className="h-fit">
            <QuoteStatusForm
              key={status}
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
          {ADMIN_ROLES.includes(user.role) && (
            <div className="flex justify-end">
              <DeleteQuoteButton
                id={q.id}
                folio={q.folio}
                t={{ delete: t.quotes.delete, deleteTitle: t.quotes.deleteTitle, deleteText: t.quotes.deleteText, deleteBtn: t.quotes.deleteBtn, cancel: t.common.cancel }}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

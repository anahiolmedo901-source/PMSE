import type { Metadata } from "next";
import Link from "next/link";
import { FlashToast } from "@/components/admin/Toaster";
import { ButtonLink, Card, PageHeader, QUOTE_STATUSES, QuoteStatusBadge, formatDate, type QuoteStatus } from "@/components/admin/ui";
import { QUOTE_ROLES, requireRole } from "@/lib/admin/auth";
import { listQuotesAdmin } from "@/lib/admin/datos";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";

export const metadata: Metadata = { title: "Cotizaciones" };

interface QuoteRow {
  id: string;
  folio: string;
  name: string;
  company: string;
  phone: string;
  status: QuoteStatus;
  created_at: string;
  quote_items: { product_name: string; qty: number }[];
}

export default async function QuotesPage({ searchParams }: PageProps<"/admin/cotizaciones">) {
  await requireRole(QUOTE_ROLES);
  const lang = await getAdminLang();
  const t = getAdminDictionary(lang);
  const { estado, eliminada } = await searchParams;
  const deletedFolio = typeof eliminada === "string" && /^[A-Z0-9-]{1,30}$/.test(eliminada) ? eliminada : null;
  const filter = QUOTE_STATUSES.find((s) => s === estado);

  const quotes = (await listQuotesAdmin(filter)) as QuoteRow[];

  const tabs = [{ key: undefined, label: t.quotes.all }, ...QUOTE_STATUSES.map((s) => ({ key: s, label: t.quoteStatus[s] }))];

  return (
    <section className="flex flex-col gap-gutter-md">
      <PageHeader title={t.quotes.title} action={<ButtonLink href="/admin/cotizaciones/nueva">{t.quotes.add}</ButtonLink>} />
      {deletedFolio && <FlashToast tone="ok" text={t.quotes.deleted.replace("{folio}", deletedFolio)} />}
      <nav aria-label={t.quotes.filter}>
        <ul className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const active = tab.key === filter;
            return (
              <li key={tab.key ?? "all"}>
                <Link
                  href={tab.key ? `/admin/cotizaciones?estado=${tab.key}` : "/admin/cotizaciones"}
                  aria-current={active ? "page" : undefined}
                  className={`block whitespace-nowrap rounded border px-3 py-1.5 font-body text-label-sm uppercase ${active ? "border-primary bg-primary text-on-primary" : "border-outline-variant bg-surface hover:border-primary"}`}
                >
                  {tab.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <Card className="p-0">
        {quotes.length === 0 ? (
          <p className="p-gutter-md font-body text-body-md text-on-surface-variant">{t.common.empty}</p>
        ) : (
          <ul className="divide-y divide-outline-variant">
            {quotes.map((q) => (
              <li key={q.id} className="flex items-stretch hover:bg-surface-container-low">
                <Link href={`/admin/cotizaciones/${q.id}`} className="flex min-w-0 flex-1 flex-col gap-1 py-3 pl-gutter-md pr-2 lg:flex-row lg:items-center lg:gap-gutter-md">
                  <span className="flex items-center justify-between gap-3 lg:w-56 lg:shrink-0">
                    <span className="font-mono text-mono-md text-primary">{q.folio}</span>
                    <span className="lg:hidden"><QuoteStatusBadge status={q.status} label={t.quoteStatus[q.status]} /></span>
                  </span>
                  <span className="min-w-0 flex-1 font-body text-body-md">
                    <span className="font-medium">{q.company}</span>
                    <span className="text-on-surface-variant"> · {q.name}</span>
                  </span>
                  <span className="min-w-0 flex-1 truncate font-body text-body-md text-on-surface-variant">
                    {q.quote_items.map((i) => `${i.qty}× ${i.product_name}`).join(", ")}
                  </span>
                  <span className="font-mono text-label-sm text-on-surface-variant lg:w-40 lg:text-right">{formatDate(q.created_at, lang)}</span>
                  <span className="hidden lg:block"><QuoteStatusBadge status={q.status} label={t.quoteStatus[q.status]} /></span>
                </Link>
                <Link
                  href={`/admin/cotizaciones/${q.id}/editar`}
                  aria-label={`${t.quotes.edit} ${q.folio}`}
                  className="flex shrink-0 items-center gap-1.5 border-l border-outline-variant px-3 font-body text-label-sm uppercase text-primary hover:bg-surface-container hover:underline md:px-gutter-md"
                >
                  <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
                    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75z" />
                  </svg>
                  <span className="hidden sm:inline">{t.quotes.edit}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </section>
  );
}

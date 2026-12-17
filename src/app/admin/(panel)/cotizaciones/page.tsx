import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageHeader, QUOTE_STATUSES, QuoteStatusBadge, formatDate, type QuoteStatus } from "@/components/admin/ui";
import { QUOTE_ROLES, requireRole } from "@/lib/admin/auth";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { createSessionClient } from "@/lib/supabase/session";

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
  const { estado } = await searchParams;
  const filter = QUOTE_STATUSES.find((s) => s === estado);

  const supabase = await createSessionClient();
  let query = supabase
    .from("quote_requests")
    .select("id, folio, name, company, phone, status, created_at, quote_items(product_name, qty)")
    .order("created_at", { ascending: false })
    .limit(200);
  if (filter) query = query.eq("status", filter);
  const { data } = await query;
  const quotes = (data ?? []) as QuoteRow[];

  const tabs = [{ key: undefined, label: t.quotes.all }, ...QUOTE_STATUSES.map((s) => ({ key: s, label: t.quoteStatus[s] }))];

  return (
    <section className="flex flex-col gap-gutter-md">
      <PageHeader title={t.quotes.title} />
      <nav aria-label={t.quotes.filter} className="overflow-x-auto">
        <ul className="flex gap-2">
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
              <li key={q.id}>
                <Link href={`/admin/cotizaciones/${q.id}`} className="flex flex-col gap-1 px-gutter-md py-3 hover:bg-surface-container-low md:flex-row md:items-center md:gap-gutter-md">
                  <span className="flex items-center justify-between gap-3 md:w-56 md:shrink-0">
                    <span className="font-mono text-mono-md text-primary">{q.folio}</span>
                    <span className="md:hidden"><QuoteStatusBadge status={q.status} label={t.quoteStatus[q.status]} /></span>
                  </span>
                  <span className="min-w-0 flex-1 font-body text-body-md">
                    <span className="font-medium">{q.company}</span>
                    <span className="text-on-surface-variant"> · {q.name}</span>
                  </span>
                  <span className="min-w-0 flex-1 truncate font-body text-body-md text-on-surface-variant">
                    {q.quote_items.map((i) => `${i.qty}× ${i.product_name}`).join(", ")}
                  </span>
                  <span className="font-mono text-label-sm text-on-surface-variant md:w-40 md:text-right">{formatDate(q.created_at, lang)}</span>
                  <span className="hidden md:block"><QuoteStatusBadge status={q.status} label={t.quoteStatus[q.status]} /></span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </section>
  );
}

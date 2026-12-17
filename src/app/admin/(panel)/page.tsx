import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, Card, PageHeader, QuoteStatusBadge, formatDate, type QuoteStatus } from "@/components/admin/ui";
import { CATALOG_ROLES, QUOTE_ROLES, requireRole } from "@/lib/admin/auth";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";
import { createSessionClient } from "@/lib/supabase/session";

export const metadata: Metadata = { title: "Dashboard" };

const DAY = 24 * 60 * 60 * 1000;
const laDate = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });

export default async function DashboardPage() {
  const user = await requireRole();
  const lang = await getAdminLang();
  const t = getAdminDictionary(lang);
  const supabase = await createSessionClient();
  const canQuotes = QUOTE_ROLES.includes(user.role);
  const canCatalog = CATALOG_ROLES.includes(user.role);

  const now = new Date();
  const since = new Date(now.getTime() - 30 * DAY).toISOString();

  const [productsRes, slidesRes, quotesRes, recentRes] = await Promise.all([
    supabase.from("products").select("name_en, summary_en").eq("status", "published").is("deleted_at", null),
    supabase.from("hero_slides").select("id", { count: "exact", head: true }).eq("is_active", true),
    canQuotes
      ? supabase.from("quote_requests").select("status, created_at").gte("created_at", since)
      : Promise.resolve({ data: [] as { status: QuoteStatus; created_at: string }[] }),
    canQuotes
      ? supabase
          .from("quote_requests")
          .select("id, folio, name, company, status, created_at, quote_items(product_name)")
          .order("created_at", { ascending: false })
          .limit(5)
      : Promise.resolve({ data: [] }),
  ]);

  const products = productsRes.data ?? [];
  const missingEn = products.filter((p) => !p.name_en || !p.summary_en).length;
  const quotes30 = quotesRes.data ?? [];
  const today = laDate(now);
  const todayCount = quotes30.filter((q) => laDate(new Date(q.created_at)) === today).length;

  // Nuevas: en total, no solo las de 30 días.
  let newCount = 0;
  if (canQuotes) {
    const { count } = await supabase.from("quote_requests").select("id", { count: "exact", head: true }).eq("status", "new");
    newCount = count ?? 0;
  }
  const won = quotes30.filter((q) => q.status === "won").length;
  const closeRate = quotes30.length > 0 ? `${Math.round((won / quotes30.length) * 100)}%` : "—";

  const recent = (recentRes.data ?? []) as {
    id: string;
    folio: string;
    name: string;
    company: string;
    status: QuoteStatus;
    created_at: string;
    quote_items: { product_name: string }[];
  }[];

  const pad = (n: number) => String(n).padStart(2, "0");
  const kpis = [
    ...(canQuotes ? [{ label: t.dash.kpiNew, value: pad(newCount), sub: t.dash.kpiToday.replace("{n}", String(todayCount)), tone: "text-success" }] : []),
    {
      label: t.dash.kpiProducts,
      value: pad(products.length),
      sub: missingEn > 0 ? t.dash.kpiMissingEn.replace("{n}", String(missingEn)) : t.dash.kpiAllEn,
      tone: missingEn > 0 ? "text-warning" : "text-success",
    },
    { label: t.dash.kpiSlides, value: pad(slidesRes.count ?? 0), sub: t.dash.kpiSlidesSub, tone: "text-on-surface-variant" },
    ...(canQuotes ? [{ label: t.dash.kpiClose, value: closeRate, sub: t.dash.kpiCloseSub, tone: "text-on-surface-variant" }] : []),
  ];

  return (
    <section className="flex flex-col gap-gutter-lg">
      <PageHeader title={t.dash.title} action={canCatalog ? <ButtonLink href="/admin/productos">{t.dash.newProd}</ButtonLink> : undefined} />

      <div className="grid grid-cols-2 gap-gutter-sm lg:grid-cols-4 lg:gap-gutter-md">
        {kpis.map((k) => (
          <Card key={k.label}>
            <span className="font-body text-label-sm uppercase text-on-surface-variant">{k.label}</span>
            <p className="mt-1 font-display text-headline-lg tabular-nums md:text-display-md">{k.value}</p>
            <span className={`font-mono text-label-sm ${k.tone}`}>{k.sub}</span>
          </Card>
        ))}
      </div>

      {canQuotes && (
        <Card>
          <div className="mb-3 flex items-center justify-between border-b border-outline-variant pb-2">
            <h2 className="font-display text-title-lg uppercase">{t.dash.recent}</h2>
            <Link href="/admin/cotizaciones" className="font-body text-label-sm uppercase text-primary hover:underline">{t.dash.inbox}</Link>
          </div>
          {recent.length === 0 ? (
            <p className="font-body text-body-md text-on-surface-variant">{t.common.empty}</p>
          ) : (
            <ul className="divide-y divide-outline-variant">
              {recent.map((q) => (
                <li key={q.id}>
                  <Link href={`/admin/cotizaciones/${q.id}`} className="grid grid-cols-[1fr_auto] items-center gap-x-gutter-md gap-y-1 py-3 hover:bg-surface-container-low md:grid-cols-[10rem_1fr_1fr_auto]">
                    <span className="font-mono text-mono-md text-primary">{q.folio}</span>
                    <span className="font-body text-body-md md:order-none">{q.company || q.name}</span>
                    <span className="hidden font-body text-body-md text-on-surface-variant md:block">
                      {q.quote_items[0]?.product_name ?? "—"}
                      {q.quote_items.length > 1 ? ` +${q.quote_items.length - 1}` : ""}
                    </span>
                    <span className="flex items-center gap-3">
                      <span className="hidden font-mono text-label-sm text-on-surface-variant lg:inline">{formatDate(q.created_at, lang)}</span>
                      <QuoteStatusBadge status={q.status} label={t.quoteStatus[q.status]} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </section>
  );
}

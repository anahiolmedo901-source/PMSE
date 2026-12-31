import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StripeDivider } from "@/components/Brand";
import { QuoteView } from "@/components/QuoteView";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { toCardData } from "@/data/catalog";
import { listProducts } from "@/lib/catalog";
import { localePath } from "@/i18n/rutas";

export async function generateMetadata({ params }: PageProps<"/[lang]/cotizacion">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: getDictionary(lang).quote.title, robots: { index: false, follow: true }, alternates: { canonical: localePath(lang, `/cotizacion`) } };
}

export default async function QuotePage({ params }: PageProps<"/[lang]/cotizacion">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const products = (await listProducts()).map(toCardData);

  return (
    <main className="flex-1 bg-surface-container-low py-gutter-lg md:py-gutter-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-lg px-gutter-md md:px-page-margin">
        <div className="flex flex-col gap-gutter-xs border-b border-outline-variant pb-gutter-md">
          <span className="font-body text-label-sm uppercase text-primary">{t.quote.kicker}</span>
          <h1 className="font-display text-headline-lg-mobile uppercase md:text-display-md">{t.quote.title}</h1>
          <StripeDivider />
        </div>
        <ol className="grid gap-gutter-sm sm:grid-cols-3">
          {t.quote.steps.map((step, i) => (
            <li key={step} className="flex items-center gap-3 font-body text-body-md">
              <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary font-mono text-mono-md text-on-primary">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
        <QuoteView lang={lang} products={products} t={{ quote: t.quote, product: t.product, cart: t.cart }} />
      </div>
    </main>
  );
}

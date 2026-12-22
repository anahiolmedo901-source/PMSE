import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StripeDivider } from "@/components/Brand";
import { QuoteView } from "@/components/QuoteView";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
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
  const products = (await listProducts()).map(({ slug, sku, images, kpis, es, en }) => ({ slug, sku, images, kpis, es, en }));

  return (
    <main className="flex-1 bg-surface-container-low py-gutter-lg md:py-gutter-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-lg px-gutter-md md:px-page-margin">
        <div className="flex flex-col gap-gutter-xs border-b border-outline-variant pb-gutter-md">
          <span className="font-body text-label-sm uppercase text-primary">{t.quote.kicker}</span>
          <h1 className="font-display text-headline-lg-mobile uppercase md:text-display-md">{t.quote.title}</h1>
          <StripeDivider />
        </div>
        <QuoteView lang={lang} products={products} t={{ quote: t.quote, product: t.product }} />
      </div>
    </main>
  );
}

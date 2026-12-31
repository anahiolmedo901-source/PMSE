import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StripeDivider } from "@/components/Brand";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { toCardData } from "@/data/catalog";
import { listCategories, listProducts } from "@/lib/catalog";
import { marcaDe } from "@/lib/marca";
import { alternatesFor, openGraphFor } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/catalogo">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    title: t.catalog.seoTitle,
    description: t.catalog.metaDescription,
    alternates: alternatesFor("/catalogo", lang),
    openGraph: openGraphFor(lang, t.catalog.seoTitle, t.catalog.metaDescription, "/catalogo"),
  };
}

export default async function CatalogPage({ params }: PageProps<"/[lang]/catalogo">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const [categories, products] = await Promise.all([listCategories(), listProducts()]);

  return (
    <main className="flex-1 bg-surface-container-low py-gutter-lg md:py-gutter-xl">
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-lg px-gutter-md md:px-page-margin">
        <div className="flex flex-col gap-gutter-xs border-b border-outline-variant pb-gutter-md">
          <span className="font-body text-label-sm uppercase text-primary">{t.catalog.kicker}</span>
          <h1 className="font-display text-headline-lg-mobile uppercase md:text-display-md">{t.catalog.title}</h1>
          <StripeDivider />
          <p className="mt-1 max-w-3xl font-body text-body-md text-on-surface-variant md:text-body-lg">{t.catalog.howTo}</p>
        </div>
        <CatalogBrowser
          lang={lang}
          categories={categories}
          products={products.map((p) => ({ ...toCardData(p), brand: marcaDe(p, t.brands.items) }))}
          brands={t.brands.items.map(({ id, name }) => ({ id, name }))}
          t={{ catalog: t.catalog, condition: t.condition, product: t.product, quote: t.quote }}
        />
      </div>
    </main>
  );
}

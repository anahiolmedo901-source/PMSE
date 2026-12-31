import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToQuoteButton } from "@/components/AddToQuoteButton";
import { Icon } from "@/components/Icon";
import { ProductCard } from "@/components/ProductCard";
import { ProductGallery } from "@/components/ProductGallery";
import { PriceTag } from "@/components/PriceTag";
import { ProductTabs } from "@/components/ProductTabs";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getProduct, listCategories, listProducts, listRelatedProducts } from "@/lib/catalog";
import { alternatesFor, openGraphFor } from "@/lib/seo";
import { localePath } from "@/i18n/rutas";
import { JsonLd } from "@/components/JsonLd";
import { absoluteUrl, breadcrumbJsonLd, BUSINESS_ID } from "@/lib/datos-estructurados";
import { calcularPrecio } from "@/lib/precio";
import type { Locale } from "@/i18n/config";
import type { Product } from "@/data/catalog";

/** Descripción para buscadores: el resumen, la condición y dónde cotizarlo (unos 150 caracteres). */
function metaDescription(product: Product, lang: Locale): string {
  const t = getDictionary(lang);
  const summary = product[lang].summary.trim().replace(/([^.!?])$/, "$1.");
  const cond = t.condition[product.condition];
  const condText = lang === "es" ? `Equipo ${cond.toLowerCase()}.` : `${cond} equipment.`;
  return `${summary} ${condText} ${t.product.metaSuffix}`;
}

/*
 * La ficha entera depende del equipo de la URL y debe responder 404 real si no existe,
 * así que se renderiza por navegación en lugar de compartir un esqueleto (ver docs de Next:
 * instant-shell-url-data). Las fichas siguen pregeneradas y se actualizan con la etiqueta "catalogo".
 */
export const instant = false;

/** Piezas con precio publicado (cables, cuchillas, boquillas, herramientas): son cientos y casi no cambian. */
const PIEZAS = new Set(["cables", "boquillas", "accesorios", "herramientas"]);

/*
 * En la compilación se generan los equipos; las piezas con precio (cientos) se generan en su primera
 * visita y desde ahí quedan en caché, para que la compilación en Hostinger no tarde de más.
 */
export async function generateStaticParams() {
  const slugs = (await listProducts()).filter((p) => !(p.price != null && PIEZAS.has(p.category))).map((p) => p.slug);
  return locales.flatMap((lang) => slugs.map((slug) => ({ lang, slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/catalogo/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const product = await getProduct(slug);
  if (!isLocale(lang) || !product) return {};
  const description = metaDescription(product, lang);
  return {
    title: product[lang].name,
    description,
    alternates: alternatesFor(`/catalogo/${slug}`, lang),
    openGraph: {
      ...openGraphFor(lang, product[lang].name, description, `/catalogo/${slug}`),
      ...(product.images[0] ? { images: [{ url: product.images[0], alt: product[lang].name }] } : {}),
    },
  };
}

export default async function ProductPage({ params }: PageProps<"/[lang]/catalogo/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const product = await getProduct(slug);
  if (!product) notFound();
  const t = getDictionary(lang);
  const d = product[lang];
  const [related, categories] = await Promise.all([listRelatedProducts(product, 3), listCategories()]);
  const category = categories.find((c) => c.id === product.category);

  const kpis = [
    { label: t.product.kpiPressure, value: product.kpis.pressure[lang] },
    { label: t.product.kpiFlow, value: product.kpis.flow[lang] },
    { label: t.product.kpiCapacity, value: product.kpis.capacity[lang] },
    { label: t.product.kpiFormat, value: product.kpis.format[lang] },
  ].filter((k) => k.value);

  // Datos estructurados para buscadores (schema.org Product). Con precio publicado lleva la oferta;
  // sin precio se cotiza y no se declara oferta.
  const precio = calcularPrecio(product.price);
  const url = absoluteUrl(localePath(lang, `/catalogo/${slug}`));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: d.name,
    description: d.summary,
    sku: product.sku,
    url,
    ...(product.images.length ? { image: product.images.slice(0, 3).map((src) => absoluteUrl(src)) } : {}),
    itemCondition:
      product.condition === "new"
        ? "https://schema.org/NewCondition"
        : product.condition === "refurbished"
          ? "https://schema.org/RefurbishedCondition"
          : "https://schema.org/UsedCondition",
    // Sin "brand": PMSE vende equipos de otras marcas y no debe figurar como fabricante.
    ...(precio
      ? {
          offers: {
            "@type": "Offer",
            price: precio.final.toFixed(2),
            priceCurrency: "USD",
            url,
            seller: { "@id": BUSINESS_ID },
          },
        }
      : {}),
  };

  return (
    <main className="flex-1 py-gutter-lg md:py-gutter-xl">
      <JsonLd data={jsonLd} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t.nav.home, path: localePath(lang, "") },
          { name: t.nav.catalog, path: localePath(lang, "/catalogo") },
          ...(category ? [{ name: category.name[lang], path: localePath(lang, `/categorias/${category.id}`) }] : []),
          { name: d.name, path: localePath(lang, `/catalogo/${slug}`) },
        ])}
      />
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-lg px-gutter-md md:px-page-margin">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-body text-label-sm uppercase text-on-surface-variant">
          <Link href={localePath(lang, `/catalogo`)} className="inline-flex items-center gap-1 text-primary hover:underline">
            <Icon name="arrowBack" className="size-4" />
            {t.product.back}
          </Link>
          {category && (
            <>
              <span aria-hidden="true">/</span>
              <Link href={localePath(lang, `/categorias/${category.id}`)} className="text-primary hover:underline">
                {category.name[lang]}
              </Link>
            </>
          )}
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="text-on-surface">{d.name}</span>
        </nav>

        {/* grid-cols-1 y min-w-0: en pantallas angostas la columna no crece más que la pantalla. */}
        <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-12 lg:gap-gutter-xl">
          <div className="min-w-0 lg:col-span-7">
            <ProductGallery images={product.images} name={d.name} pendingLabel={t.product.photoPending} photoLabel={t.product.photo} referenceLabel={t.product.referenceImage} />
          </div>

          <div className="flex min-w-0 flex-col gap-gutter-md rounded border border-outline-variant bg-surface-container-low p-gutter-md md:p-gutter-lg lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="rounded bg-primary-container px-2.5 py-1 font-body text-label-sm uppercase text-on-primary-container">
                {t.condition[product.condition]}
              </span>
              <span className="font-mono text-mono-md tabular-nums text-on-surface-variant">SKU: {product.sku}</span>
            </div>
            <h1 className="font-display text-headline-lg-mobile uppercase md:text-headline-lg">{d.name}</h1>
            <p className="font-body text-body-md text-on-surface-variant">{d.summary}</p>

            <PriceTag price={product.price} t={t.product} variant="full" />

            {kpis.length > 0 && (
              <dl className="grid grid-cols-2 gap-gutter-sm border-y border-outline-variant py-gutter-md">
                {kpis.map((k) => (
                  <div key={k.label} className="rounded border border-outline-variant bg-surface p-2.5">
                    <dt className="font-body text-label-sm uppercase text-on-surface-variant">{k.label}</dt>
                    <dd className="mt-0.5 font-mono text-title-md tabular-nums">{k.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <ProductTabs
              label={t.product.tabs}
              tabs={[
                { id: "specs", label: t.product.tabSpecs, items: d.specs },
                { id: "apps", label: t.product.tabApps, items: d.apps },
                { id: "incl", label: t.product.tabIncl, items: d.incl },
              ]}
            />

            <div className="flex flex-col gap-2">
              <AddToQuoteButton
                slug={product.slug}
                name={d.name}
                label={t.product.addQuote}
                inQuoteLabel={t.product.inQuote}
                variant="full"
              />
              <p className="text-center font-body text-label-sm text-on-surface-variant">{t.quote.noPayment}</p>
            </div>
          </div>
        </div>

        {d.description.trim() && (
          <section className="flex max-w-4xl flex-col gap-gutter-sm border-t border-outline-variant pt-gutter-lg">
            <h2 className="font-display text-headline-md uppercase">{t.product.descriptionTitle}</h2>
            {d.description
              .split(/\n\s*\n/)
              .map((para) => para.trim())
              .filter(Boolean)
              .map((para) => (
                <p key={para.slice(0, 40)} className="font-body text-body-lg text-on-surface-variant">
                  {para}
                </p>
              ))}
          </section>
        )}

        {related.length > 0 && (
          <section className="flex flex-col gap-gutter-md border-t border-outline-variant pt-gutter-lg">
            <h2 className="font-display text-headline-md uppercase">{t.product.related}</h2>
            <div className="grid items-stretch gap-gutter-md sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <ProductCard key={p.slug} product={p} lang={lang} t={t} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

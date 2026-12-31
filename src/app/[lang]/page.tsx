import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StripeDivider } from "@/components/Brand";
import { HeroCarousel } from "@/components/HeroCarousel";
import { Icon } from "@/components/Icon";
import { Photo } from "@/components/Photo";
import { ProductCard } from "@/components/ProductCard";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { listCategories, listFeaturedProducts, listHeroSlides, listVisibleSections } from "@/lib/catalog";
import { storageUrl } from "@/lib/supabase/config";
import { alternatesFor } from "@/lib/seo";
import { localePath } from "@/i18n/rutas";
import { JsonLd } from "@/components/JsonLd";
import { businessJsonLd, websiteJsonLd } from "@/lib/datos-estructurados";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { alternates: alternatesFor("", lang) };
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);
  const [slides, categories, featured, sections] = await Promise.all([
    listHeroSlides(),
    listCategories(),
    listFeaturedProducts(3),
    listVisibleSections(),
  ]);
  // Secciones que el panel puede ocultar.
  const show = (key: (typeof sections)[number]) => sections.includes(key);

  return (
    <main>
      <JsonLd data={businessJsonLd(lang)} />
      <JsonLd data={websiteJsonLd(lang)} />
      {show("hero") && slides.length > 0 ? (
        <HeroCarousel slides={slides} lang={lang} t={{ hero: t.hero }} />
      ) : (
        <h1 className="sr-only">{t.meta.title}</h1>
      )}

      {show("confianza") && (
        <section aria-label={t.trust.map((x) => x.v).join(" · ")} className="border-t border-graphite bg-pure-black text-on-carbony">
          <ul className="mx-auto grid max-w-7xl grid-cols-2 px-gutter-md md:grid-cols-4 md:divide-x md:divide-graphite md:px-page-margin">
            {t.trust.map((item) => (
              <li key={item.k} className="py-gutter-md pr-gutter-md md:px-gutter-md md:first:pl-0">
                <span className="font-body text-label-sm uppercase text-secondary">{item.k}</span>
                <p className="mt-1 font-body text-label-sm uppercase text-on-carbony md:text-label-lg">{item.v}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {show("lineas") && (
        <section className="py-gutter-xl md:py-section">
          <div className="mx-auto flex max-w-7xl flex-col gap-gutter-lg px-gutter-md md:gap-gutter-xl md:px-page-margin">
            <div className="flex flex-wrap items-end justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-display text-headline-lg-mobile uppercase md:text-display-md">{t.home.catHeading}</h2>
                <StripeDivider />
              </div>
              <Link href={localePath(lang, `/catalogo`)} className="inline-flex items-center gap-2 font-body text-label-sm uppercase tracking-wider text-primary hover:text-primary-hover">
                {t.home.catLink}
                <Icon name="arrowForward" />
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-gutter-sm md:grid-cols-3 md:gap-gutter-md">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link
                    href={localePath(lang, `/catalogo#${c.id}`)}
                    className="group flex h-full flex-col overflow-hidden rounded border border-outline-variant bg-surface transition-colors duration-150 hover:border-primary"
                  >
                    <Photo src={c.image} alt={c.name[lang]} pendingLabel={t.product.photoPending} sizes="(min-width: 768px) 33vw, 50vw" className="h-28 w-full md:h-52" />
                    <div className="flex flex-col gap-1 p-gutter-sm md:p-gutter-md">
                      <span className="font-body text-label-sm uppercase text-primary">{c.tag[lang]}</span>
                      <h3 className="font-display text-title-md uppercase md:text-title-lg">{c.name[lang]}</h3>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {show("destacados") && featured.length > 0 && (
        <section className="border-t border-outline-variant bg-surface-container-low py-gutter-xl md:py-section">
          <div className="mx-auto flex max-w-7xl flex-col gap-gutter-lg px-gutter-md md:px-page-margin">
            <div className="flex flex-wrap items-end justify-between gap-gutter-sm">
              <div>
                <span className="font-body text-label-sm uppercase text-primary">{t.home.yardKicker}</span>
                <h2 className="mt-1 font-display text-headline-lg-mobile uppercase md:text-display-md">{t.home.yardHeading}</h2>
              </div>
              <Link href={localePath(lang, `/catalogo`)} className="rounded border border-outline bg-surface px-4 py-2.5 font-body text-label-sm uppercase transition-colors duration-150 hover:border-primary">
                {t.home.yardAll}
              </Link>
            </div>
            <div className="grid items-stretch gap-gutter-md sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((p) => (
                <ProductCard key={p.slug} product={p} lang={lang} t={t} />
              ))}
            </div>
          </div>
        </section>
      )}

      {show("marcas") && (
        <section className="border-t border-outline-variant py-gutter-xl md:py-section">
          <div className="mx-auto flex max-w-7xl flex-col gap-gutter-lg px-gutter-md md:px-page-margin">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-sm uppercase text-primary">{t.brands.kicker}</span>
              <h2 className="font-display text-headline-lg-mobile uppercase md:text-display-md">{t.brands.title}</h2>
              <StripeDivider />
            </div>
            <ul className="grid grid-cols-2 gap-gutter-sm md:grid-cols-3 md:gap-gutter-md lg:grid-cols-4">
              {t.brands.items.map((b) => {
                // Marcas con productos en el catálogo: llevan a su categoría principal. PipeHunter™
                // abarca varias categorías y sus equipos van primero, así que abre el catálogo completo.
                const catalogLink = (
                  {
                    "max-life": "/catalogo#herramientas",
                    pipehunter: "/catalogo",
                    hathorn: "/catalogo#alcantarillado",
                    "red-dawg": "/catalogo#boquillas",
                    copperhead: "/catalogo#boquillas",
                    hotjet: "/catalogo#desasolve",
                    gorlitz: "/catalogo#destapadoras",
                  } as Record<string, string>
                )[b.id];
                const own = Boolean(catalogLink);
                return (
                  <li key={b.id}>
                    <Link
                      href={localePath(lang, catalogLink ?? "/contacto")}
                      className="group flex h-full flex-col overflow-hidden rounded border border-outline-variant bg-surface transition-colors duration-150 hover:border-primary"
                    >
                      <Photo src={storageUrl(`marcas/${b.id}.webp`)} alt={b.name} pendingLabel="" sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw" className="aspect-[5/8] w-full" />
                      <div className="flex flex-1 flex-col gap-1 p-gutter-sm md:p-gutter-md">
                        <h3 className="font-display text-title-md uppercase md:text-title-lg">{b.name}</h3>
                        <p className="flex-1 font-body text-body-md text-on-surface-variant">{b.desc}</p>
                        <span className="mt-1 inline-flex items-center gap-1 font-body text-label-sm uppercase text-primary group-hover:text-primary-hover">
                          {own ? t.brands.more : t.brands.info}
                          <Icon name="arrowForward" className="size-4" />
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {show("taller") && (
        <section className="bg-carbony py-gutter-xl text-on-carbony md:py-section">
          <div className="mx-auto grid max-w-7xl items-center gap-gutter-lg px-gutter-md md:grid-cols-2 md:gap-gutter-xl md:px-page-margin">
            <Photo src={storageUrl("sitio/taller.webp")} alt={t.workshop.title} pendingLabel={t.product.photoPending} sizes="(min-width: 768px) 50vw, 100vw" className="h-56 w-full rounded border border-graphite md:h-80" />
            <div className="flex flex-col gap-gutter-md">
              <span className="font-body text-label-sm uppercase tracking-widest text-secondary">{t.workshop.kicker}</span>
              <h2 className="font-display text-headline-lg-mobile uppercase md:text-display-md">{t.workshop.title}</h2>
              <p className="font-body text-body-md text-on-carbony/85 md:text-body-lg">{t.workshop.desc}</p>
              <ul className="grid gap-gutter-sm sm:grid-cols-2">
                {t.workshop.services.map((service) => (
                  <li key={service.name} className="flex gap-2">
                    <Icon name="check" className="mt-0.5 size-5 shrink-0 text-secondary" />
                    <div>
                      <h3 className="font-body text-label-lg uppercase text-on-carbony">{service.name}</h3>
                      <p className="font-body text-body-md text-on-carbony/75">{service.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-gutter-sm">
                <Link href={localePath(lang, `/contacto`)} className="w-fit rounded bg-secondary px-6 py-3 font-body text-label-sm uppercase tracking-wider text-on-secondary transition-colors duration-150 hover:bg-secondary-hover">
                  {t.workshop.cta}
                </Link>
                <Link href={localePath(lang, `/servicios`)} className="w-fit rounded border border-on-carbony/40 px-6 py-3 font-body text-label-sm uppercase tracking-wider text-on-carbony transition-colors duration-150 hover:border-secondary hover:text-secondary">
                  {t.workshop.allServices}
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

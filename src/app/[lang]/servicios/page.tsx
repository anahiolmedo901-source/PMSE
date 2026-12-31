import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StripeDivider } from "@/components/Brand";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { Photo } from "@/components/Photo";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { localePath } from "@/i18n/rutas";
import { getServicesText } from "@/i18n/servicios";
import { breadcrumbJsonLd, servicesJsonLd } from "@/lib/datos-estructurados";
import { alternatesFor, openGraphFor } from "@/lib/seo";
import { addressLine, site, telHref } from "@/lib/site";
import { storageUrl } from "@/lib/supabase/config";

export async function generateMetadata({ params }: PageProps<"/[lang]/servicios">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const s = getServicesText(lang);
  return {
    title: s.seoTitle,
    description: s.metaDescription,
    alternates: alternatesFor("/servicios", lang),
    openGraph: openGraphFor(lang, s.seoTitle, s.metaDescription, "/servicios"),
  };
}

export default async function ServicesPage({ params }: PageProps<"/[lang]/servicios">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const s = getServicesText(lang);
  const t = getDictionary(lang);

  return (
    <main className="flex-1">
      <JsonLd data={servicesJsonLd(lang, s.services)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: s.breadcrumbHome, path: localePath(lang, "") },
          { name: s.title, path: localePath(lang, "/servicios") },
        ])}
      />

      <section className="py-gutter-lg md:py-gutter-xl">
        <div className="mx-auto grid max-w-7xl items-center gap-gutter-lg px-gutter-md md:grid-cols-2 md:gap-gutter-xl md:px-page-margin">
          <div className="flex flex-col gap-gutter-md">
            <span className="font-body text-label-sm uppercase text-primary">{s.kicker}</span>
            <h1 className="font-display text-headline-lg-mobile uppercase md:text-display-md">{s.title}</h1>
            <StripeDivider />
            <p className="font-body text-body-lg text-on-surface-variant">{s.intro}</p>
            <div className="flex flex-wrap gap-gutter-sm">
              <a href={telHref(site.phoneOffice)} className="inline-flex items-center gap-2 rounded bg-secondary px-6 py-3 font-body text-label-sm uppercase tracking-wider text-on-secondary transition-colors duration-150 hover:bg-secondary-hover">
                <Icon name="phone" className="size-4" />
                <span className="font-mono tabular-nums">{site.phoneOffice}</span>
              </a>
              <Link href={localePath(lang, "/contacto")} className="inline-flex items-center gap-2 rounded border border-outline px-6 py-3 font-body text-label-sm uppercase tracking-wider transition-colors duration-150 hover:bg-surface-container">
                <Icon name="mail" className="size-4" />
                {s.ctaContact}
              </Link>
            </div>
          </div>
          <Photo src={storageUrl("sitio/taller.webp")} alt={t.workshop.title} pendingLabel={t.product.photoPending} sizes="(min-width: 768px) 50vw, 100vw" className="h-56 w-full rounded border border-outline-variant md:h-80" />
        </div>
      </section>

      <section className="pb-gutter-lg md:pb-gutter-xl">
        <ul className="mx-auto grid max-w-7xl gap-gutter-md px-gutter-md md:grid-cols-2 md:px-page-margin">
          {s.services.map((service) => (
            <li key={service.id} id={service.id} className="flex scroll-mt-24 flex-col gap-gutter-sm rounded border border-outline-variant bg-surface-container-low p-gutter-md md:p-gutter-lg">
              <h2 className="font-display text-headline-md uppercase">{service.name}</h2>
              <p className="font-body text-body-md text-on-surface-variant">{service.desc}</p>
              <ul className="flex flex-col gap-1.5">
                {service.items.map((item) => (
                  <li key={item} className="flex gap-2 font-body text-body-md">
                    <Icon name="check" className="mt-0.5 size-5 shrink-0 text-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              {service.id === "refacciones" && (
                <Link href={localePath(lang, "/catalogo")} className="mt-auto inline-flex w-fit items-center gap-1 pt-2 font-body text-label-sm uppercase tracking-wider text-primary hover:underline">
                  {s.catalogLink}
                  <Icon name="arrowForward" className="size-4" />
                </Link>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section id="trabajos" className="scroll-mt-24 bg-surface-container-low py-gutter-lg md:py-gutter-xl">
        <div className="mx-auto grid max-w-7xl items-center gap-gutter-lg px-gutter-md md:grid-cols-[minmax(0,22rem)_1fr] md:gap-gutter-xl md:px-page-margin">
          <figure className="mx-auto flex w-full max-w-88 flex-col gap-2">
            {/* preload="none": el video (unos 4 MB) solo se descarga si alguien lo reproduce. */}
            <video
              controls
              muted
              playsInline
              preload="none"
              width={720}
              height={1280}
              poster={`/brand/trabajos/taller-${lang}.webp`}
              aria-label={s.work.videoLabel}
              className="aspect-9/16 w-full rounded border border-outline-variant bg-carbony"
            >
              <source src={`/brand/trabajos/taller-${lang}.mp4`} type="video/mp4" />
            </video>
            <figcaption className="font-body text-body-md text-on-surface-variant">{s.work.videoNote}</figcaption>
          </figure>
          <div className="flex flex-col gap-gutter-md">
            <span className="font-body text-label-sm uppercase text-primary">{s.work.kicker}</span>
            <h2 className="font-display text-headline-lg-mobile uppercase md:text-headline-lg">{s.work.title}</h2>
            <p className="font-body text-body-lg text-on-surface-variant">{s.work.desc}</p>
            <ul className="flex flex-col gap-1.5">
              {s.work.items.map((item) => (
                <li key={item} className="flex gap-2 font-body text-body-md">
                  <Icon name="check" className="mt-0.5 size-5 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="grid max-w-xl grid-cols-2 gap-gutter-sm">
              <Photo src="/brand/trabajos/van-rampa-abierta.webp" alt={s.work.photoOpen} pendingLabel={t.product.photoPending} sizes="(min-width: 768px) 18rem, 50vw" className="aspect-3/4 rounded border border-outline-variant" />
              <Photo src="/brand/trabajos/van-rampa-plegada.webp" alt={s.work.photoFolded} pendingLabel={t.product.photoPending} sizes="(min-width: 768px) 18rem, 50vw" className="aspect-3/4 rounded border border-outline-variant" />
            </div>
            <Link href={localePath(lang, "/contacto")} className="inline-flex w-fit items-center gap-2 rounded bg-secondary px-6 py-3 font-body text-label-sm uppercase tracking-wider text-on-secondary transition-colors duration-150 hover:bg-secondary-hover">
              {s.work.cta}
              <Icon name="arrowForward" className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="py-gutter-lg md:py-gutter-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-gutter-md px-gutter-md md:px-page-margin">
          <h2 className="font-display text-headline-md uppercase">{s.stepsTitle}</h2>
          <ol className="grid gap-gutter-md md:grid-cols-3">
            {s.steps.map((step, i) => (
              <li key={step.name} className="flex gap-gutter-sm">
                <span className="font-mono text-headline-md tabular-nums text-primary" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="font-body text-label-lg uppercase">{step.name}</h3>
                  <p className="font-body text-body-md text-on-surface-variant">{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-carbony py-gutter-xl text-on-carbony">
        <div className="mx-auto flex max-w-7xl flex-col gap-gutter-md px-gutter-md md:flex-row md:items-center md:justify-between md:px-page-margin">
          <div className="flex flex-col gap-2">
            <h2 className="font-display text-headline-lg-mobile uppercase md:text-headline-lg">{s.ctaTitle}</h2>
            <p className="font-body text-body-md text-on-carbony/85">{s.ctaDesc}</p>
            <p className="font-body text-body-md text-on-carbony/75">
              {addressLine}
              {site.hours && ` · ${site.hours[lang]}`}
            </p>
          </div>
          <div className="flex flex-wrap gap-gutter-sm">
            <a href={telHref(site.phoneOffice)} className="inline-flex items-center gap-2 rounded bg-secondary px-6 py-3 font-body text-label-sm uppercase tracking-wider text-on-secondary transition-colors duration-150 hover:bg-secondary-hover">
              <Icon name="phone" className="size-4" />
              {s.ctaCall}
            </a>
            <Link href={localePath(lang, "/contacto")} className="inline-flex items-center gap-2 rounded border border-on-carbony/40 px-6 py-3 font-body text-label-sm uppercase tracking-wider text-on-carbony transition-colors duration-150 hover:border-secondary hover:text-secondary">
              {s.ctaContact}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StripeDivider } from "@/components/Brand";
import { ContactForm } from "@/components/ContactForm";
import { Icon } from "@/components/Icon";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { alternatesFor, openGraphFor } from "@/lib/seo";
import { addressLine, mapsUrl, site, telHref } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/contacto">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    title: t.contact.title,
    description: t.meta.description,
    alternates: alternatesFor("/contacto", lang),
    openGraph: openGraphFor(lang, t.contact.title, t.meta.description, "/contacto"),
  };
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contacto">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang).contact;

  // Datos estructurados LocalBusiness para buscadores.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: site.company,
    url: site.url,
    telephone: `+1-${site.phoneOffice}`,
    email: site.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      addressLocality: site.address.city,
      addressRegion: site.address.region,
      postalCode: site.address.postalCode,
      addressCountry: "US",
    },
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: site.openingHours.days,
      opens: site.openingHours.opens,
      closes: site.openingHours.closes,
    },
  };

  const rows = [
    { label: t.officeLabel, value: site.phoneOffice, href: telHref(site.phoneOffice), mono: true },
    { label: t.mobileLabel, value: site.phoneMobile, href: telHref(site.phoneMobile), mono: true },
    { label: t.emailLabel, value: site.email, href: `mailto:${site.email}` },
  ];

  return (
    <main className="flex-1 py-gutter-lg md:py-gutter-xl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="mx-auto grid max-w-7xl gap-gutter-lg px-gutter-md md:px-page-margin lg:grid-cols-12 lg:gap-gutter-xl">
        <div className="flex flex-col gap-gutter-md lg:col-span-5">
          <span className="font-body text-label-sm uppercase text-primary">{t.kicker}</span>
          <h1 className="font-display text-headline-lg-mobile uppercase md:text-display-md">{t.title}</h1>
          <StripeDivider />
          <dl className="flex flex-col gap-gutter-sm rounded border border-outline-variant bg-surface-container-low p-gutter-md">
            <div>
              <dt className="font-body text-label-sm uppercase text-on-surface-variant">{t.addrLabel}</dt>
              <dd className="font-body text-body-lg font-medium">{addressLine}</dd>
              <dd>
                <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 font-body text-label-sm uppercase text-primary hover:underline">
                  <Icon name="pin" className="size-4" />
                  {t.map}
                </a>
              </dd>
            </div>
            {rows.map((r) => (
              <div key={r.label}>
                <dt className="font-body text-label-sm uppercase text-on-surface-variant">{r.label}</dt>
                <dd>
                  <a href={r.href} className={`text-primary hover:underline ${r.mono ? "font-mono text-title-md tabular-nums" : "font-body text-body-lg"}`}>
                    {r.value}
                  </a>
                </dd>
              </div>
            ))}
            {site.hours && (
              <div>
                <dt className="font-body text-label-sm uppercase text-on-surface-variant">{t.hoursLabel}</dt>
                <dd className="font-body text-body-md">{site.hours[lang]}</dd>
              </div>
            )}
          </dl>
        </div>

        <section className="flex flex-col gap-gutter-md rounded border border-outline-variant bg-surface-container-low p-gutter-md md:p-gutter-lg lg:col-span-7">
          <h2 className="font-display text-headline-md uppercase">{t.formTitle}</h2>
          <ContactForm t={t} lang={lang} />
        </section>
      </div>
    </main>
  );
}

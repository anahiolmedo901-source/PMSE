import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StripeDivider } from "@/components/Brand";
import { isLocale } from "@/i18n/config";
import { getPrivacyText } from "@/i18n/privacidad";
import { alternatesFor, openGraphFor } from "@/lib/seo";
import { addressLine, site, telHref } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/privacidad">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const p = getPrivacyText(lang);
  return {
    title: p.title,
    description: p.intro,
    alternates: alternatesFor("/privacidad", lang),
    openGraph: openGraphFor(lang, p.title, p.intro, "/privacidad"),
  };
}

export default async function PrivacyPage({ params }: PageProps<"/[lang]/privacidad">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const p = getPrivacyText(lang);

  return (
    <main className="flex-1 py-gutter-lg md:py-gutter-xl">
      <article className="mx-auto flex max-w-3xl flex-col gap-gutter-md px-gutter-md md:px-page-margin">
        <span className="font-body text-label-sm uppercase text-primary">{p.kicker}</span>
        <h1 className="font-display text-headline-lg-mobile uppercase md:text-display-md">{p.title}</h1>
        <StripeDivider />
        <p className="font-body text-body-md text-on-surface-variant">{p.updated}</p>
        <p className="font-body text-body-lg">{p.intro}</p>

        {p.sections.map((section) => (
          <section key={section.title} className="flex flex-col gap-2">
            <h2 className="font-display text-headline-md uppercase">{section.title}</h2>
            {section.paragraphs?.map((text) => (
              <p key={text} className="font-body text-body-md">{text}</p>
            ))}
            {section.items && (
              <ul className="ml-5 flex list-disc flex-col gap-1 font-body text-body-md">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {section.after?.map((text) => (
              <p key={text} className="font-body text-body-md">{text}</p>
            ))}
          </section>
        ))}

        <section className="flex flex-col gap-2">
          <h2 className="font-display text-headline-md uppercase">{p.contactTitle}</h2>
          <p className="font-body text-body-md">{p.contactLead}</p>
          <address className="flex flex-col gap-1 rounded border border-outline-variant bg-surface-container-low p-gutter-md font-body text-body-md not-italic">
            <strong>{site.company}</strong>
            <span>{addressLine}</span>
            <a href={`mailto:${site.email}`} className="text-primary hover:underline">{site.email}</a>
            <a href={telHref(site.phoneOffice)} className="font-mono tabular-nums text-primary hover:underline">{site.phoneOffice}</a>
          </address>
        </section>
      </article>
    </main>
  );
}

import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { addressLine, site, telHref } from "@/lib/site";
import { localePath } from "@/i18n/rutas";

/** Año para el aviso de derechos; se fija al generar el sitio. */
async function copyrightYear() {
  "use cache";
  return new Date().getFullYear();
}

export async function Footer({ lang, t }: { lang: Locale; t: Dictionary }) {
  const year = await copyrightYear();
  return (
    <footer className="border-t border-graphite bg-pure-black pb-24 pt-gutter-xl text-on-carbony md:pb-gutter-xl">
      <div className="mx-auto grid max-w-7xl gap-gutter-lg px-gutter-md md:grid-cols-3 md:px-page-margin">
        <div className="flex flex-col gap-gutter-sm">
          <div className="w-fit rounded bg-surface px-2.5 py-1.5">
            <Image src="/brand/pmse-logo.png" alt="PMSE" width={127} height={48} className="h-10 w-auto" />
          </div>
          <p className="font-body text-body-md text-on-carbony/75">{t.footer.tagline}</p>
        </div>
        <nav aria-label={t.footer.links} className="flex flex-col gap-2 font-body text-label-sm uppercase tracking-wider">
          <span className="text-secondary">{t.footer.links}</span>
          <Link href={localePath(lang, `/catalogo`)} className="text-on-carbony/80 hover:text-secondary">{t.nav.catalog}</Link>
          <Link href={localePath(lang, `/servicios`)} className="text-on-carbony/80 hover:text-secondary">{t.nav.services}</Link>
          <Link href={localePath(lang, `/cotizacion`)} className="text-on-carbony/80 hover:text-secondary">{t.nav.quote}</Link>
          <Link href={localePath(lang, `/contacto`)} className="text-on-carbony/80 hover:text-secondary">{t.nav.contact}</Link>
          <Link href={localePath(lang, `/privacidad`)} className="text-on-carbony/80 hover:text-secondary">{t.footer.privacy}</Link>
        </nav>
        <address className="flex flex-col gap-1 font-body text-body-md not-italic text-on-carbony/80">
          <span className="font-body text-label-sm uppercase tracking-wider text-secondary">{t.footer.contact}</span>
          <span>{addressLine}</span>
          <span>
            {t.contact.officeLabel}:{" "}
            <a href={telHref(site.phoneOffice)} className="font-mono tabular-nums hover:text-secondary">{site.phoneOffice}</a>
          </span>
          <span>
            {t.contact.mobileLabel}:{" "}
            <a href={telHref(site.phoneMobile)} className="font-mono tabular-nums hover:text-secondary">{site.phoneMobile}</a>{" "}
            <span className="text-on-carbony/65">({site.contactName})</span>
          </span>
          <a href={`mailto:${site.email}`} className="hover:text-secondary">{site.email}</a>
          {site.hours && <span>{site.hours[lang]}</span>}
        </address>
      </div>
      <p className="mx-auto mt-gutter-lg max-w-7xl border-t border-graphite px-gutter-md pt-gutter-md font-body text-body-md text-on-carbony/60 md:px-page-margin">
        © {year} {t.footer.rights}
      </p>
      <p className="mx-auto mt-2 max-w-7xl px-gutter-md font-body text-xs font-normal leading-relaxed text-on-carbony/55 md:px-page-margin">
        {t.footer.trademarks}
      </p>
    </footer>
  );
}

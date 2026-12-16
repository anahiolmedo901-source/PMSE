"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { site, telHref } from "@/lib/site";
import { Icon } from "./Icon";
import { useQuoteCount } from "./useQuote";

interface Props {
  lang: Locale;
  t: Pick<Dictionary, "nav" | "header">;
}

export function Header({ lang, t }: Props) {
  const pathname = usePathname();
  const count = useQuoteCount();
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  const links = [
    { href: `/${lang}`, label: t.nav.home, exact: true },
    { href: `/${lang}/catalogo`, label: t.nav.catalog },
    { href: `/${lang}/cotizacion`, label: t.nav.quote },
    { href: `/${lang}/contacto`, label: t.nav.contact },
  ];
  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  // Misma página en el otro idioma.
  const switchTo = (target: Locale) => pathname.replace(/^\/(es|en)(?=\/|$)/, `/${target}`);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const langSwitch = (
    <div role="group" aria-label={t.nav.language} className="inline-flex overflow-hidden rounded border border-graphite">
      {(["es", "en"] as const).map((l) => (
        <Link
          key={l}
          href={switchTo(l)}
          hrefLang={l}
          lang={l}
          aria-current={l === lang ? "true" : undefined}
          className={`px-2.5 py-1 font-body text-label-sm uppercase transition-colors duration-150 ${
            l === lang ? "bg-primary text-on-primary" : "text-on-carbony/80 hover:text-on-carbony"
          }`}
        >
          {l}
        </Link>
      ))}
    </div>
  );

  return (
    <header className="sticky top-0 z-40 h-14 border-t-2 border-primary bg-carbon-deep text-on-carbony md:h-16">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-gutter-md px-gutter-sm md:px-page-margin">
        <div className="flex items-center gap-2 md:gap-gutter-md">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={t.nav.menu}
            aria-expanded={open}
            aria-controls="mobile-drawer"
            className="p-1.5 hover:text-secondary md:hidden"
          >
            <Icon name="menu" className="size-6" />
          </button>
          <Link href={`/${lang}`} className="flex items-center rounded bg-surface px-2.5 py-1">
            <Image
              src="/brand/pmse-logo.png"
              alt="PMSE · Plumber Municipal Sewer Equipment"
              width={2400}
              height={907}
              priority
              className="h-6 w-auto md:h-8"
            />
          </Link>
          <nav aria-label={t.nav.main} className="hidden items-center gap-gutter-md font-body text-label-sm uppercase tracking-wider md:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href, l.exact) ? "page" : undefined}
                className={`transition-colors duration-150 hover:text-secondary ${
                  isActive(l.href, l.exact) ? "text-secondary" : "text-on-carbony/80"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex shrink-0 items-center gap-2 md:gap-gutter-sm">
          {langSwitch}
          <a
            href={telHref(site.phoneOffice)}
            className="hidden px-2 font-mono text-mono-md tabular-nums text-on-carbony/90 hover:text-secondary lg:inline"
          >
            {site.phoneOffice}
          </a>
          <Link
            href={`/${lang}/cotizacion`}
            className="inline-flex items-center gap-2 rounded bg-secondary px-3 py-1.5 font-body text-label-sm uppercase tracking-wider text-on-secondary transition-colors duration-150 hover:bg-secondary-hover md:px-5 md:py-2.5"
          >
            <span className="tabular-nums">
              {t.header.quoteButton} ({count})
            </span>
            <Icon name="arrowForward" className="hidden size-4 md:block" />
          </Link>
        </div>
      </div>

      {open && (
        <div id="mobile-drawer" className="fixed inset-0 z-50 flex bg-pure-black/75 md:hidden">
          <nav
            aria-label={t.nav.main}
            className="flex min-h-dvh w-72 flex-col justify-between border-r border-graphite bg-carbon-deep p-gutter-md"
          >
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between border-b border-graphite pb-gutter-sm">
                <span className="font-display text-title-lg uppercase text-secondary">PMSE · Gardena, CA</span>
                <button ref={closeRef} type="button" onClick={() => setOpen(false)} aria-label={t.nav.close} className="p-1">
                  <Icon name="close" />
                </button>
              </div>
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(l.href, l.exact) ? "page" : undefined}
                  className={`rounded px-3 py-2.5 font-body text-label-lg uppercase ${
                    isActive(l.href, l.exact) ? "bg-carbony text-secondary" : "hover:bg-carbony"
                  }`}
                >
                  {l.label}
                </Link>
              ))}
            </div>
            <a href={telHref(site.phoneOffice)} className="font-mono text-mono-md tabular-nums text-secondary">
              {site.phoneOffice}
            </a>
          </nav>
          <button type="button" aria-label={t.nav.close} className="flex-1" onClick={() => setOpen(false)} />
        </div>
      )}
    </header>
  );
}

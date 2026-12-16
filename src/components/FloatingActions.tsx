import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { site, telHref } from "@/lib/site";
import { Icon } from "./Icon";

/** Botones fijos de Llamar / Cotizar, solo en móvil. */
export function FloatingActions({ lang, t }: { lang: Locale; t: Dictionary }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 gap-2 border-t border-graphite bg-carbon-deep p-2 md:hidden">
      <a
        href={telHref(site.phoneOffice)}
        className="inline-flex items-center justify-center gap-2 rounded border border-ash py-3 font-body text-label-sm uppercase text-on-carbony"
      >
        <Icon name="phone" className="size-4" />
        {t.floating.call}
      </a>
      <Link
        href={`/${lang}/cotizacion`}
        className="inline-flex items-center justify-center gap-2 rounded bg-secondary py-3 font-body text-label-sm uppercase text-on-secondary"
      >
        {t.floating.quote}
        <Icon name="arrowForward" className="size-4" />
      </Link>
    </div>
  );
}

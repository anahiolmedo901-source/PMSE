import Link from "next/link";
import type { ProductCardData } from "@/data/catalog";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { AddToQuoteButton } from "./AddToQuoteButton";
import { PriceTag } from "./PriceTag";
import { isReferenceImage, Photo } from "./Photo";
import { localePath } from "@/i18n/rutas";

interface Props {
  product: ProductCardData;
  lang: Locale;
  t: Pick<Dictionary, "catalog" | "condition" | "product" | "quote">;
  headingLevel?: "h2" | "h3";
}

export function ProductCard({ product: p, lang, t, headingLevel: Heading = "h3" }: Props) {
  const d = p[lang];
  // Las herramientas no tienen presión, caudal ni capacidad: solo se muestran los datos que existen.
  const kpis = [p.kpis.pressure[lang], p.kpis.flow[lang], p.kpis.capacity[lang]].filter(Boolean);
  const href = localePath(lang, `/catalogo/${p.slug}`);
  return (
    <article className="flex h-full flex-col overflow-hidden rounded border border-outline-variant bg-surface">
      <div className="relative">
        <Photo
          src={p.images[0]}
          alt={d.name}
          pendingLabel={t.product.photoPending}
          note={isReferenceImage(p.images[0]) ? t.product.referenceImage : undefined}
          sizes="(min-width: 768px) 33vw, 100vw"
          className="h-48 w-full"
        />
        <span className="absolute left-3 top-3 rounded bg-primary-container px-2.5 py-1 font-body text-label-sm uppercase text-on-primary-container">
          {t.condition[p.condition]}
        </span>
      </div>
      <div className="flex flex-1 flex-col justify-between gap-gutter-sm p-gutter-md">
        <div>
          <span className="font-mono text-label-sm tabular-nums text-on-surface-variant">{p.sku}</span>
          <Heading className="mt-0.5 font-display text-title-lg uppercase text-on-surface">
            <Link href={href} className="hover:text-primary">
              {d.name}
            </Link>
          </Heading>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">{d.summary}</p>
        </div>
        {kpis.length > 0 && (
          <div className="flex items-center justify-between border-t border-outline-variant pt-gutter-xs font-mono text-mono-md tabular-nums text-on-surface">
            {kpis.map((value, i) => (
              <span key={i}>{value}</span>
            ))}
          </div>
        )}
        <PriceTag price={p.price} t={t.product} />
        <div className="grid grid-cols-[2fr_3fr] gap-gutter-xs">
          <Link
            href={href}
            aria-label={`${t.catalog.viewSpecs}: ${d.name}`}
            className="flex items-center justify-center rounded border border-outline py-2.5 text-center font-body text-label-sm uppercase text-on-surface transition-colors duration-150 hover:border-primary"
          >
            {t.catalog.viewSpecs}
          </Link>
          <AddToQuoteButton slug={p.slug} name={d.name} label={t.catalog.addShort} />
        </div>
      </div>
    </article>
  );
}

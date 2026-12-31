"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Category, Condition, ProductCardData } from "@/data/catalog";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { Icon } from "./Icon";
import { ProductCard } from "./ProductCard";

/*
 * La categoría elegida vive en el #hash de la URL (/es/catalogo#vactor),
 * así el enlace se puede compartir y la página sigue siendo estática.
 */
function subscribeHash(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}
const getHash = () => {
  // Un #hash mal escrito (por ejemplo #%E0) no debe romper la página.
  try {
    return decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return "";
  }
};
const getServerHash = () => "";

/** Productos por página: el catálogo tiene cientos y no conviene pintarlos todos de golpe. */
const PER_PAGE = 50;

/** Números a mostrar: primera, última y las vecinas de la actual; null es un salto («…»). */
function pageNumbers(current: number, total: number): (number | null)[] {
  const near = Array.from({ length: total }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === total || Math.abs(n - current) <= 1,
  );
  return near.flatMap((n, i) => (i > 0 && n - near[i - 1] > 1 ? [null, n] : [n]));
}

const pageButton =
  "inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded border px-3 font-body text-label-sm uppercase transition-colors duration-150";

interface Props {
  lang: Locale;
  categories: Category[];
  products: (ProductCardData & { brand: string | null })[];
  brands: { id: string; name: string }[];
  t: Pick<Dictionary, "catalog" | "condition" | "product" | "quote">;
}

export function CatalogBrowser({ lang, categories, products, brands, t }: Props) {
  const hash = useSyncExternalStore(subscribeHash, getHash, getServerHash);
  const category = categories.some((c) => c.id === hash) ? hash : "all";
  const [condition, setCondition] = useState<"all" | Condition>("all");
  const [brand, setBrand] = useState("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const resultsRef = useRef<HTMLParagraphElement>(null);
  // Al cambiar un filtro se vuelve a la primera página.
  const filterKey = `${category}|${brand}|${condition}|${query}`;
  const [lastKey, setLastKey] = useState(filterKey);
  if (lastKey !== filterKey) {
    setLastKey(filterKey);
    setPage(1);
  }

  const setCategory = (id: string) => {
    const url = id === "all" ? window.location.pathname : `#${encodeURIComponent(id)}`;
    history.replaceState(null, "", url);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  };

  const conditions = useMemo(
    () => Array.from(new Set(products.map((p) => p.condition))),
    [products],
  );

  // Solo las marcas con productos publicados.
  const brandOptions = useMemo(() => {
    const used = new Set(products.map((p) => p.brand));
    return brands.filter((b) => used.has(b.id)).sort((a, b) => a.name.localeCompare(b.name));
  }, [products, brands]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (brand !== "all" && p.brand !== brand) return false;
      if (condition !== "all" && p.condition !== condition) return false;
      if (q) {
        const haystack = [
          p[lang].name,
          p[lang].summary,
          p.sku,
          ...Object.values(p.kpis).map((k) => k[lang]),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [products, category, brand, condition, query, lang]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, pageCount);
  const start = (current - 1) * PER_PAGE;
  const end = Math.min(start + PER_PAGE, filtered.length);

  // Al cambiar de página se vuelve al inicio de la lista (también con lector de pantalla).
  const goToPage = (n: number) => {
    setPage(n);
    resultsRef.current?.focus({ preventScroll: true });
    resultsRef.current?.scrollIntoView();
  };

  const pills = [{ id: "all", label: t.catalog.all }, ...categories.map((c) => ({ id: c.id, label: c.name[lang] }))];
  const hasFilters = category !== "all" || brand !== "all" || condition !== "all" || query !== "";

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-md rounded border border-outline-variant bg-surface p-gutter-md">
        <div role="group" aria-label={t.catalog.categoryFilter} className="flex flex-wrap items-center gap-2">
          {pills.map((c) => {
            const active = category === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                aria-pressed={active}
                className={`rounded px-3 py-1.5 font-body text-label-sm uppercase transition-colors duration-150 ${
                  active
                    ? "bg-primary text-on-primary"
                    : "bg-surface-container text-on-surface hover:bg-surface-container-low"
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>
        <div className="flex flex-col gap-gutter-sm sm:flex-row sm:items-center">
          <label className="sr-only" htmlFor="filter-brand">
            {t.catalog.brand}
          </label>
          <select
            id="filter-brand"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="rounded border border-outline bg-surface px-3 py-2 font-body text-body-md text-on-surface"
          >
            <option value="all">{t.catalog.brandAll}</option>
            {brandOptions.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="filter-condition">
            {t.catalog.condition}
          </label>
          <select
            id="filter-condition"
            value={condition}
            onChange={(e) => setCondition(e.target.value as "all" | Condition)}
            className="rounded border border-outline bg-surface px-3 py-2 font-body text-body-md text-on-surface"
          >
            <option value="all">{t.catalog.condAll}</option>
            {conditions.map((c) => (
              <option key={c} value={c}>
                {t.condition[c]}
              </option>
            ))}
          </select>
          <div className="relative">
            <label className="sr-only" htmlFor="filter-search">
              {t.catalog.searchLabel}
            </label>
            <input
              id="filter-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.catalog.search}
              className="w-full rounded border border-outline bg-surface py-2 pl-9 pr-3 font-body text-body-md text-on-surface sm:w-64"
            />
            <Icon name="search" className="absolute left-2.5 top-2.5 size-5 text-on-surface-variant" />
          </div>
        </div>
      </div>

      <p ref={resultsRef} role="status" tabIndex={-1} className="scroll-mt-24 font-mono text-mono-md tabular-nums text-on-surface-variant">
        {pageCount > 1
          ? `${t.catalog.page} ${current} ${t.catalog.of} ${pageCount} · ${start + 1}–${end} ${t.catalog.of} ${filtered.length} ${t.catalog.units}`
          : `${filtered.length} ${filtered.length === 1 ? t.catalog.unit : t.catalog.units}`}
      </p>

      {filtered.length > 0 ? (
        <div className="grid items-stretch gap-gutter-md sm:grid-cols-2 lg:grid-cols-3">
          {filtered.slice(start, end).map((p) => (
            <ProductCard key={p.slug} product={p} lang={lang} t={t} headingLevel="h2" />
          ))}
        </div>
      ) : null}

      {pageCount > 1 && (
        <nav aria-label={t.catalog.pages} className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => goToPage(current - 1)}
            disabled={current === 1}
            className={`${pageButton} border-outline bg-surface text-on-surface hover:border-primary disabled:pointer-events-none disabled:opacity-40`}
          >
            <Icon name="arrowForward" className="size-4 rotate-180" />
            {t.catalog.prevPage}
          </button>
          <ul className="order-first flex w-full items-center justify-center gap-1 sm:order-none sm:w-auto sm:gap-2">
            {pageNumbers(current, pageCount).map((n, i) =>
              n === null ? (
                <li key={`salto-${i}`} aria-hidden="true" className="text-on-surface-variant">
                  …
                </li>
              ) : (
                <li key={n}>
                  <button
                    type="button"
                    onClick={() => goToPage(n)}
                    aria-label={`${t.catalog.page} ${n}`}
                    aria-current={n === current ? "page" : undefined}
                    className={`${pageButton} tabular-nums ${
                      n === current
                        ? "border-primary bg-primary text-on-primary"
                        : "border-outline bg-surface text-on-surface hover:border-primary"
                    }`}
                  >
                    {n}
                  </button>
                </li>
              ),
            )}
          </ul>
          <button
            type="button"
            onClick={() => goToPage(current + 1)}
            disabled={current === pageCount}
            className={`${pageButton} border-outline bg-surface text-on-surface hover:border-primary disabled:pointer-events-none disabled:opacity-40`}
          >
            {t.catalog.nextPage}
            <Icon name="arrowForward" className="size-4" />
          </button>
        </nav>
      )}

      {filtered.length === 0 && (
        <div className="flex flex-col items-start gap-gutter-sm rounded border border-outline-variant bg-surface p-gutter-lg">
          <p className="font-body text-body-lg text-on-surface-variant">{t.catalog.empty}</p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                setBrand("all");
                setCondition("all");
                setQuery("");
              }}
              className="font-body text-label-sm uppercase text-primary hover:underline"
            >
              {t.catalog.clear}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

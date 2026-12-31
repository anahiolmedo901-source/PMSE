"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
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

/** Tarjetas por tanda: el catálogo tiene cientos de productos y no conviene pintarlos todos de golpe. */
const PAGE = 24;

interface Props {
  lang: Locale;
  categories: Category[];
  products: ProductCardData[];
  t: Pick<Dictionary, "catalog" | "condition" | "product" | "quote">;
}

export function CatalogBrowser({ lang, categories, products, t }: Props) {
  const hash = useSyncExternalStore(subscribeHash, getHash, getServerHash);
  const category = categories.some((c) => c.id === hash) ? hash : "all";
  const [condition, setCondition] = useState<"all" | Condition>("all");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  // Al cambiar un filtro se vuelve a la primera tanda.
  const filterKey = `${category}|${condition}|${query}`;
  const [lastKey, setLastKey] = useState(filterKey);
  if (lastKey !== filterKey) {
    setLastKey(filterKey);
    setLimit(PAGE);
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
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
  }, [products, category, condition, query, lang]);

  const pills = [{ id: "all", label: t.catalog.all }, ...categories.map((c) => ({ id: c.id, label: c.name[lang] }))];
  const hasFilters = category !== "all" || condition !== "all" || query !== "";

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-md rounded border border-outline-variant bg-surface p-gutter-md lg:flex-row lg:items-center lg:justify-between">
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

      <p role="status" className="font-mono text-mono-md tabular-nums text-on-surface-variant">
        {filtered.length} {filtered.length === 1 ? t.catalog.unit : t.catalog.units}
      </p>

      {filtered.length > 0 ? (
        <div className="grid items-stretch gap-gutter-md sm:grid-cols-2 lg:grid-cols-3">
          {filtered.slice(0, limit).map((p) => (
            <ProductCard key={p.slug} product={p} lang={lang} t={t} headingLevel="h2" />
          ))}
        </div>
      ) : null}

      {filtered.length > limit && (
        <button
          type="button"
          onClick={() => setLimit((n) => n + PAGE)}
          className="mx-auto rounded border border-outline bg-surface px-6 py-3 font-body text-label-sm uppercase tracking-wider text-on-surface transition-colors duration-150 hover:border-primary"
        >
          {t.catalog.showMore} ({filtered.length - limit})
        </button>
      )}

      {filtered.length === 0 && (
        <div className="flex flex-col items-start gap-gutter-sm rounded border border-outline-variant bg-surface p-gutter-lg">
          <p className="font-body text-body-lg text-on-surface-variant">{t.catalog.empty}</p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setCategory("all");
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

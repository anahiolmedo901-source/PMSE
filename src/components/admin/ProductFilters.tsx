"use client";

import Link from "next/link";
import { useRef } from "react";
import { ghostButton, inputClass, labelClass, primaryButton } from "./ui";

interface ProductFiltersProps {
  archived: boolean;
  values: { q: string; cat: string; estado: string; orden: string };
  categories: { id: string; name: string }[];
  sorts: Record<string, string>;
  t: {
    search: string;
    searchPlaceholder: string;
    category: string;
    allCategories: string;
    status: string;
    allStatuses: string;
    sortLabel: string;
    clear: string;
    statuses: { published: string; draft: string };
  };
}

/**
 * Buscador de productos. Es un formulario GET: los filtros quedan en la dirección,
 * así se conservan al volver de editar un producto. Las listas se aplican al cambiarlas.
 */
export function ProductFilters({ archived, values, categories, sorts, t }: ProductFiltersProps) {
  const form = useRef<HTMLFormElement>(null);
  const submit = () => form.current?.requestSubmit();

  return (
    <form ref={form} method="get" action="/admin/productos" role="search" className="grid gap-gutter-sm sm:grid-cols-2 lg:grid-cols-[2fr_1.4fr_1fr_1fr_auto]">
      {archived && <input type="hidden" name="vista" value="archivados" />}
      <div className="sm:col-span-2 lg:col-span-1">
        <label htmlFor="pf-q" className={labelClass}>{t.search}</label>
        <input id="pf-q" name="q" type="search" defaultValue={values.q} placeholder={t.searchPlaceholder} maxLength={80} className={inputClass} />
      </div>
      <div>
        <label htmlFor="pf-cat" className={labelClass}>{t.category}</label>
        <select id="pf-cat" name="cat" defaultValue={values.cat} onChange={submit} className={inputClass}>
          <option value="">{t.allCategories}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
      {archived ? (
        <div className="hidden lg:block" />
      ) : (
        <div>
          <label htmlFor="pf-estado" className={labelClass}>{t.status}</label>
          <select id="pf-estado" name="estado" defaultValue={values.estado} onChange={submit} className={inputClass}>
            <option value="">{t.allStatuses}</option>
            <option value="published">{t.statuses.published}</option>
            <option value="draft">{t.statuses.draft}</option>
          </select>
        </div>
      )}
      <div>
        <label htmlFor="pf-orden" className={labelClass}>{t.sortLabel}</label>
        <select id="pf-orden" name="orden" defaultValue={values.orden} onChange={submit} className={inputClass}>
          {Object.entries(sorts).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </div>
      <div className="flex items-end gap-gutter-sm">
        <button type="submit" className={`${primaryButton} flex-1 lg:flex-none`}>{t.search}</button>
        <Link href={archived ? "/admin/productos?vista=archivados" : "/admin/productos"} className={`${ghostButton} flex-1 lg:flex-none`}>{t.clear}</Link>
      </div>
    </form>
  );
}

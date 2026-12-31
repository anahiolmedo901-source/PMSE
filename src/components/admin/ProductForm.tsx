"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { saveProduct } from "@/app/admin/acciones/productos";
import type { AdminDictionary } from "@/lib/admin/textos";
import { inputClass, labelClass, primaryButton } from "./ui";
import { FlashToast, ResultNotice } from "./Toaster";

export interface ProductFormValues {
  id?: string;
  slug: string;
  sku: string;
  category_id: string;
  condition: "new" | "refurbished" | "used";
  availability: "available" | "on_order" | "sold";
  status: "draft" | "published" | "archived";
  featured: boolean;
  sort_order: number;
  price_public: number | null;
  show_price: boolean;
  name_es: string;
  name_en: string;
  summary_es: string;
  summary_en: string;
  description_es: string;
  description_en: string;
  specs_es: string[];
  specs_en: string[];
  apps_es: string[];
  apps_en: string[];
  incl_es: string[];
  incl_en: string[];
  kpis: Record<"pressure" | "flow" | "capacity" | "format", { es: string; en: string }>;
}

interface ProductFormProps {
  values: ProductFormValues;
  categories: { id: string; name: string }[];
  t: Pick<AdminDictionary, "prod" | "conditions" | "availabilities" | "statuses" | "common">;
  savedNotice?: string;
}

export function ProductForm({ values, categories, t, savedNotice }: ProductFormProps) {
  const [state, action, pending] = useActionState(saveProduct, null);
  const [tab, setTab] = useState<"es" | "en">("es");
  const bad = new Set(state && !state.ok ? (state.fields ?? []) : []);
  const invalid = (name: string) => (bad.has(name) ? true : undefined);
  // Sin reiniciar el formulario: si hay un error, lo escrito se queda.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  };

  const field = (name: keyof ProductFormValues | string, label: string, input: React.ReactNode, help?: string) => (
    <div>
      <label htmlFor={`f-${name}`} className={labelClass}>{label}</label>
      {input}
      {help && <p className="mt-1 font-body text-label-sm text-on-surface-variant">{help}</p>}
    </div>
  );

  const langPanel = (l: "es" | "en") => (
    <div id={`panel-${l}`} role="tabpanel" aria-labelledby={`tab-${l}`} hidden={tab !== l} className="grid gap-gutter-md md:grid-cols-2">
      {field(`name_${l}`, `${t.prod.name}${l === "en" ? ` (${t.common.optional})` : " *"}`,
        <input id={`f-name_${l}`} name={`name_${l}`} defaultValue={values[`name_${l}`]} required={l === "es"} maxLength={160} aria-invalid={invalid(`name_${l}`)} className={inputClass} />)}
      <div className="md:row-span-2">
        {field(`summary_${l}`, t.prod.summary,
          <textarea id={`f-summary_${l}`} name={`summary_${l}`} defaultValue={values[`summary_${l}`]} rows={5} maxLength={1200} aria-invalid={invalid(`summary_${l}`)} className={inputClass} />)}
      </div>
      <fieldset className="grid grid-cols-2 gap-gutter-sm">
        <legend className={labelClass}>{t.prod.kpis}</legend>
        {(["pressure", "flow", "capacity", "format"] as const).map((k) => {
          const name = `kpi_${k}_${l}`;
          const label = { pressure: t.prod.kpiPressure, flow: t.prod.kpiFlow, capacity: t.prod.kpiCapacity, format: t.prod.kpiFormat }[k];
          return (
            <div key={k}>
              <label htmlFor={`f-${name}`} className="mb-1 block font-body text-label-sm text-on-surface-variant">{label}</label>
              <input id={`f-${name}`} name={name} defaultValue={values.kpis[k][l]} maxLength={60} aria-invalid={invalid(name)} className={inputClass} />
            </div>
          );
        })}
      </fieldset>
      <div className="md:col-span-2">
        {field(`description_${l}`, t.prod.description,
          <textarea id={`f-description_${l}`} name={`description_${l}`} defaultValue={values[`description_${l}`]} rows={7} maxLength={6000} aria-invalid={invalid(`description_${l}`)} className={inputClass} />,
          t.prod.descriptionHelp)}
      </div>
      {(["specs", "apps", "incl"] as const).map((k) => (
        <div key={k}>
          {field(`${k}_${l}`, `${t.prod[k]} · ${t.common.onePerLine}`,
            <textarea id={`f-${k}_${l}`} name={`${k}_${l}`} defaultValue={values[`${k}_${l}`].join("\n")} rows={6} aria-invalid={invalid(`${k}_${l}`)} className={`${inputClass} font-mono text-mono-md`} />)}
        </div>
      ))}
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-gutter-md" noValidate>
      {values.id && <input type="hidden" name="id" value={values.id} />}

      <div className="flex flex-wrap items-center justify-end gap-gutter-sm">
        <ResultNotice state={state} />
        {savedNotice && <FlashToast tone="ok" text={savedNotice} />}
        <button type="submit" disabled={pending} className={primaryButton}>{pending ? t.common.saving : t.common.save}</button>
      </div>

      <fieldset className="grid gap-gutter-md rounded border border-outline-variant bg-surface p-gutter-md sm:grid-cols-2 lg:grid-cols-4 lg:p-gutter-lg">
        <legend className="px-1 font-display text-title-lg uppercase">{t.prod.general}</legend>
        <div className="sm:col-span-2">
          {field("slug", `${t.prod.slug} *`,
            <input id="f-slug" name="slug" defaultValue={values.slug} required maxLength={120} aria-invalid={invalid("slug")} className={`${inputClass} font-mono`} />, t.prod.slugHelp)}
        </div>
        {field("sku", `${t.prod.sku} *`, <input id="f-sku" name="sku" defaultValue={values.sku} required maxLength={40} aria-invalid={invalid("sku")} className={`${inputClass} font-mono`} />)}
        {field("category_id", t.prod.category,
          <select id="f-category_id" name="category_id" defaultValue={values.category_id} className={inputClass}>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>)}
        {field("condition", t.prod.condition,
          <select id="f-condition" name="condition" defaultValue={values.condition} className={inputClass}>
            {(Object.keys(t.conditions) as (keyof typeof t.conditions)[]).map((k) => <option key={k} value={k}>{t.conditions[k]}</option>)}
          </select>)}
        {field("availability", t.prod.availability,
          <select id="f-availability" name="availability" defaultValue={values.availability} className={inputClass}>
            {(Object.keys(t.availabilities) as (keyof typeof t.availabilities)[]).map((k) => <option key={k} value={k}>{t.availabilities[k]}</option>)}
          </select>)}
        {field("status", t.prod.status,
          <select id="f-status" name="status" defaultValue={values.status} className={inputClass}>
            {(Object.keys(t.statuses) as (keyof typeof t.statuses)[]).map((k) => <option key={k} value={k}>{t.statuses[k]}</option>)}
          </select>)}
        {field("sort_order", t.prod.order,
          <input id="f-sort_order" name="sort_order" type="number" min={0} max={9999} defaultValue={values.sort_order} aria-invalid={invalid("sort_order")} className={inputClass} />)}
        <label className="flex items-center gap-2 self-end pb-2 font-body text-body-md">
          <input type="checkbox" name="featured" defaultChecked={values.featured} className="size-4 accent-primary" />
          {t.prod.featured}
        </label>
        {field("price_public", t.prod.price,
          <input id="f-price_public" name="price_public" inputMode="decimal" defaultValue={values.price_public ?? ""} placeholder="0.00" aria-invalid={invalid("price_public")} className={`${inputClass} font-mono`} />, t.prod.priceHelp)}
        <label className="flex items-center gap-2 self-end pb-2 font-body text-body-md sm:col-span-3">
          <input type="checkbox" name="show_price" defaultChecked={values.show_price} className="size-4 accent-primary" />
          {t.prod.showPrice}
        </label>
      </fieldset>

      <div className="flex flex-col gap-gutter-md rounded border border-outline-variant bg-surface p-gutter-md lg:p-gutter-lg">
        <div role="tablist" className="flex gap-4 border-b border-outline-variant">
          {(["es", "en"] as const).map((l) => (
            <button
              key={l}
              id={`tab-${l}`}
              type="button"
              role="tab"
              aria-selected={tab === l}
              aria-controls={`panel-${l}`}
              onClick={() => setTab(l)}
              className={`-mb-px border-b-2 pb-2 font-body text-label-sm uppercase ${tab === l ? "border-primary text-primary" : "border-transparent text-on-surface-variant"} ${[...bad].some((f) => f.endsWith(`_${l}`)) ? "text-error" : ""}`}
            >
              {l === "es" ? t.prod.tabEs : t.prod.tabEn}
            </button>
          ))}
        </div>
        {langPanel("es")}
        {langPanel("en")}
      </div>
    </form>
  );
}

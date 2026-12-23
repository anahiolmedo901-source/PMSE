"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { createManualQuote, updateManualQuote } from "@/app/admin/acciones/cotizaciones";
import { PhoneInput } from "@/components/PhoneInput";
import type { Locale } from "@/i18n/config";
import { ProductPicker } from "./ProductPicker";
import { ResultNotice } from "./Toaster";
import { Card, ghostButton, inputClass, labelClass, primaryButton } from "./ui";

/** `id`: artículo que ya existe (al editar). `label`: nombre guardado, por si el equipo ya no está en el catálogo. */
type Row =
  | { key: number; id?: string; kind: "catalog"; slug: string; label?: string; qty: number }
  | { key: number; id?: string; kind: "custom"; name: string; sku: string; qty: number };

export interface ManualQuoteInitial {
  name: string;
  company: string;
  clientType: string;
  phoneCountry: string;
  phone: string;
  email: string;
  locale: "es" | "en";
  notes: string;
  items: ({ id: string; kind: "catalog"; slug: string; label: string; qty: number } | { id: string; kind: "custom"; name: string; sku: string; qty: number })[];
}

interface ManualQuoteFormProps {
  lang: Locale;
  products: { slug: string; sku: string; name: string }[];
  clientTypes: { value: string; label: string }[];
  /** Al editar: la cotización y sus datos actuales. */
  quoteId?: string;
  initial?: ManualQuoteInitial;
  t: {
    clientSection: string;
    client: string;
    company: string;
    clientType: string;
    phone: string;
    phoneCountry: string;
    emailOptional: string;
    contactHelp: string;
    clientLang: string;
    clientLangHelp: string;
    langNames: { es: string; en: string };
    items: string;
    itemsHelp: string;
    catalogItem: string;
    choose: string;
    search: string;
    noResults: string;
    clear: string;
    customName: string;
    customSku: string;
    qty: string;
    addItem: string;
    addCustom: string;
    removeItem: string;
    notesLabel: string;
    save: string;
    saving: string;
  };
}

let nextKey = 1;

/** Captura de una cotización que llegó por fuera del sitio. */
export function ManualQuoteForm({ lang, products, clientTypes, quoteId, initial, t }: ManualQuoteFormProps) {
  const [state, action, pending] = useActionState(quoteId ? updateManualQuote.bind(null, quoteId) : createManualQuote, null);
  const [rows, setRows] = useState<Row[]>(() =>
    initial?.items.length ? initial.items.map((it, i) => ({ ...it, key: -1 - i })) : [{ key: 0, kind: "catalog", slug: "", qty: 1 }],
  );
  const bad = new Set(state && !state.ok ? (state.fields ?? []) : []);
  const invalid = (f: string) => (bad.has(f) ? true : undefined);

  const update = (key: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? ({ ...r, ...patch } as Row) : r)));

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const items = rows
      .map((r) =>
        r.kind === "catalog"
          ? r.slug
            ? { id: r.id, slug: r.slug, qty: r.qty }
            : null
          : r.name.trim()
            ? { id: r.id, name: r.name, sku: r.sku, qty: r.qty }
            : null,
      )
      .filter(Boolean);
    data.set("items", JSON.stringify(items));
    startTransition(() => action(data));
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-gutter-md" noValidate>
      <Card>
        <h2 className="mb-gutter-sm font-display text-title-lg uppercase">{t.clientSection}</h2>
        <div className="grid gap-gutter-sm sm:grid-cols-2">
          <div>
            <label htmlFor="mq-name" className={labelClass}>{t.client} *</label>
            <input id="mq-name" name="name" required minLength={2} maxLength={120} autoComplete="off" defaultValue={initial?.name} aria-invalid={invalid("name")} className={inputClass} />
          </div>
          <div>
            <label htmlFor="mq-company" className={labelClass}>{t.company} *</label>
            <input id="mq-company" name="company" required minLength={2} maxLength={160} autoComplete="off" defaultValue={initial?.company} aria-invalid={invalid("company")} className={inputClass} />
          </div>
          <div>
            <label htmlFor="mq-type" className={labelClass}>{t.clientType} *</label>
            <select id="mq-type" name="clientType" required defaultValue={initial?.clientType ?? ""} aria-invalid={invalid("clientType")} className={inputClass}>
              <option value="" disabled>—</option>
              {clientTypes.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="mq-lang" className={labelClass}>{t.clientLang}</label>
            <select id="mq-lang" name="locale" defaultValue={initial?.locale ?? lang} aria-describedby="mq-lang-help" className={inputClass}>
              <option value="es">{t.langNames.es}</option>
              <option value="en">{t.langNames.en}</option>
            </select>
            <p id="mq-lang-help" className="mt-1 font-body text-label-sm text-on-surface-variant">{t.clientLangHelp}</p>
          </div>
          <div>
            <label htmlFor="mq-phone" className={labelClass}>{t.phone}</label>
            <PhoneInput id="mq-phone" lang={lang} countryLabel={t.phoneCountry} inputClass={inputClass} invalid={bad.has("phone")} describedBy="mq-contact-help" defaultCountry={initial?.phoneCountry} defaultNumber={initial?.phone} />
          </div>
          <div>
            <label htmlFor="mq-email" className={labelClass}>{t.emailOptional}</label>
            <input id="mq-email" name="email" type="email" maxLength={200} autoComplete="off" defaultValue={initial?.email} aria-invalid={invalid("email")} aria-describedby="mq-contact-help" className={inputClass} />
          </div>
          <p id="mq-contact-help" className="font-body text-label-sm text-on-surface-variant sm:col-span-2">{t.contactHelp}</p>
          <div className="sm:col-span-2">
            <label htmlFor="mq-notes" className={labelClass}>{t.notesLabel}</label>
            <textarea id="mq-notes" name="notes" rows={3} maxLength={2000} defaultValue={initial?.notes} className={inputClass} />
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="mb-1 font-display text-title-lg uppercase">{t.items} *</h2>
        <p className="mb-gutter-sm font-body text-body-md text-on-surface-variant">{t.itemsHelp}</p>
        <ul className="flex flex-col gap-gutter-sm">
          {rows.map((r, i) => (
            <li key={r.key} className={`grid gap-2 rounded border p-3 sm:grid-cols-[1fr_6rem_auto] sm:items-end ${bad.has("items") ? "border-error" : "border-outline-variant"}`}>
              {r.kind === "catalog" ? (
                <div>
                  <label htmlFor={`mq-item-${r.key}`} className={labelClass}>{t.catalogItem} {i + 1}</label>
                  {r.id && r.slug && !products.some((p) => p.slug === r.slug) ? (
                    // Equipo que ya no está publicado: se conserva tal cual; solo cambia la cantidad.
                    <p id={`mq-item-${r.key}`} className={`${inputClass} bg-surface-container`}>{r.label}</p>
                  ) : (
                    <ProductPicker
                      id={`mq-item-${r.key}`}
                      products={products}
                      value={r.slug}
                      onChange={(slug) => update(r.key, { slug })}
                      placeholder={t.search}
                      noResults={t.noResults}
                      clearLabel={t.clear}
                      invalid={bad.has("items") && !r.slug}
                    />
                  )}
                </div>
              ) : (
                <div className="grid gap-2 sm:grid-cols-[1fr_9rem]">
                  <div>
                    <label htmlFor={`mq-name-${r.key}`} className={labelClass}>{t.customName} {i + 1}</label>
                    <input id={`mq-name-${r.key}`} value={r.name} maxLength={255} onChange={(e) => update(r.key, { name: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor={`mq-sku-${r.key}`} className={labelClass}>{t.customSku}</label>
                    <input id={`mq-sku-${r.key}`} value={r.sku} maxLength={60} onChange={(e) => update(r.key, { sku: e.target.value })} className={`${inputClass} font-mono`} />
                  </div>
                </div>
              )}
              <div>
                <label htmlFor={`mq-qty-${r.key}`} className={labelClass}>{t.qty}</label>
                <input
                  id={`mq-qty-${r.key}`}
                  type="number"
                  min={1}
                  max={99}
                  value={r.qty}
                  onChange={(e) => update(r.key, { qty: Math.min(99, Math.max(1, Number(e.target.value) || 1)) })}
                  className={`${inputClass} font-mono`}
                />
              </div>
              <button
                type="button"
                onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}
                disabled={rows.length === 1}
                className="h-10 font-body text-label-sm uppercase text-error hover:underline disabled:opacity-40"
              >
                {t.removeItem}
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-gutter-sm flex flex-wrap gap-gutter-sm">
          <button type="button" onClick={() => setRows((rs) => [...rs, { key: nextKey++, kind: "catalog", slug: "", qty: 1 }])} className={ghostButton}>
            {t.addItem}
          </button>
          <button type="button" onClick={() => setRows((rs) => [...rs, { key: nextKey++, kind: "custom", name: "", sku: "", qty: 1 }])} className={ghostButton}>
            {t.addCustom}
          </button>
        </div>
      </Card>

      <ResultNotice state={state} />
      <div>
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? t.saving : t.save}
        </button>
      </div>
    </form>
  );
}

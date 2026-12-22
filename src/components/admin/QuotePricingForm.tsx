"use client";

import { startTransition, useActionState, useId, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { saveQuotePricing } from "@/app/admin/acciones/cotizaciones";
import {
  CURRENCY_MODES,
  SHIPPING_PRESETS,
  amountIn,
  currenciesOf,
  formatMoney,
  totalsFor,
  type Currency,
  type CurrencyMode,
  type Pricing,
} from "@/lib/cotizacion-precios";
import { ghostButton, inputClass, labelClass, primaryButton } from "./ui";

type Texts = Record<string, string>;
type Amounts = { usd: number | null; mxn: number | null };
type ExtraKey = "tax" | "shipping" | "discount" | "validity" | "leadTime" | "payment" | "notes";

interface QuotePricingFormProps {
  quoteId: string;
  lang: "es" | "en";
  items: { id: string; name: string; sku: string | null; qty: number }[];
  initial: Pricing;
  shippingPresets: Record<(typeof SHIPPING_PRESETS)[number], string>;
  t: Texts;
}

/** "1,234.50" → 1234.5; vacío o inválido → null. */
function parseMoney(s: string): number | null {
  const clean = s.replace(/[$,\s]/g, "").replace(/(USD|MXN)$/i, "");
  if (clean === "") return null;
  const n = Number(clean);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
}

/** Campo de dinero: guarda el texto tal cual mientras se escribe y avisa el número. */
function MoneyInput({ id, value, onChange, label, placeholder }: { id: string; value: number | null; onChange: (n: number | null) => void; label: string; placeholder?: string }) {
  const [text, setText] = useState(value === null ? "" : String(value));
  return (
    <input
      id={id}
      inputMode="decimal"
      autoComplete="off"
      aria-label={label}
      value={text}
      placeholder={placeholder}
      onChange={(e) => {
        setText(e.target.value);
        onChange(parseMoney(e.target.value));
      }}
      className={`${inputClass} text-right font-mono tabular-nums`}
    />
  );
}

export function QuotePricingForm({ quoteId, lang, items, initial, shippingPresets, t }: QuotePricingFormProps) {
  const [p, setP] = useState<Pricing>(initial);
  const [dirty, setDirty] = useState(false);
  const [state, action, pending] = useActionState(saveQuotePricing.bind(null, quoteId), null);
  const uid = useId();

  const update = (fn: (draft: Pricing) => Pricing) => {
    setP((prev) => fn(structuredClone(prev)));
    setDirty(true);
  };
  const curs = currenciesOf(p.currency);
  const totals = useMemo(() => currenciesOf(p.currency).map((c) => totalsFor(p, items, c)), [p, items]);
  const fmt = (n: number | null, c: Currency) => (n === null ? t.pending : formatMoney(n, c, lang));
  const key = (c: Currency) => (c === "USD" ? "usd" : "mxn") as keyof Amounts;

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData();
    data.set("pricing", JSON.stringify(p));
    startTransition(() => action(data));
    setDirty(false);
  };

  /** Monto por moneda (uno o dos campos), con lo calculado por tipo de cambio como sugerencia. */
  const amountFields = (base: string, value: Amounts, set: (a: Amounts) => void, label: string) => (
    <div className={`grid gap-gutter-sm ${curs.length === 2 ? "sm:grid-cols-2" : ""}`}>
      {curs.map((c) => {
        const calc = value[key(c)] === null ? amountIn(value, c, p) : null;
        return (
          <div key={c}>
            <label htmlFor={`${uid}-${base}-${c}`} className={labelClass}>{label} {c}</label>
            <MoneyInput
              id={`${uid}-${base}-${c}`}
              label={`${label} ${c}`}
              value={value[key(c)]}
              placeholder={calc !== null ? `≈ ${calc}` : t.emptyPending}
              onChange={(n) => set({ ...value, [key(c)]: n })}
            />
          </div>
        );
      })}
    </div>
  );

  const extraBlock = (k: ExtraKey, title: string, body: ReactNode) => (
    <fieldset key={k} className="rounded border border-outline-variant p-gutter-sm">
      <legend className="px-1 font-body text-label-sm uppercase text-on-surface">{title}</legend>
      <div className="flex flex-col gap-gutter-sm">{body}</div>
      <button
        type="button"
        onClick={() => update((d) => ((d[k].on = false), d))}
        className="mt-2 font-body text-label-sm uppercase text-error hover:underline"
      >
        {t.remove}
      </button>
    </fieldset>
  );

  const extras: { k: ExtraKey; label: string }[] = [
    { k: "tax", label: t.tax },
    { k: "shipping", label: t.shipping },
    { k: "discount", label: t.discount },
    { k: "validity", label: t.validity },
    { k: "leadTime", label: t.leadTime },
    { k: "payment", label: t.payment },
    { k: "notes", label: t.notes },
  ];
  const textExtra = (k: "validity" | "leadTime" | "payment" | "notes", placeholder?: string) => {
    const id = `${uid}-${k}`;
    const long = k === "notes" || k === "payment";
    return long ? (
      <textarea id={id} aria-label={t[k]} rows={3} maxLength={k === "notes" ? 1500 : 300} value={p[k].value} placeholder={placeholder}
        onChange={(e) => update((d) => ((d[k].value = e.target.value), d))} className={inputClass} />
    ) : (
      <input id={id} aria-label={t[k]} maxLength={160} value={p[k].value} placeholder={placeholder}
        onChange={(e) => update((d) => ((d[k].value = e.target.value), d))} className={inputClass} />
    );
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-gutter-md">
      <div>
        <h2 className="font-display text-title-lg uppercase">{t.title}</h2>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">{t.hint}</p>
      </div>

      {/* Moneda */}
      <div className="flex flex-col gap-gutter-sm">
        <span id={`${uid}-cur`} className={labelClass}>{t.currency}</span>
        <div role="group" aria-labelledby={`${uid}-cur`} className="inline-flex w-full overflow-hidden rounded border border-outline sm:w-auto">
          {CURRENCY_MODES.map((m: CurrencyMode) => (
            <button
              key={m}
              type="button"
              aria-pressed={p.currency === m}
              onClick={() => update((d) => ((d.currency = m), d))}
              className={`flex-1 px-4 py-2 font-body text-label-sm uppercase sm:flex-none ${p.currency === m ? "bg-carbony text-on-carbony" : "bg-surface hover:bg-surface-container-low"}`}
            >
              {m === "BOTH" ? `${t.both} (USD + MXN)` : m}
            </button>
          ))}
        </div>
        {p.currency === "BOTH" && (
          <div className="max-w-xs">
            <label htmlFor={`${uid}-rate`} className={labelClass}>{t.rate}</label>
            <MoneyInput id={`${uid}-rate`} label={t.rate} value={p.rate} onChange={(n) => update((d) => ((d.rate = n && n > 0 ? n : null), d))} placeholder="18.50" />
            <p className="mt-1 font-body text-label-sm text-on-surface-variant">{t.rateHelp}</p>
          </div>
        )}
      </div>

      {/* Artículos */}
      <ul className="flex flex-col divide-y divide-outline-variant rounded border border-outline-variant">
        {items.map((item) => {
          const value = p.items[item.id] ?? { usd: null, mxn: null };
          return (
            <li key={item.id} className="flex flex-col gap-gutter-sm p-gutter-sm">
              <div className="flex items-start justify-between gap-2 font-body text-body-md">
                <span className="font-medium">
                  {item.name}
                  {item.sku && <span className="ml-2 font-mono text-label-sm text-on-surface-variant">{item.sku}</span>}
                </span>
                <span className="shrink-0 font-mono text-mono-md">× {item.qty}</span>
              </div>
              {amountFields(`item-${item.id}`, value, (a) => update((d) => ((d.items[item.id] = a), d)), t.unitPrice)}
              <p className="text-right font-body text-label-sm text-on-surface-variant">
                {t.lineTotal}: {totals.map((tt) => fmt(tt.lines[item.id]?.total ?? null, tt.currency)).join(" · ")}
              </p>
            </li>
          );
        })}
      </ul>

      {/* Extras opcionales */}
      <div className="flex flex-col gap-gutter-sm">
        <span className={labelClass}>{t.extras}</span>
        <div className="flex flex-wrap gap-2">
          {extras
            .filter((e) => !p[e.k].on)
            .map((e) => (
              <button key={e.k} type="button" onClick={() => update((d) => ((d[e.k].on = true), d))} className={ghostButton}>
                + {e.label}
              </button>
            ))}
        </div>

        {p.tax.on &&
          extraBlock(
            "tax",
            t.tax,
            <>
              <div className="grid gap-gutter-sm sm:grid-cols-[2fr_1fr]">
                <div>
                  <label htmlFor={`${uid}-tax-label`} className={labelClass}>{t.taxLabel}</label>
                  <input id={`${uid}-tax-label`} maxLength={80} value={p.tax.label} onChange={(e) => update((d) => ((d.tax.label = e.target.value), d))} className={inputClass} />
                </div>
                <div>
                  <label htmlFor={`${uid}-tax-pct`} className={labelClass}>{t.taxPercent} %</label>
                  <MoneyInput id={`${uid}-tax-pct`} label={t.taxPercent} value={p.tax.percent} onChange={(n) => update((d) => ((d.tax.percent = n !== null && n <= 100 ? n : null), d))} />
                </div>
              </div>
              {p.tax.percent === null && (
                <>
                  <p className="font-body text-label-sm text-on-surface-variant">{t.taxOr}</p>
                  {amountFields("tax", p.tax, (a) => update((d) => ((d.tax = { ...d.tax, ...a }), d)), t.amount)}
                </>
              )}
            </>,
          )}

        {p.shipping.on &&
          extraBlock(
            "shipping",
            t.shipping,
            <>
              <div className="flex flex-wrap gap-2">
                {SHIPPING_PRESETS.map((k) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={p.shipping.method === shippingPresets[k]}
                    onClick={() => update((d) => ((d.shipping.method = shippingPresets[k]), d))}
                    className={`rounded-full border px-3 py-1 font-body text-label-sm ${p.shipping.method === shippingPresets[k] ? "border-carbony bg-carbony text-on-carbony" : "border-outline hover:border-primary"}`}
                  >
                    {shippingPresets[k]}
                  </button>
                ))}
              </div>
              <div>
                <label htmlFor={`${uid}-ship-m`} className={labelClass}>{t.shippingMethod}</label>
                <input id={`${uid}-ship-m`} maxLength={160} value={p.shipping.method} onChange={(e) => update((d) => ((d.shipping.method = e.target.value), d))} className={inputClass} />
              </div>
              {amountFields("ship", p.shipping, (a) => update((d) => ((d.shipping = { ...d.shipping, ...a }), d)), t.amount)}
              <div>
                <label htmlFor={`${uid}-ship-n`} className={labelClass}>{t.shippingNote}</label>
                <input id={`${uid}-ship-n`} maxLength={300} value={p.shipping.note} onChange={(e) => update((d) => ((d.shipping.note = e.target.value), d))} className={inputClass} />
              </div>
            </>,
          )}

        {p.discount.on &&
          extraBlock(
            "discount",
            t.discount,
            <>
              <div>
                <label htmlFor={`${uid}-disc-l`} className={labelClass}>{t.discountLabel}</label>
                <input id={`${uid}-disc-l`} maxLength={80} value={p.discount.label} onChange={(e) => update((d) => ((d.discount.label = e.target.value), d))} className={inputClass} />
              </div>
              {amountFields("disc", p.discount, (a) => update((d) => ((d.discount = { ...d.discount, ...a }), d)), t.amount)}
            </>,
          )}

        {p.validity.on && extraBlock("validity", t.validity, textExtra("validity", t.validityPh))}
        {p.leadTime.on && extraBlock("leadTime", t.leadTime, textExtra("leadTime", t.leadTimePh))}
        {p.payment.on && extraBlock("payment", t.payment, textExtra("payment", t.paymentPh))}
        {p.notes.on && extraBlock("notes", t.notes, textExtra("notes"))}
      </div>

      {/* Resumen */}
      <div className={`grid gap-gutter-sm ${totals.length === 2 ? "sm:grid-cols-2" : ""}`}>
        {totals.map((tt) => (
          <dl key={tt.currency} className="rounded bg-surface-container-low p-gutter-sm font-body text-body-md">
            <div className="flex justify-between gap-2"><dt>{t.subtotal}</dt><dd className="font-mono tabular-nums">{fmt(tt.subtotal, tt.currency)}</dd></div>
            {p.discount.on && <div className="flex justify-between gap-2"><dt>{t.discount}</dt><dd className="font-mono tabular-nums">{tt.discount === null ? t.pending : `-${fmt(tt.discount, tt.currency)}`}</dd></div>}
            {p.tax.on && <div className="flex justify-between gap-2"><dt>{t.tax}{p.tax.percent !== null ? ` (${p.tax.percent}%)` : ""}</dt><dd className="font-mono tabular-nums">{fmt(tt.tax, tt.currency)}</dd></div>}
            {p.shipping.on && <div className="flex justify-between gap-2"><dt>{t.shipping}</dt><dd className="font-mono tabular-nums">{fmt(tt.shipping, tt.currency)}</dd></div>}
            <div className="mt-1 flex justify-between gap-2 border-t border-outline-variant pt-1 font-medium"><dt>{t.total}</dt><dd className="font-mono tabular-nums">{fmt(tt.total, tt.currency)}</dd></div>
          </dl>
        ))}
      </div>
      {!p.tax.on && !p.shipping.on && <p className="font-body text-label-sm text-on-surface-variant">{t.apartNote}</p>}

      <div className="flex flex-wrap items-center justify-end gap-gutter-md">
        {dirty && !pending && <span className="font-body text-label-sm text-on-surface-variant">{t.unsaved}</span>}
        {state && !dirty && (
          <span role={state.ok ? "status" : "alert"} className={`font-body text-body-md ${state.ok ? "text-success" : "text-error"}`}>
            {state.ok ? state.message : state.error}
          </span>
        )}
        <button type="submit" disabled={pending} className={primaryButton}>{pending ? t.saving : t.save}</button>
      </div>
    </form>
  );
}

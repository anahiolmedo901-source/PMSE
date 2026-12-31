"use client";

import Link from "next/link";
import { useState } from "react";
import type { ProductCardData } from "@/data/catalog";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { quoteStore } from "@/lib/quote-store";
import { joinPhone } from "@/lib/telefono";
import { clientTypes } from "@/lib/validation";
import { Icon } from "./Icon";
import { PhoneInput } from "./PhoneInput";
import { Photo } from "./Photo";
import { LinePrice, QuoteTotal } from "./QuoteTotal";
import { Turnstile, resetTurnstile, turnstileToken } from "./Turnstile";
import { useQuoteItems } from "./useQuote";
import { localePath } from "@/i18n/rutas";

interface Props {
  lang: Locale;
  products: ProductCardData[];
  t: Pick<Dictionary, "quote" | "product" | "cart">;
}

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "error"; fields: string[]; reason: "fields" | "captcha" | "unavailable" }
  | { kind: "sent"; folio: string };

const inputClass =
  "w-full rounded border border-outline bg-surface px-3 py-2 font-body text-body-md aria-[invalid=true]:border-error";
const labelClass = "mb-1 block font-body text-label-sm uppercase text-on-surface-variant";

export function QuoteView({ lang, products, t }: Props) {
  const items = useQuoteItems();
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [clientType, setClientType] = useState("");
  // Un particular no tiene empresa: el campo queda opcional.
  const companyOptional = clientType === "homeowner";
  const known = items.flatMap((item) => {
    const product = products.find((p) => p.slug === item.slug);
    return product ? [{ ...item, product }] : [];
  });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/cotizacion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          company: form.get("company"),
          clientType: form.get("clientType"),
          phone: joinPhone(String(form.get("phoneCountry") ?? ""), String(form.get("phone") ?? "")),
          email: form.get("email"),
          notes: form.get("notes"),
          items: known.map(({ slug, qty }) => ({ slug, qty })),
          locale: lang,
          turnstileToken: turnstileToken(form),
        }),
      });
      const data = (await res.json()) as { folio?: string; fields?: string[] };
      if (!res.ok || !data.folio) {
        // El token de Turnstile ya se usó: se pide uno nuevo para el siguiente intento.
        resetTurnstile(formEl);
        const reason = res.status === 403 ? "captcha" : res.status === 503 ? "unavailable" : "fields";
        setStatus({ kind: "error", fields: data.fields ?? [], reason });
        return;
      }
      quoteStore.clear();
      setClientType("");
      setStatus({ kind: "sent", folio: data.folio });
    } catch {
      resetTurnstile(formEl);
      setStatus({ kind: "error", fields: [], reason: "fields" });
    }
  }

  if (status.kind === "sent") {
    return (
      <div
        role="status"
        className="flex flex-col gap-gutter-md rounded border border-success bg-success-container p-gutter-lg text-on-success-container md:flex-row md:items-center md:justify-between"
      >
        <div>
          <span className="font-mono text-mono-md uppercase">
            {t.quote.folio}: {status.folio}
          </span>
          <h2 className="mt-1 font-display text-headline-md uppercase">{t.quote.successTitle}</h2>
          <p className="mt-1 font-body text-body-md">{t.quote.successDesc}</p>
        </div>
        <button
          type="button"
          onClick={() => setStatus({ kind: "idle" })}
          className="rounded border border-outline bg-surface px-4 py-2 font-body text-label-sm uppercase text-on-surface"
        >
          {t.quote.newRequest}
        </button>
      </div>
    );
  }

  const invalid = (field: string) => status.kind === "error" && status.fields.includes(field);

  return (
    <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-12 lg:gap-gutter-xl">
      <section className="flex flex-col gap-gutter-md rounded border border-outline-variant bg-surface p-gutter-md lg:col-span-5">
        <div className="flex items-center justify-between border-b border-outline-variant pb-2">
          <h2 className="font-display text-title-lg uppercase">{t.quote.listTitle}</h2>
          <Link href={localePath(lang, `/catalogo`)} className="font-body text-label-sm uppercase text-primary hover:underline">
            {t.quote.addMore}
          </Link>
        </div>
        {known.length === 0 ? (
          <p className="py-4 font-body text-body-md text-on-surface-variant">{t.quote.empty}</p>
        ) : (
          <ul className="flex flex-col gap-gutter-sm">
            {known.map(({ slug, qty, product }) => (
              <li
                key={slug}
                className="flex flex-col gap-2 rounded border border-outline-variant bg-surface-container-low p-2.5"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <Photo
                    src={product.images[0]}
                    alt=""
                    pendingLabel=""
                    sizes="56px"
                    className="h-12 w-14 shrink-0 rounded"
                  />
                  <div className="min-w-0">
                    <Link
                      href={localePath(lang, `/catalogo/${slug}`)}
                      className="block font-display text-title-md uppercase text-on-surface hover:text-primary"
                    >
                      {product[lang].name}
                    </Link>
                    <span className="font-mono text-label-sm text-on-surface-variant">
                      {[product.sku, product.kpis.pressure[lang]].filter(Boolean).join(" · ")}
                    </span>
                    <div>
                      <LinePrice price={product.price} qty={qty} t={t} />
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-1 pl-17">
                  <div className="flex items-center rounded border border-outline-variant bg-surface" role="group" aria-label={`${t.quote.quantity}: ${product[lang].name}`}>
                    <button type="button" onClick={() => quoteStore.setQty(slug, qty - 1)} aria-label={t.quote.decrease} className="p-1.5 hover:text-primary">
                      <Icon name="minus" className="size-4" />
                    </button>
                    <span className="w-6 text-center font-mono text-mono-md tabular-nums" aria-live="polite">
                      {qty}
                    </span>
                    <button type="button" onClick={() => quoteStore.setQty(slug, qty + 1)} aria-label={t.quote.increase} className="p-1.5 hover:text-primary">
                      <Icon name="plus" className="size-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => quoteStore.remove(slug)}
                    aria-label={`${t.quote.remove}: ${product[lang].name}`}
                    className="p-1 text-on-surface-variant hover:text-error"
                  >
                    <Icon name="close" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <QuoteTotal items={known.map((k) => ({ price: k.product.price, qty: k.qty }))} t={t} />
      </section>

      <form
        onSubmit={onSubmit}
        className="grid gap-gutter-md rounded border border-outline-variant bg-surface p-gutter-md sm:grid-cols-2 md:p-gutter-lg lg:col-span-7"
      >
        <div>
          <label htmlFor="q-name" className={labelClass}>{t.quote.name} *</label>
          <input id="q-name" name="name" required minLength={2} maxLength={120} autoComplete="name" aria-invalid={invalid("name")} className={inputClass} />
        </div>
        <div>
          <label htmlFor="q-type" className={labelClass}>{t.quote.clientType} *</label>
          <select id="q-type" name="clientType" required value={clientType} onChange={(e) => setClientType(e.target.value)} aria-invalid={invalid("clientType")} className={inputClass}>
            <option value="" disabled>—</option>
            {clientTypes.map((c) => (
              <option key={c} value={c}>{t.quote.clientTypes[c]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="q-company" className={labelClass}>
            {t.quote.company} {companyOptional ? `(${t.quote.optional})` : "*"}
          </label>
          <input id="q-company" name="company" required={!companyOptional} minLength={2} maxLength={160} autoComplete="organization" aria-invalid={invalid("company")} className={inputClass} />
        </div>
        <div>
          <label htmlFor="q-phone" className={labelClass}>{t.quote.phone} *</label>
          <PhoneInput id="q-phone" lang={lang} countryLabel={t.quote.phoneCountry} inputClass={inputClass} required invalid={invalid("phone")} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="q-email" className={labelClass}>{t.quote.email} *</label>
          <input id="q-email" name="email" type="email" required maxLength={200} autoComplete="email" aria-invalid={invalid("email")} className={inputClass} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="q-notes" className={labelClass}>{t.quote.notes}</label>
          <textarea id="q-notes" name="notes" rows={3} maxLength={2000} className={inputClass} />
        </div>
        <div className="sm:col-span-2 empty:hidden">
          <Turnstile lang={lang} />
        </div>
        {status.kind === "error" && (
          <p role="alert" className="rounded border border-error bg-error-container p-3 font-body text-body-md text-on-error-container sm:col-span-2">
            {status.reason === "captcha" ? t.quote.captcha : status.reason === "unavailable" ? t.quote.unavailable : t.quote.error}
          </p>
        )}
        <p className="font-body text-body-md text-on-surface-variant sm:col-span-2">
          {t.quote.privacyNote}{" "}
          <Link href={localePath(lang, `/privacidad`)} className="text-primary underline hover:no-underline">
            {t.quote.privacyLink}
          </Link>
          .
        </p>
        <div className="flex justify-end sm:col-span-2">
          <button
            type="submit"
            disabled={status.kind === "sending"}
            className="w-full rounded bg-secondary px-6 py-3 font-body text-label-lg uppercase tracking-wider text-on-secondary transition-colors duration-150 hover:bg-secondary-hover disabled:opacity-60 sm:w-auto"
          >
            {status.kind === "sending" ? t.quote.sending : t.quote.submit}
          </button>
        </div>
      </form>
    </div>
  );
}

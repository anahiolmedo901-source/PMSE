"use client";

import Link from "next/link";
import { useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { Turnstile, resetTurnstile, turnstileToken } from "./Turnstile";
import { localePath } from "@/i18n/rutas";

type Status = "idle" | "sending" | "sent" | "error" | "captcha" | "unavailable";

const inputClass = "w-full rounded border border-outline bg-surface px-3 py-2 font-body text-body-md";
const labelClass = "mb-1 block font-body text-label-sm uppercase text-on-surface-variant";

export function ContactForm({ t, lang }: { t: Dictionary["contact"]; lang: Locale }) {
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    setStatus("sending");
    try {
      const res = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          message: form.get("message"),
          locale: lang,
          turnstileToken: turnstileToken(form),
        }),
      });
      resetTurnstile(formEl);
      if (res.status === 403) return setStatus("captcha");
      if (res.status === 503) return setStatus("unavailable");
      if (!res.ok) throw new Error(String(res.status));
      formEl.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-gutter-md sm:grid-cols-2">
      <div>
        <label htmlFor="c-name" className={labelClass}>{t.name} *</label>
        <input id="c-name" name="name" required minLength={2} maxLength={120} autoComplete="name" className={inputClass} />
      </div>
      <div>
        <label htmlFor="c-email" className={labelClass}>{t.email} *</label>
        <input id="c-email" name="email" type="email" required maxLength={200} autoComplete="email" className={inputClass} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="c-msg" className={labelClass}>{t.message} *</label>
        <textarea id="c-msg" name="message" rows={4} required minLength={5} maxLength={2000} className={inputClass} />
      </div>
      <div className="sm:col-span-2 empty:hidden">
        <Turnstile lang={lang} />
      </div>
      <div role="status" className="sm:col-span-2 empty:hidden">
        {status === "sent" && (
          <p className="rounded border border-success bg-success-container p-3 font-body text-body-md text-on-success-container">{t.sent}</p>
        )}
        {(status === "error" || status === "captcha" || status === "unavailable") && (
          <p className="rounded border border-error bg-error-container p-3 font-body text-body-md text-on-error-container">
            {status === "captcha" ? t.captcha : status === "unavailable" ? t.unavailable : t.error}
          </p>
        )}
      </div>
      <p className="font-body text-body-md text-on-surface-variant sm:col-span-2">
        {t.privacyNote}{" "}
        <Link href={localePath(lang, `/privacidad`)} className="text-primary underline hover:no-underline">
          {t.privacyLink}
        </Link>
        .
      </p>
      <div className="flex justify-end sm:col-span-2">
        <button
          type="submit"
          disabled={status === "sending"}
          className="w-full rounded bg-primary px-6 py-3 font-body text-label-sm uppercase tracking-wider text-on-primary transition-colors duration-150 hover:bg-primary-hover disabled:opacity-60 sm:w-auto"
        >
          {t.send}
        </button>
      </div>
    </form>
  );
}

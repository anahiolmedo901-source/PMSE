"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import { updateQuote } from "@/app/admin/acciones/cotizaciones";
import { QUOTE_STATUSES, inputClass, labelClass, primaryButton, type QuoteStatus } from "./ui";
import { showToast } from "./Toaster";
import type { ActionResult } from "@/lib/admin/auth";

interface QuoteStatusFormProps {
  id: string;
  status: QuoteStatus;
  notes: string;
  t: {
    status: string;
    internal: string;
    internalHelp: string;
    save: string;
    saving: string;
    labels: Record<QuoteStatus, string>;
  };
}

/** Estado de la cotización y notas internas del equipo. */
export function QuoteStatusForm({ id, status, notes, t }: QuoteStatusFormProps) {
  // El aviso sale al terminar de guardar: al cambiar el estado este formulario se vuelve a crear
  // (key={status} en la página) y un aviso que dependiera de su estado se perdería.
  const [, action, pending] = useActionState(async (prev: ActionResult | null, form: FormData) => {
    const result = await updateQuote(prev, form);
    if (result.ok) showToast("ok", result.message ?? t.save);
    else showToast("error", result.error);
    return result;
  }, null);
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-gutter-sm">
      <input type="hidden" name="id" value={id} />
      <div>
        <label htmlFor="q-status" className={labelClass}>{t.status}</label>
        <select id="q-status" name="status" defaultValue={status} className={inputClass}>
          {QUOTE_STATUSES.map((s) => (
            <option key={s} value={s}>{t.labels[s]}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="q-notes" className={labelClass}>{t.internal}</label>
        <textarea id="q-notes" name="internal_notes" defaultValue={notes} rows={5} maxLength={4000} aria-describedby="q-notes-help" className={inputClass} />
        <p id="q-notes-help" className="mt-1 font-body text-label-sm text-on-surface-variant">{t.internalHelp}</p>
      </div>
      <div className="flex items-center justify-end gap-gutter-md">
        <button type="submit" disabled={pending} className={primaryButton}>{pending ? t.saving : t.save}</button>
      </div>
    </form>
  );
}

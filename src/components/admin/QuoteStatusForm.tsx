"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import { updateQuote } from "@/app/admin/acciones/cotizaciones";
import { QUOTE_STATUSES, inputClass, labelClass, primaryButton, type QuoteStatus } from "./ui";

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
  const [state, action, pending] = useActionState(updateQuote, null);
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
        {state && (
          <span role={state.ok ? "status" : "alert"} className={`font-body text-body-md ${state.ok ? "text-success" : "text-error"}`}>
            {state.ok ? state.message : state.error}
          </span>
        )}
        <button type="submit" disabled={pending} className={primaryButton}>{pending ? t.saving : t.save}</button>
      </div>
    </form>
  );
}

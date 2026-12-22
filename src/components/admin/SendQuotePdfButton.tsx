"use client";

import { useActionState } from "react";
import { sendQuotePdf } from "@/app/admin/acciones/cotizaciones";
import { primaryButton } from "./ui";

interface SendQuotePdfButtonProps {
  quoteId: string;
  email: string;
  enabled: boolean;
  t: { send: string; sendConfirm: string; sending: string; emailOff: string };
}

/** Envía la cotización en PDF al cliente. Sin correo configurado, queda desactivado con su explicación. */
export function SendQuotePdfButton({ quoteId, email, enabled, t }: SendQuotePdfButtonProps) {
  const [state, action, pending] = useActionState(() => sendQuotePdf(quoteId), null);
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(t.sendConfirm.replace("{email}", email))) e.preventDefault();
      }}
      className="flex flex-col gap-2"
    >
      <button type="submit" disabled={!enabled || pending} aria-describedby={enabled ? undefined : `${quoteId}-off`} className={primaryButton}>
        {pending ? t.sending : t.send}
      </button>
      {!enabled && <p id={`${quoteId}-off`} className="font-body text-label-sm text-on-surface-variant">{t.emailOff}</p>}
      {state && (
        <p role={state.ok ? "status" : "alert"} className={`font-body text-body-md ${state.ok ? "text-success" : "text-error"}`}>
          {state.ok ? state.message : state.error}
        </p>
      )}
    </form>
  );
}

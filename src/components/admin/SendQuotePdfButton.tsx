"use client";

import { startTransition, useActionState } from "react";
import { sendQuotePdf } from "@/app/admin/acciones/cotizaciones";
import { useConfirm } from "./ConfirmDialog";
import { ResultNotice } from "./Toaster";
import { primaryButton } from "./ui";

interface SendQuotePdfButtonProps {
  quoteId: string;
  email: string;
  enabled: boolean;
  t: { send: string; sendTitle: string; sendConfirm: string; sendBtn: string; cancel: string; sending: string; emailOff: string };
}

/** Envía la cotización en PDF al cliente. Sin correo configurado, queda desactivado con su explicación. */
export function SendQuotePdfButton({ quoteId, email, enabled, t }: SendQuotePdfButtonProps) {
  const [state, action, pending] = useActionState(() => sendQuotePdf(quoteId), null);
  const [confirm, dialog] = useConfirm();
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const ok = await confirm({ title: t.sendTitle, message: t.sendConfirm.replace("{email}", email), confirmLabel: t.sendBtn, cancelLabel: t.cancel, tone: "primary" });
        if (ok) startTransition(() => action());
      }}
      className="flex flex-col gap-2"
    >
      <button type="submit" disabled={!enabled || pending} aria-describedby={enabled ? undefined : `${quoteId}-off`} className={primaryButton}>
        {pending ? t.sending : t.send}
      </button>
      {!enabled && <p id={`${quoteId}-off`} className="font-body text-label-sm text-on-surface-variant">{t.emailOff}</p>}
      <ResultNotice state={state} />
      {dialog}
    </form>
  );
}

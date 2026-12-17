"use client";

import { startTransition, useActionState, useState, useTransition, type FormEvent } from "react";
import { saveNotifyEmails, sendTestEmail } from "@/app/admin/acciones/ajustes";
import type { ActionResult } from "@/lib/admin/auth";
import { ghostButton, inputClass, primaryButton } from "./ui";

interface Props {
  emails: string[];
  t: { notifyTitle: string; notifyHelp: string; save: string; saving: string; testBtn: string; testSending: string };
}

function Message({ result }: { result: ActionResult | null }) {
  if (!result) return null;
  return (
    <p role={result.ok ? "status" : "alert"} className={`font-body text-body-md ${result.ok ? "text-success" : "text-error"}`}>
      {result.ok ? result.message : result.error}
    </p>
  );
}

/** Correos de aviso y botón de correo de prueba. */
export function AjustesForm({ emails, t }: Props) {
  const [state, action, pending] = useActionState(saveNotifyEmails, null);
  const [test, setTest] = useState<ActionResult | null>(null);
  const [testing, startTest] = useTransition();

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-gutter-sm">
      <div>
        <label htmlFor="notify" className="sr-only">{t.notifyTitle}</label>
        <textarea
          id="notify"
          name="notify_emails"
          rows={4}
          defaultValue={emails.join("\n")}
          aria-describedby="notify-help"
          className={`${inputClass} font-mono text-mono-md`}
        />
        <p id="notify-help" className="mt-1 font-body text-label-sm text-on-surface-variant">{t.notifyHelp}</p>
      </div>
      <Message result={state} />
      <div className="flex flex-wrap items-center gap-gutter-sm">
        <button type="submit" disabled={pending} className={primaryButton}>{pending ? t.saving : t.save}</button>
        <button
          type="button"
          disabled={testing}
          onClick={() => startTest(async () => setTest(await sendTestEmail()))}
          className={ghostButton}
        >
          {testing ? t.testSending : t.testBtn}
        </button>
      </div>
      <Message result={test} />
    </form>
  );
}

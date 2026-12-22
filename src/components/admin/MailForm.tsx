"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent } from "react";
import { sendCustomMessage } from "@/app/admin/acciones/correo";
import { useConfirm } from "./ConfirmDialog";
import { ResultNotice } from "./Notice";
import { inputClass, labelClass, primaryButton } from "./ui";

export interface MailFormProps {
  from: string;
  enabled: boolean;
  initial: { to: string; subject: string; message: string; lang: "es" | "en" };
  t: {
    to: string;
    toHelp: string;
    cc: string;
    subject: string;
    message: string;
    messageHelp: string;
    lang: string;
    copyMe: string;
    send: string;
    sending: string;
    confirmTitle: string;
    confirmText: string;
    confirmBtn: string;
    cancel: string;
    emailOff: string;
  };
}

/** Formulario de Panel → Correo: pide confirmación antes de enviar y limpia el mensaje al terminar. */
export function MailForm({ from, enabled, initial, t }: MailFormProps) {
  const [state, action, pending] = useActionState(sendCustomMessage, null);
  const [confirm, dialog] = useConfirm();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) formRef.current?.reset();
  }, [state]);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const to = String(data.get("to") ?? "").trim();
    const ok = await confirm({
      title: t.confirmTitle,
      message: t.confirmText.replace("{to}", to).replace("{from}", from),
      confirmLabel: t.confirmBtn,
      cancelLabel: t.cancel,
      tone: "primary",
    });
    if (ok) startTransition(() => action(data));
  };

  return (
    <form ref={formRef} onSubmit={onSubmit} className="flex flex-col gap-gutter-sm">
      <div className="grid grid-cols-1 gap-gutter-sm md:grid-cols-2">
        <div>
          <label htmlFor="mail-to" className={labelClass}>{t.to}</label>
          <input id="mail-to" name="to" type="text" inputMode="email" required defaultValue={initial.to} autoComplete="off" aria-describedby="mail-to-help" className={inputClass} />
          <p id="mail-to-help" className="mt-1 font-body text-label-sm text-on-surface-variant">{t.toHelp}</p>
        </div>
        <div>
          <label htmlFor="mail-cc" className={labelClass}>{t.cc}</label>
          <input id="mail-cc" name="cc" type="text" inputMode="email" autoComplete="off" className={inputClass} />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-gutter-sm md:grid-cols-[minmax(0,1fr)_12rem]">
        <div>
          <label htmlFor="mail-subject" className={labelClass}>{t.subject}</label>
          <input id="mail-subject" name="subject" type="text" required maxLength={200} defaultValue={initial.subject} className={inputClass} />
        </div>
        <div>
          <label htmlFor="mail-lang" className={labelClass}>{t.lang}</label>
          <select id="mail-lang" name="lang" defaultValue={initial.lang} className={inputClass}>
            <option value="es">Español</option>
            <option value="en">English</option>
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="mail-message" className={labelClass}>{t.message}</label>
        <textarea id="mail-message" name="message" required maxLength={10000} rows={10} defaultValue={initial.message} aria-describedby="mail-message-help" className={inputClass} />
        <p id="mail-message-help" className="mt-1 font-body text-label-sm text-on-surface-variant">{t.messageHelp}</p>
      </div>
      <label className="flex items-center gap-2 font-body text-body-md">
        <input type="checkbox" name="copyMe" defaultChecked className="size-4 accent-primary" />
        {t.copyMe}
      </label>
      <div className="flex flex-wrap items-center gap-gutter-sm">
        <button type="submit" disabled={!enabled || pending} className={primaryButton}>{pending ? t.sending : t.send}</button>
        {!enabled && <p className="font-body text-label-sm text-on-surface-variant">{t.emailOff}</p>}
      </div>
      <ResultNotice state={state} />
      {dialog}
    </form>
  );
}

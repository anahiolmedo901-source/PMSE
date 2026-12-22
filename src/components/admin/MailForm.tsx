"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent, type RefObject } from "react";
import { sendCustomMessage } from "@/app/admin/acciones/correo";
import { useConfirm } from "./ConfirmDialog";
import { ResultNotice } from "./Toaster";
import { inputClass, labelClass, primaryButton } from "./ui";

export interface MailFormProps {
  from: string;
  enabled: boolean;
  initial: { to: string; subject: string; message: string; lang: "es" | "en" };
  /** Correos que se agregan con un clic (por ejemplo, el de Beto). */
  quick: { label: string; email: string }[];
  t: {
    to: string;
    toHelp: string;
    cc: string;
    ccHelp: string;
    add: string;
    other: string;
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
export function MailForm({ from, enabled, initial, quick, t }: MailFormProps) {
  const [state, action, pending] = useActionState(sendCustomMessage, null);
  const [confirm, dialog] = useConfirm();
  const formRef = useRef<HTMLFormElement>(null);
  const toRef = useRef<HTMLInputElement>(null);
  const ccRef = useRef<HTMLInputElement>(null);

  /** Agrega un correo al campo (sin repetirlo) o, con «Otro correo», deja el cursor listo para escribir. */
  const addTo = (ref: RefObject<HTMLInputElement | null>, email?: string) => {
    const input = ref.current;
    if (!input) return;
    if (email) {
      const list = input.value.split(/[,;\s]+/).map((e) => e.trim()).filter(Boolean);
      if (!list.some((e) => e.toLowerCase() === email.toLowerCase())) list.push(email);
      input.value = list.join(", ");
    }
    input.focus();
    if (!email && input.value && !input.value.trimEnd().endsWith(",")) input.value = `${input.value.trimEnd()}, `;
    input.setSelectionRange(input.value.length, input.value.length);
  };

  const chips = (ref: RefObject<HTMLInputElement | null>, id: string) => (
    <div className="mt-1.5 flex flex-wrap gap-1.5" aria-label={t.add}>
      {quick.map((q) => (
        <button
          key={q.email}
          type="button"
          onClick={() => addTo(ref, q.email)}
          aria-describedby={id}
          title={q.label}
          className="rounded-full border border-outline bg-surface px-3 py-1 font-body text-label-sm normal-case hover:border-primary hover:text-primary"
        >
          + {q.email}
        </button>
      ))}
      <button
        type="button"
        onClick={() => addTo(ref)}
        className="rounded-full border border-dashed border-outline bg-surface px-3 py-1 font-body text-label-sm normal-case hover:border-primary hover:text-primary"
      >
        + {t.other}
      </button>
    </div>
  );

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
          <input ref={toRef} id="mail-to" name="to" type="text" inputMode="email" required defaultValue={initial.to} autoComplete="off" aria-describedby="mail-to-help" className={inputClass} />
          <p id="mail-to-help" className="mt-1 font-body text-label-sm text-on-surface-variant">{t.toHelp}</p>
          {chips(toRef, "mail-to-help")}
        </div>
        <div>
          <label htmlFor="mail-cc" className={labelClass}>{t.cc}</label>
          <input ref={ccRef} id="mail-cc" name="cc" type="text" inputMode="email" autoComplete="off" aria-describedby="mail-cc-help" className={inputClass} />
          <p id="mail-cc-help" className="mt-1 font-body text-label-sm text-on-surface-variant">{t.ccHelp}</p>
          {chips(ccRef, "mail-cc-help")}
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

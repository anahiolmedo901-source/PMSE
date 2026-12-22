"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { inviteUser, setUserRole, type InviteResult } from "@/app/admin/acciones/usuarios";
import type { ActionResult } from "@/lib/admin/auth";
import { useConfirm } from "./ConfirmDialog";
import { Notice } from "./Notice";
import { ghostButton, inputClass, labelClass, primaryButton } from "./ui";

type RoleOption = { value: string; label: string };

function Message({ result }: { result: ActionResult | InviteResult | null }) {
  if (!result) return null;
  return (
    <Notice tone={result.ok ? "ok" : "error"}>{result.ok ? result.message : result.error}</Notice>
  );
}

/** Dar acceso: correo + perfil. Muestra el enlace para copiarlo. */
export function InviteForm({
  roles,
  t,
}: {
  roles: RoleOption[];
  t: { email: string; role: string; invite: string; inviting: string; copy: string; copied: string; linkLabel: string };
}) {
  const [result, setResult] = useState<InviteResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setCopied(false);
    start(async () => {
      const r = await inviteUser(data);
      setResult(r);
      if (r.ok) form.reset();
    });
  };

  return (
    <div className="flex flex-col gap-gutter-sm">
      <form onSubmit={onSubmit} className="flex flex-col gap-gutter-sm md:flex-row md:items-end">
        <div className="flex-1">
          <label htmlFor="invite-email" className={labelClass}>{t.email}</label>
          <input id="invite-email" name="email" type="email" required autoComplete="off" maxLength={200} className={inputClass} />
        </div>
        <div>
          <label htmlFor="invite-role" className={labelClass}>{t.role}</label>
          <select id="invite-role" name="role" defaultValue="manager" className={inputClass}>
            {roles.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </div>
        <button type="submit" disabled={pending} className={primaryButton}>{pending ? t.inviting : t.invite}</button>
      </form>
      <Message result={result} />
      {result?.ok && (
        <div className="flex flex-col gap-2 md:flex-row md:items-end">
          <div className="flex-1">
            <label htmlFor="invite-link" className={labelClass}>{t.linkLabel}</label>
            <input id="invite-link" readOnly value={result.link} onFocus={(e) => e.currentTarget.select()} className={`${inputClass} font-mono text-mono-md`} />
          </div>
          <button
            type="button"
            className={ghostButton}
            onClick={async () => {
              await navigator.clipboard.writeText(result.link);
              setCopied(true);
            }}
          >
            {copied ? t.copied : t.copy}
          </button>
        </div>
      )}
    </div>
  );
}

/** Cambiar el perfil de alguien o quitarle el acceso. */
export function UserRoleForm({
  id,
  email,
  role,
  roles,
  t,
}: {
  id: string;
  email: string;
  role: string | null;
  roles: RoleOption[];
  t: { role: string; noAccess: string; change: string; remove: string; removeConfirm: string; cancel: string; confirm: string };
}) {
  const selectId = useId();
  const [confirm, dialog] = useConfirm();
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();

  const submit = (value: string) => {
    const data = new FormData();
    data.set("id", id);
    data.set("role", value);
    start(async () => setResult(await setUserRole(data)));
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    submit(String(new FormData(e.currentTarget).get("role") ?? ""));
  };

  return (
    <div className="flex flex-col gap-1">
      <form onSubmit={onSubmit} className="flex flex-wrap items-center gap-2">
        <label htmlFor={selectId} className="sr-only">{`${t.role}: ${email}`}</label>
        <select id={selectId} name="role" defaultValue={role ?? ""} className={`${inputClass.replace("w-full", "")} w-40 py-1.5`}>
          {!role && <option value="">{t.noAccess}</option>}
          {roles.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
        <button type="submit" disabled={pending} className={`${ghostButton} py-1.5`}>{t.change}</button>
        {role && (
          <button
            type="button"
            disabled={pending}
            onClick={async () => {
              if (await confirm({ title: `${t.remove}?`, message: t.removeConfirm, confirmLabel: t.remove, cancelLabel: t.cancel })) submit("");
            }}
            className="font-body text-label-sm uppercase text-error underline-offset-2 hover:underline"
          >
            {t.remove}
          </button>
        )}
      </form>
      <Message result={result} />
      {dialog}
    </div>
  );
}

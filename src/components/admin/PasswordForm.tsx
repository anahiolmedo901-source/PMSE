"use client";

import { useActionState } from "react";
import { updatePassword } from "@/app/admin/acciones/sesion";
import { inputClass, labelClass, primaryButton } from "./ui";

interface PasswordFormProps {
  email: string;
  /** Pedir la contraseña actual (ya tiene una y no entró con un enlace reciente). */
  needsCurrent: boolean;
  t: { current: string; newPass: string; confirm: string; help: string; save: string; saving: string };
}

export function PasswordForm({ email, needsCurrent, t }: PasswordFormProps) {
  const [state, action, pending] = useActionState(updatePassword, null);

  return (
    <form action={action} className="flex max-w-md flex-col gap-gutter-sm">
      {/* Para que el gestor de contraseñas sepa a qué cuenta pertenece. */}
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
      {needsCurrent && (
        <div>
          <label htmlFor="pw-current" className={labelClass}>{t.current}</label>
          <input id="pw-current" name="current" type="password" required autoComplete="current-password" className={inputClass} />
        </div>
      )}
      <div>
        <label htmlFor="pw-new" className={labelClass}>{t.newPass}</label>
        <input id="pw-new" name="password" type="password" required minLength={10} autoComplete="new-password" aria-describedby="pw-help" className={inputClass} />
        <p id="pw-help" className="mt-1 font-body text-label-sm text-on-surface-variant">{t.help}</p>
      </div>
      <div>
        <label htmlFor="pw-confirm" className={labelClass}>{t.confirm}</label>
        <input id="pw-confirm" name="confirm" type="password" required minLength={10} autoComplete="new-password" className={inputClass} />
      </div>
      {state && (
        <p role={state.ok ? "status" : "alert"} className={`font-body text-body-md ${state.ok ? "text-success" : "text-error"}`}>
          {state.ok ? state.message : state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${primaryButton} self-start`}>{pending ? t.saving : t.save}</button>
    </form>
  );
}

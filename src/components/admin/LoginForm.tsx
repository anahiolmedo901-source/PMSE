"use client";

import { startTransition, useActionState, useRef, useState, useTransition, type FormEvent } from "react";
import { requestPasswordReset, signIn } from "@/app/admin/acciones/sesion";

interface LoginFormProps {
  t: {
    email: string;
    pass: string;
    btn: string;
    sending: string;
    forgot: string;
  };
  initialError?: string;
}

export function LoginForm({ t, initialError }: LoginFormProps) {
  const [state, action, pending] = useActionState(signIn, null);
  const [resetMsg, setResetMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [resetting, startReset] = useTransition();
  const emailRef = useRef<HTMLInputElement>(null);

  const error = state && !state.ok ? state.error : initialError;
  const forgot = () =>
    startReset(async () => {
      const res = await requestPasswordReset(emailRef.current?.value ?? "");
      setResetMsg(res.ok ? { ok: true, text: res.message ?? "" } : { ok: false, text: res.error });
    });

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  };

  const input =
    "w-full rounded border border-outline bg-surface px-3 py-2 font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary";

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-gutter-sm" noValidate>
      <div>
        <label htmlFor="login-email" className="mb-1 block font-body text-label-sm uppercase text-on-surface-variant">{t.email}</label>
        <input ref={emailRef} id="login-email" name="email" type="email" required autoComplete="username" className={input} />
      </div>
      <div>
        <label htmlFor="login-pass" className="mb-1 block font-body text-label-sm uppercase text-on-surface-variant">{t.pass}</label>
        <input id="login-pass" name="password" type="password" required autoComplete="current-password" className={input} />
      </div>
      {error && (
        <p role="alert" className="rounded border border-error bg-error-container p-3 font-body text-body-md text-on-error-container">{error}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded bg-secondary py-3 font-body text-label-lg uppercase tracking-wider text-on-secondary transition-colors duration-150 hover:bg-secondary-hover disabled:opacity-60"
      >
        {pending ? t.sending : t.btn}
      </button>
      <button
        type="button"
        onClick={forgot}
        disabled={resetting}
        className="self-start font-body text-label-sm uppercase text-primary hover:underline disabled:opacity-60"
      >
        {t.forgot}
      </button>
      {resetMsg && (
        <p role="status" className={`font-body text-body-md ${resetMsg.ok ? "text-success" : "text-error"}`}>{resetMsg.text}</p>
      )}
    </form>
  );
}

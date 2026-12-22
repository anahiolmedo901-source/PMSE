"use client";

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";

/*
 * Ventana de confirmación del panel (en lugar del cuadro gris del navegador).
 * Usa <dialog> nativo: atrapa el foco, se cierra con Esc y regresa el foco al botón.
 */

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  /** danger = acción que quita o borra algo (botón rojo). */
  tone?: "danger" | "primary";
}

export function useConfirm(): [(o: ConfirmOptions) => Promise<boolean>, ReactNode] {
  const ref = useRef<HTMLDialogElement>(null);
  const resolver = useRef<((v: boolean) => void) | null>(null);
  const [opts, setOpts] = useState<ConfirmOptions | null>(null);
  const titleId = useId();
  const descId = useId();

  const confirm = useCallback(
    (o: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        resolver.current = resolve;
        setOpts(o);
      }),
    [],
  );

  useEffect(() => {
    if (opts && ref.current && !ref.current.open) ref.current.showModal();
  }, [opts]);

  const close = (value: boolean) => {
    ref.current?.close();
    resolver.current?.(value);
    resolver.current = null;
    setOpts(null);
  };

  const danger = opts?.tone !== "primary";
  const dialog = (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={descId}
      onCancel={(e) => {
        e.preventDefault();
        close(false);
      }}
      onClick={(e) => {
        // Clic en el fondo oscuro = cancelar.
        if (e.target === ref.current) close(false);
      }}
      className="aviso-entra m-auto w-[calc(100%-2rem)] max-w-md rounded border border-outline-variant bg-surface p-0 text-on-surface shadow-xl backdrop:bg-carbony/60 backdrop:backdrop-blur-[2px]"
    >
      {opts && (
        <div className="flex flex-col gap-gutter-md p-gutter-md md:p-gutter-lg">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className={`flex size-10 shrink-0 items-center justify-center rounded-full ${danger ? "bg-error-container text-error" : "bg-secondary-container text-on-secondary-container"}`}
            >
              <svg viewBox="0 0 24 24" className="size-5" fill="currentColor">
                <path d={danger ? "M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z" : "M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"} />
              </svg>
            </span>
            <div className="min-w-0">
              <h2 id={titleId} className="font-display text-title-lg uppercase">{opts.title}</h2>
              <p id={descId} className="mt-1 font-body text-body-md text-on-surface-variant">{opts.message}</p>
            </div>
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              autoFocus
              onClick={() => close(false)}
              className="inline-flex items-center justify-center rounded border border-outline bg-surface px-4 py-2.5 font-body text-label-sm uppercase hover:border-primary"
            >
              {opts.cancelLabel}
            </button>
            <button
              type="button"
              onClick={() => close(true)}
              className={`inline-flex items-center justify-center rounded px-5 py-2.5 font-body text-label-sm uppercase ${
                danger ? "bg-error text-on-primary hover:opacity-90" : "bg-secondary text-on-secondary hover:bg-secondary-hover"
              }`}
            >
              {opts.confirmLabel}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );

  return [confirm, dialog];
}

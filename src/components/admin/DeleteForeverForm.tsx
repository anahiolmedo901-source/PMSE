"use client";

import { useActionState, useId, useState } from "react";
import { deleteProductForever } from "@/app/admin/acciones/productos";
import { inputClass } from "./ui";

interface DeleteForeverFormProps {
  id: string;
  sku: string;
  t: { deleteForever: string; deleteForeverHelp: string; deleteForeverBtn: string; cancel: string };
}

/** «Eliminar definitivamente»: se abre, pide escribir el SKU y solo entonces deja borrar. */
export function DeleteForeverForm({ id, sku, t }: DeleteForeverFormProps) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [state, action, pending] = useActionState(deleteProductForever.bind(null, id), null);
  const inputId = useId();
  const matches = typed.trim().toLowerCase() === sku.trim().toLowerCase();

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="font-body text-label-sm uppercase text-error hover:underline">
        {t.deleteForever}
      </button>
    );
  }

  return (
    <form action={action} className="flex w-full flex-col gap-2 rounded border border-error/40 bg-error-container p-3">
      <label htmlFor={inputId} className="font-body text-body-md text-on-surface">{t.deleteForeverHelp.replace("{sku}", sku)}</label>
      <input
        id={inputId}
        name="sku"
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
        autoComplete="off"
        autoFocus
        className={`${inputClass} font-mono`}
      />
      {state && !state.ok && <p role="alert" className="font-body text-body-md text-error">{state.error}</p>}
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={!matches || pending}
          className="inline-flex items-center justify-center rounded bg-error px-4 py-2 font-body text-label-sm uppercase text-on-primary disabled:opacity-50"
        >
          {t.deleteForeverBtn}
        </button>
        <button type="button" onClick={() => (setOpen(false), setTyped(""))} className="font-body text-label-sm uppercase text-on-surface-variant hover:underline">
          {t.cancel}
        </button>
      </div>
    </form>
  );
}

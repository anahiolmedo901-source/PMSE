"use client";

import { useTransition } from "react";
import { deleteQuote } from "@/app/admin/acciones/cotizaciones";
import { showToast } from "./Toaster";
import { useConfirm } from "./ConfirmDialog";

interface DeleteQuoteButtonProps {
  id: string;
  folio: string;
  t: { delete: string; deleteTitle: string; deleteText: string; deleteBtn: string; cancel: string };
}

/** Eliminar la cotización, con confirmación. Si sale bien, la acción lleva a la bandeja. */
export function DeleteQuoteButton({ id, folio, t }: DeleteQuoteButtonProps) {
  const [confirm, dialog] = useConfirm();
  const [pending, start] = useTransition();

  const onClick = async () => {
    const ok = await confirm({ title: t.deleteTitle.replace("{folio}", folio), message: t.deleteText, confirmLabel: t.deleteBtn, cancelLabel: t.cancel, tone: "danger" });
    if (!ok) return;
    start(async () => {
      const res = await deleteQuote(id);
      if (res && !res.ok) showToast("error", res.error);
    });
  };

  return (
    <>
      <button type="button" onClick={onClick} disabled={pending} className="font-body text-label-sm uppercase text-error hover:underline disabled:opacity-50">
        {t.delete}
      </button>
      {dialog}
    </>
  );
}

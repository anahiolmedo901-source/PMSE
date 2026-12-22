"use client";

import type { ReactNode } from "react";
import { useConfirm } from "./ConfirmDialog";

interface ConfirmButtonProps {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  tone?: "danger" | "primary";
  className?: string;
  children: ReactNode;
}

/** Botón de envío que pide confirmación en una ventana del panel antes de enviar su formulario. */
export function ConfirmButton({ title, message, confirmLabel, cancelLabel, tone = "danger", className, children }: ConfirmButtonProps) {
  const [confirm, dialog] = useConfirm();
  return (
    <>
      <button
        type="submit"
        className={className}
        onClick={async (e) => {
          e.preventDefault();
          const form = e.currentTarget.form;
          if (form && (await confirm({ title, message, confirmLabel, cancelLabel, tone }))) form.requestSubmit();
        }}
      >
        {children}
      </button>
      {dialog}
    </>
  );
}

"use client";

import type { ReactNode } from "react";

/** Botón de envío que pide confirmación antes de una acción que no se puede deshacer fácilmente. */
export function ConfirmButton({ message, className, children }: { message: string; className?: string; children: ReactNode }) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}

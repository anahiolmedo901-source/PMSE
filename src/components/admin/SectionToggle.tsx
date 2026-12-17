"use client";

import { useOptimistic, useTransition } from "react";
import { setSectionVisible } from "@/app/admin/acciones/secciones";

interface SectionToggleProps {
  sectionKey: string;
  name: string;
  visible: boolean;
  t: { visible: string; hidden: string };
}

/** Fila de una sección con su botón Visible / Oculto. */
export function SectionToggle({ sectionKey, name, visible, t }: SectionToggleProps) {
  const [shown, setShown] = useOptimistic(visible);
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center justify-between gap-gutter-md p-gutter-md">
      <span id={`sec-${sectionKey}`} className="font-body text-body-lg">{name}</span>
      <button
        type="button"
        aria-pressed={shown}
        aria-describedby={`sec-${sectionKey}`}
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setShown(!shown);
            await setSectionVisible(sectionKey, !shown);
          })
        }
        className={`min-w-24 rounded px-3 py-1.5 font-body text-label-sm uppercase ${shown ? "bg-primary text-on-primary" : "bg-surface-container text-on-surface-variant"}`}
      >
        {shown ? t.visible : t.hidden}
      </button>
    </div>
  );
}

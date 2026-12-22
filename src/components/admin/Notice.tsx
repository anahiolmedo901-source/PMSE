import type { ReactNode } from "react";

/* Aviso del panel después de una acción: verde si salió bien, rojo si falló, gris para información. */

const tones = {
  ok: {
    box: "border-success bg-success-container text-on-success-container",
    icon: "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
    iconBox: "bg-success text-on-primary",
  },
  error: {
    box: "border-error bg-error-container text-on-error-container",
    icon: "M11 15h2v2h-2zm0-8h2v6h-2z",
    iconBox: "bg-error text-on-primary",
  },
  info: {
    box: "border-outline bg-surface-container text-on-surface",
    icon: "M11 7h2v2h-2zm0 4h2v6h-2z",
    iconBox: "bg-carbony text-on-carbony",
  },
} as const;

export function Notice({ tone, children, className = "" }: { tone: keyof typeof tones; children: ReactNode; className?: string }) {
  const s = tones[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`aviso-entra flex items-start gap-3 rounded border-l-4 px-3 py-2.5 font-body text-body-md shadow-sm ${s.box} ${className}`}
    >
      <span className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full ${s.iconBox}`} aria-hidden="true">
        <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor">
          <path d={s.icon} />
        </svg>
      </span>
      <span className="min-w-0 flex-1">{children}</span>
    </div>
  );
}

/** Resultado de una acción del servidor (o nada si todavía no hay). */
export function ResultNotice({ state, className }: { state: { ok: true; message?: string } | { ok: false; error: string } | null; className?: string }) {
  if (!state) return null;
  if (state.ok && !state.message) return null;
  return (
    <Notice tone={state.ok ? "ok" : "error"} className={className}>
      {state.ok ? state.message : state.error}
    </Notice>
  );
}

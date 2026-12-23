"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";

/*
 * Avisos flotantes del panel: aparecen arriba a la derecha (arriba en el celular) y se ven
 * sin deslizar la página. Los de éxito se cierran solos; los de error se quedan hasta cerrarlos.
 */

type Tone = "ok" | "error" | "info";
interface Toast {
  id: number;
  tone: Tone;
  text: string;
}

let toasts: Toast[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function dismissToast(id: number) {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}

export function showToast(tone: Tone, text: string) {
  if (!text) return;
  const id = nextId++;
  // Sin repetir el mismo aviso si ya está en pantalla; máximo 4 a la vez.
  toasts = [...toasts.filter((t) => t.text !== text), { id, tone, text }].slice(-4);
  emit();
  if (tone !== "error") setTimeout(() => dismissToast(id), 6000);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const snapshot = () => toasts;
const serverSnapshot = (): Toast[] => [];

const styles: Record<Tone, { box: string; icon: string; iconBox: string }> = {
  ok: { box: "border-success bg-success-container text-on-success-container", icon: "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z", iconBox: "bg-success text-on-primary" },
  error: { box: "border-error bg-error-container text-on-error-container", icon: "M11 15h2v2h-2zm0-8h2v6h-2z", iconBox: "bg-error text-on-primary" },
  info: { box: "border-outline bg-surface text-on-surface", icon: "M11 7h2v2h-2zm0 4h2v6h-2z", iconBox: "bg-carbony text-on-carbony" },
};

/** Va una sola vez en el layout del panel. */
export function Toaster({ closeLabel }: { closeLabel: string }) {
  const list = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const pathname = usePathname();
  // Al cambiar de página, los errores de la página anterior ya no aplican.
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    if (toasts.some((t) => t.tone === "error")) {
      toasts = toasts.filter((t) => t.tone !== "error");
      emit();
    }
  }, [pathname]);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-50 flex flex-col items-center gap-2 px-gutter-sm md:inset-x-auto md:right-gutter-md md:top-gutter-md md:items-end">
      {/* Regiones separadas: los errores se anuncian de inmediato. */}
      <div role="status" aria-live="polite" className="flex w-full flex-col items-center gap-2 md:items-end">
        {list.filter((t) => t.tone !== "error").map((t) => <ToastCard key={t.id} toast={t} closeLabel={closeLabel} />)}
      </div>
      <div role="alert" aria-live="assertive" className="flex w-full flex-col items-center gap-2 md:items-end">
        {list.filter((t) => t.tone === "error").map((t) => <ToastCard key={t.id} toast={t} closeLabel={closeLabel} />)}
      </div>
    </div>
  );
}

function ToastCard({ toast, closeLabel }: { toast: Toast; closeLabel: string }) {
  const s = styles[toast.tone];
  return (
    <div className={`aviso-entra pointer-events-auto flex w-full max-w-md items-start gap-3 rounded border-l-4 px-4 py-3 font-body text-body-md shadow-lg ${s.box}`}>
      <span className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full ${s.iconBox}`} aria-hidden="true">
        <svg viewBox="0 0 24 24" className="size-4" fill="currentColor">
          <path d={s.icon} />
        </svg>
      </span>
      <span className="min-w-0 flex-1 font-medium">{toast.text}</span>
      <button type="button" onClick={() => dismissToast(toast.id)} aria-label={closeLabel} className="-m-1 shrink-0 rounded p-1 opacity-70 hover:opacity-100">
        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
          <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
        </svg>
      </button>
    </div>
  );
}

type Result = { ok: true; message?: string } | { ok: false; error: string } | null | undefined;

/** Muestra el resultado de una acción como aviso flotante cada vez que cambia. */
export function useResultToast(state: Result) {
  const last = useRef<Result>(null);
  useEffect(() => {
    if (!state || state === last.current) return;
    last.current = state;
    if (state.ok) {
      if (state.message) showToast("ok", state.message);
    } else showToast("error", state.error);
  }, [state]);
}

/** Igual que useResultToast, para usarlo como componente dentro de un formulario. */
export function ResultNotice({ state }: { state: Result; className?: string }) {
  useResultToast(state);
  return null;
}

/** Aviso que llega en la dirección (?recuperado=1, ?eliminado=1): se muestra al abrir la página. */
export function FlashToast({ tone, text }: { tone: Tone; text: string }) {
  const shown = useRef(false);
  useEffect(() => {
    if (shown.current) return;
    shown.current = true;
    showToast(tone, text);
  }, [tone, text]);
  return null;
}

"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setAdminLang } from "@/app/admin/acciones/sesion";
import type { Locale } from "@/i18n/config";

/** Botones ES | EN del panel. */
export function LangSwitch({ lang, label }: { lang: Locale; label: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const choose = (next: Locale) => {
    if (next === lang) return;
    startTransition(async () => {
      await setAdminLang(next);
      router.refresh();
    });
  };

  return (
    <div role="group" aria-label={label} aria-busy={pending} className="inline-flex overflow-hidden rounded border border-outline">
      {(["es", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => choose(l)}
          aria-pressed={l === lang}
          className={`px-2.5 py-1 font-body text-label-sm uppercase ${l === lang ? "bg-primary text-on-primary" : "text-on-surface hover:bg-surface-container"}`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

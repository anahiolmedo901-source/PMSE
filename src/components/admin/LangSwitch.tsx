"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setAdminLang } from "@/app/admin/acciones/sesion";
import type { Locale } from "@/i18n/config";

/** Botones Español | English del panel (cada idioma con su nombre en ese idioma). */
const NAMES = { es: "Español", en: "English" } as const;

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
          lang={l}
          className={`px-3 py-1.5 font-body text-label-sm ${l === lang ? "bg-primary text-on-primary" : "text-on-surface hover:bg-surface-container"}`}
        >
          {NAMES[l]}
        </button>
      ))}
    </div>
  );
}

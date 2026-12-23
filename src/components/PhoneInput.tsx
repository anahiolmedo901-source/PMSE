"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { Locale } from "@/i18n/config";
import { DEFAULT_PHONE_COUNTRY, PHONE_COUNTRIES } from "@/lib/telefono";

interface PhoneInputProps {
  id: string;
  lang: Locale;
  /** Campo del número; la lada va en `${name}Country`. */
  name?: string;
  countryLabel: string;
  inputClass: string;
  required?: boolean;
  invalid?: boolean;
  defaultCountry?: string;
  defaultNumber?: string;
  describedBy?: string;
}

/** Bandera del país (imágenes de flag-icons, licencia MIT, en public/brand/banderas). */
function Flag({ iso }: { iso: string }) {
  return (
    <Image
      src={`/brand/banderas/${iso.toLowerCase()}.png`}
      alt=""
      width={24}
      height={18}
      unoptimized
      className="h-[18px] w-6 shrink-0 rounded-[2px] object-cover ring-1 ring-black/10"
    />
  );
}

/**
 * Teléfono con selector de lada por país (con bandera) antes del número.
 * El selector es una lista propia porque Windows no dibuja banderas dentro de un <select>.
 */
export function PhoneInput({ id, lang, name = "phone", countryLabel, inputClass, required, invalid, defaultCountry, defaultNumber, describedBy }: PhoneInputProps) {
  const [iso, setIso] = useState(defaultCountry ?? DEFAULT_PHONE_COUNTRY);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const current = PHONE_COUNTRIES.find((c) => c.iso === iso) ?? PHONE_COUNTRIES[0];

  const openList = () => {
    setActive(Math.max(0, PHONE_COUNTRIES.findIndex((c) => c.iso === iso)));
    setOpen(true);
  };
  const choose = (i: number) => {
    setIso(PHONE_COUNTRIES[i].iso);
    setOpen(false);
    buttonRef.current?.focus();
  };

  // Al abrir: foco en la lista y la opción elegida a la vista. Clic fuera: se cierra.
  useEffect(() => {
    if (!open) return;
    listRef.current?.focus();
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);
  useEffect(() => {
    if (open) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, listId]);

  const onListKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const last = PHONE_COUNTRIES.length - 1;
    if (e.key === "ArrowDown") setActive((a) => Math.min(last, a + 1));
    else if (e.key === "ArrowUp") setActive((a) => Math.max(0, a - 1));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(last);
    else if (e.key === "Enter" || e.key === " ") choose(active);
    else if (e.key === "Escape" || e.key === "Tab") {
      setOpen(false);
      if (e.key === "Escape") buttonRef.current?.focus();
      return;
    } else if (e.key.length === 1 && /\S/.test(e.key)) {
      // Escribir las primeras letras del país lo busca.
      const now = e.timeStamp;
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : "") + e.key.toLowerCase(), at: now };
      const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
      const found = PHONE_COUNTRIES.findIndex((c) => norm(c[lang]).startsWith(norm(typed.current.text)));
      if (found >= 0) setActive(found);
    } else return;
    e.preventDefault();
  };

  return (
    <div className="flex gap-2">
      <input type="hidden" name={`${name}Country`} value={iso} />
      <div ref={wrapRef} className="relative shrink-0">
        <button
          ref={buttonRef}
          id={`${id}-country`}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-label={`${countryLabel}: ${current[lang]} +${current.dial}`}
          onClick={() => (open ? setOpen(false) : openList())}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              openList();
            }
          }}
          className={`${inputClass} flex h-full items-center gap-1.5 px-2.5 font-mono`}
        >
          <Flag iso={current.iso} />
          <span>+{current.dial}</span>
          <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-on-surface-variant" fill="currentColor" aria-hidden="true">
            <path d="M7 10l5 5 5-5z" />
          </svg>
        </button>
        {open && (
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            tabIndex={-1}
            aria-label={countryLabel}
            aria-activedescendant={`${listId}-${active}`}
            onKeyDown={onListKey}
            className="absolute left-0 top-full z-30 mt-1 max-h-72 w-72 max-w-[calc(100vw-2.5rem)] overflow-y-auto rounded border border-outline bg-surface py-1 shadow-lg focus:outline-none"
          >
            {PHONE_COUNTRIES.map((c, i) => (
              <li
                key={c.iso}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={c.iso === iso}
                onPointerEnter={() => setActive(i)}
                onClick={() => choose(i)}
                className={`flex cursor-pointer items-center gap-2.5 px-3 py-2 font-body text-body-md ${i === active ? "bg-surface-container" : ""} ${c.iso === iso ? "font-semibold" : ""}`}
              >
                <Flag iso={c.iso} />
                <span className="min-w-0 flex-1 truncate">{c[lang]}</span>
                <span className="font-mono text-on-surface-variant">+{c.dial}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <input
        id={id}
        name={name}
        type="tel"
        required={required}
        maxLength={22}
        autoComplete="tel-national"
        defaultValue={defaultNumber}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={`${inputClass} min-w-0 flex-1 basis-0 font-mono`}
      />
    </div>
  );
}

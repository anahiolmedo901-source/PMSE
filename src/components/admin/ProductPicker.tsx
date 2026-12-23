"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { inputClass } from "./ui";

export interface PickerProduct {
  slug: string;
  sku: string;
  name: string;
}

interface ProductPickerProps {
  id: string;
  products: PickerProduct[];
  value: string;
  onChange: (slug: string) => void;
  placeholder: string;
  noResults: string;
  clearLabel: string;
  invalid?: boolean;
}

const norm = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Buscador de equipos del catálogo: se escribe parte del nombre o del SKU y se elige de la lista. */
export function ProductPicker({ id, products, value, onChange, placeholder, noResults, clearLabel, invalid }: ProductPickerProps) {
  const selected = products.find((p) => p.slug === value) ?? null;
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const listId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const words = norm(text).split(/\s+/).filter(Boolean);
  const results = words.length === 0 ? products : products.filter((p) => words.every((w) => norm(`${p.name} ${p.sku}`).includes(w)));
  const shown = results.slice(0, 60);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);
  useEffect(() => {
    if (open) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, listId]);

  const choose = (p: PickerProduct) => {
    onChange(p.slug);
    setText("");
    setOpen(false);
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      if (!open) setOpen(true);
      else setActive((a) => Math.min(shown.length - 1, a + 1));
    } else if (e.key === "ArrowUp") setActive((a) => Math.max(0, a - 1));
    else if (e.key === "Enter") {
      if (open && shown[active]) choose(shown[active]);
    } else if (e.key === "Escape") {
      if (!open) return;
      setOpen(false);
    } else return;
    e.preventDefault();
  };

  // Con un equipo elegido se muestra su nombre; al tocarlo se puede buscar otro.
  if (selected && !open) {
    return (
      <div className="flex items-center gap-2">
        <button
          id={id}
          type="button"
          onClick={() => {
            setOpen(true);
            setActive(0);
            requestAnimationFrame(() => inputRef.current?.focus());
          }}
          className={`${inputClass} min-w-0 flex-1 truncate text-left`}
        >
          {selected.name} <span className="font-mono text-label-sm text-on-surface-variant">· {selected.sku}</span>
        </button>
        <button type="button" onClick={() => onChange("")} aria-label={clearLabel} className="shrink-0 rounded p-2 text-on-surface-variant hover:text-error">
          <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="relative">
      <div className="relative">
        <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-on-surface-variant" fill="currentColor" aria-hidden="true">
          <path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14" />
        </svg>
        <input
          ref={inputRef}
          id={selected ? `${id}-buscar` : id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && shown[active] ? `${listId}-${active}` : undefined}
          aria-invalid={invalid || undefined}
          autoComplete="off"
          placeholder={placeholder}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKey}
          className={`${inputClass} pl-10`}
        />
      </div>
      {open && (
        <ul id={listId} role="listbox" className="absolute left-0 right-0 top-full z-30 mt-1 max-h-72 overflow-y-auto rounded border border-outline bg-surface py-1 shadow-lg">
          {shown.length === 0 && <li className="px-3 py-2 font-body text-body-md text-on-surface-variant">{noResults}</li>}
          {shown.map((p, i) => (
            <li
              key={p.slug}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={p.slug === value}
              onPointerEnter={() => setActive(i)}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => choose(p)}
              className={`flex cursor-pointer items-baseline justify-between gap-3 px-3 py-2 font-body text-body-md ${i === active ? "bg-surface-container" : ""}`}
            >
              <span className="min-w-0">{p.name}</span>
              <span className="shrink-0 font-mono text-label-sm text-on-surface-variant">{p.sku}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

"use client";

import { notifyAdded } from "@/lib/cart-events";
import { quoteStore } from "@/lib/quote-store";
import { Icon } from "./Icon";
import { useQuoteItems } from "./useQuote";

interface Props {
  slug: string;
  /** Nombre del equipo, para el aviso al agregarlo. */
  name: string;
  label: string;
  inQuoteLabel?: string;
  variant?: "short" | "full";
}

export function AddToQuoteButton({ slug, name, label, inQuoteLabel, variant = "short" }: Props) {
  const items = useQuoteItems();
  const qty = items.find((i) => i.slug === slug)?.qty ?? 0;

  const onClick = () => {
    quoteStore.add(slug);
    // Un aviso pequeño lo confirma sin tapar la página (y lo anuncia al lector de pantalla).
    notifyAdded(name);
  };

  if (variant === "full") {
    return (
      <>
        <button
          type="button"
          onClick={onClick}
          className="inline-flex w-full items-center justify-center gap-2 rounded bg-secondary py-3.5 font-body text-label-lg uppercase tracking-wider text-on-secondary transition-colors duration-150 hover:bg-secondary-hover"
        >
          <Icon name="cartAdd" />
          <span>{label}</span>
        </button>
        {qty > 0 && inQuoteLabel && (
          <p className="flex items-center justify-center gap-1 font-body text-label-lg">
            <Icon name="check" className="size-4 text-success" />
            {inQuoteLabel}: {qty}
          </p>
        )}
      </>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded bg-secondary px-2 py-2.5 font-body text-label-sm uppercase text-on-secondary transition-colors duration-150 hover:bg-secondary-hover"
    >
      {label}
      {qty > 0 && <span className="ml-1 font-mono">({qty})</span>}
    </button>
  );
}

"use client";

import { openCart } from "@/lib/cart-events";
import { quoteStore } from "@/lib/quote-store";
import { Icon } from "./Icon";
import { useQuoteItems } from "./useQuote";

interface Props {
  slug: string;
  label: string;
  inQuoteLabel?: string;
  variant?: "short" | "full";
}

export function AddToQuoteButton({ slug, label, inQuoteLabel, variant = "short" }: Props) {
  const items = useQuoteItems();
  const qty = items.find((i) => i.slug === slug)?.qty ?? 0;

  const onClick = () => {
    quoteStore.add(slug);
    // El carrito se abre para confirmar (y lo anuncia al lector de pantalla).
    openCart();
  };

  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={onClick}
        className="inline-flex w-full items-center justify-center gap-2 rounded bg-secondary py-3.5 font-body text-label-lg uppercase tracking-wider text-on-secondary transition-colors duration-150 hover:bg-secondary-hover"
      >
        <Icon name="cartAdd" />
        <span>{label}</span>
        {qty > 0 && inQuoteLabel && (
          <span className="rounded bg-on-secondary/10 px-2 py-0.5 font-mono text-mono-md normal-case tracking-normal">
            {inQuoteLabel}: {qty}
          </span>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded bg-secondary py-2.5 font-body text-label-sm uppercase text-on-secondary transition-colors duration-150 hover:bg-secondary-hover"
    >
      {label}
      {qty > 0 && <span className="ml-1 font-mono">({qty})</span>}
    </button>
  );
}

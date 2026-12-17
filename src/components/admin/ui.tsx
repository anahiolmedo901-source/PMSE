import Link from "next/link";
import type { ReactNode } from "react";

/* Piezas visuales compartidas del panel, con las clases del prototipo admin. */

export const inputClass =
  "w-full rounded border border-outline bg-surface px-3 py-2 font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary aria-invalid:border-error";
export const labelClass = "mb-1 block font-body text-label-sm uppercase text-on-surface-variant";
export const primaryButton =
  "inline-flex items-center justify-center rounded bg-secondary px-5 py-2.5 font-body text-label-sm uppercase text-on-secondary transition-colors duration-150 hover:bg-secondary-hover disabled:opacity-60";
export const ghostButton =
  "inline-flex items-center justify-center rounded border border-outline bg-surface px-4 py-2 font-body text-label-sm uppercase transition-colors duration-150 hover:border-primary disabled:opacity-60";

export function PageHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
      <h1 className="font-display text-headline-lg-mobile uppercase md:text-headline-lg">{title}</h1>
      {action}
    </header>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded border border-outline-variant bg-surface p-gutter-md ${className}`}>{children}</div>;
}

export function ButtonLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={primaryButton}>
      {children}
    </Link>
  );
}

export const QUOTE_STATUSES = ["new", "reviewing", "quoted", "won", "lost"] as const;
export type QuoteStatus = (typeof QUOTE_STATUSES)[number];

const quoteStatusClass: Record<QuoteStatus, string> = {
  new: "bg-primary-container text-on-primary-container",
  reviewing: "bg-secondary-container text-on-secondary-container",
  quoted: "bg-success-container text-on-success-container",
  won: "bg-success text-on-primary",
  lost: "bg-surface-container text-on-surface-variant",
};

export function QuoteStatusBadge({ status, label }: { status: QuoteStatus; label: string }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded px-2 py-0.5 font-body text-label-sm uppercase ${quoteStatusClass[status]}`}>
      {label}
    </span>
  );
}

export function Badge({ tone, children }: { tone: "ok" | "warn" | "muted"; children: ReactNode }) {
  const cls =
    tone === "ok"
      ? "bg-success-container text-on-success-container"
      : tone === "warn"
        ? "bg-warning-container text-on-warning-container"
        : "bg-surface-container text-on-surface-variant";
  return <span className={`inline-block whitespace-nowrap rounded px-2 py-0.5 font-body text-label-sm uppercase ${cls}`}>{children}</span>;
}

/** Fecha corta en hora de California. */
export function formatDate(iso: string, lang: "es" | "en") {
  return new Intl.DateTimeFormat(lang === "es" ? "es-MX" : "en-US", {
    timeZone: "America/Los_Angeles",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

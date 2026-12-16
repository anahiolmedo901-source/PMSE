/** Tapa de alcantarilla del logo, usada como viñeta y separador. */
export function ManholeMark({ className = "w-8 h-[18px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 20" fill="none" aria-hidden="true" className={className}>
      <ellipse cx="14" cy="9" rx="12" ry="7" fill="#8A5A7E" />
      <ellipse cx="22" cy="11" rx="12" ry="7" fill="#FFFFFF" stroke="#8A5A7E" strokeWidth="1.5" />
      <ellipse cx="22" cy="11" rx="9" ry="4.5" stroke="#8A5A7E" strokeWidth="1.2" strokeDasharray="3 2" />
    </svg>
  );
}

/** Barra de la tarjeta: sólida que se difumina en rayas. Va bajo los títulos. */
export function StripeDivider({ className = "w-64" }: { className?: string }) {
  return (
    <div className={`flex h-1.5 items-center gap-1 ${className}`} aria-hidden="true">
      <div className="h-full w-28 rounded-sm bg-primary" />
      <div className="h-full w-3 rounded-sm bg-secondary" />
      <div className="h-full w-2 rounded-sm bg-secondary/80" />
      <div className="h-full w-1.5 rounded-sm bg-secondary/50" />
    </div>
  );
}

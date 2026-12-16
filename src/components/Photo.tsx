import Image from "next/image";
import { ManholeMark } from "./Brand";

interface PhotoProps {
  src: string | null | undefined;
  alt: string;
  pendingLabel: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

/**
 * Foto de un equipo o categoría. Mientras no haya foto real se muestra
 * un recuadro gris con la tapa del logo y el aviso "Foto pendiente".
 */
export function Photo({ src, alt, pendingLabel, sizes, priority, className = "" }: PhotoProps) {
  if (src) {
    return (
      <div className={`relative overflow-hidden bg-carbony ${className}`}>
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  }
  return (
    <div
      role="img"
      aria-label={`${alt} · ${pendingLabel}`}
      className={`flex flex-col items-center justify-center gap-2 bg-carbony text-on-carbony/70 ${className}`}
    >
      <ManholeMark className="w-12 h-7 opacity-80" />
      <span className="font-body text-label-sm uppercase tracking-widest">{pendingLabel}</span>
    </div>
  );
}

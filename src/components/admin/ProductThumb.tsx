import Image from "next/image";
import { storageUrl } from "@/lib/supabase/config";

const sizes = {
  sm: { box: "size-12", px: "48px" },
  md: { box: "size-14", px: "56px" },
  lg: { box: "size-20", px: "80px" },
  xl: { box: "size-24", px: "96px" },
} as const;

/** Recuadro con la foto principal del producto para reconocerlo en el panel; sin foto, lo dice. */
export function ProductThumb({ path, size = "md", noPhoto }: { path: string | null | undefined; size?: keyof typeof sizes; noPhoto: string }) {
  const url = storageUrl(path);
  const s = sizes[size];
  return (
    <span className={`relative block ${s.box} shrink-0 overflow-hidden rounded border border-outline-variant bg-surface-container`}>
      {url ? (
        <Image src={url} alt="" fill sizes={s.px} className="object-cover" />
      ) : (
        <span className="flex h-full items-center justify-center p-1 text-center font-body text-[10px] uppercase leading-tight text-on-surface-variant">
          {noPhoto}
        </span>
      )}
    </span>
  );
}

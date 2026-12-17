"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { addProductImage, deleteProductImage, setMainImage } from "@/app/admin/acciones/productos";
import { uploadCatalogImage } from "@/lib/supabase/browser";
import { ghostButton } from "./ui";

export interface AdminImage {
  id: string;
  url: string;
}

interface ImageUploaderProps {
  productId: string;
  images: AdminImage[];
  t: { photos: string; photosHelp: string; upload: string; uploading: string; uploadError: string; makeMain: string; delete: string };
}

/** Fotos de un producto: subir varias, elegir la principal y borrar. */
export function ImageUploader({ productId, images, t }: ImageUploaderProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const onFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      for (const file of Array.from(files)) {
        const path = await uploadCatalogImage(file, `productos/${productId}`);
        const res = await addProductImage(productId, path);
        if (!res.ok) throw new Error(res.error);
      }
    } catch {
      setError(t.uploadError);
    } finally {
      setBusy(false);
      router.refresh();
    }
  };

  const run = (fn: () => Promise<{ ok: boolean }>) =>
    startTransition(async () => {
      const res = await fn();
      if (!res.ok) setError(t.uploadError);
      router.refresh();
    });

  return (
    <div className="flex flex-col gap-gutter-sm">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div>
          <h2 className="font-display text-title-lg uppercase">{t.photos}</h2>
          <p className="font-body text-body-md text-on-surface-variant">{t.photosHelp}</p>
        </div>
        <label className={`${ghostButton} cursor-pointer focus-within:ring-2 focus-within:ring-primary ${busy ? "pointer-events-none opacity-60" : ""}`}>
          {busy ? t.uploading : t.upload}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            className="sr-only"
            disabled={busy}
            onChange={(e) => {
              void onFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      </div>
      {error && <p role="alert" className="font-body text-body-md text-error">{error}</p>}
      {images.length > 0 && (
        <ul className="grid grid-cols-2 gap-gutter-sm sm:grid-cols-3 lg:grid-cols-4" aria-busy={pending}>
          {images.map((img, i) => (
            <li key={img.id} className="overflow-hidden rounded border border-outline-variant bg-surface">
              <div className="relative aspect-[4/3] bg-carbony">
                <Image src={img.url} alt="" fill sizes="240px" className="object-cover" />
                {i === 0 && (
                  <span className="absolute left-2 top-2 rounded bg-secondary px-2 py-0.5 font-body text-label-sm uppercase text-on-secondary">{t.makeMain}</span>
                )}
              </div>
              <div className="flex justify-between gap-2 p-2">
                {i > 0 ? (
                  <button type="button" onClick={() => run(() => setMainImage(img.id))} className="font-body text-label-sm uppercase text-primary hover:underline">
                    {t.makeMain}
                  </button>
                ) : (
                  <span />
                )}
                <button type="button" onClick={() => run(() => deleteProductImage(img.id))} className="font-body text-label-sm uppercase text-error hover:underline">
                  {t.delete}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { startTransition, useActionState, useState, type FormEvent } from "react";
import { deleteSlide, saveSlide, setSlideImage, toggleSlide } from "@/app/admin/acciones/carrusel";
import { ManholeMark } from "@/components/Brand";
import type { AdminDictionary } from "@/lib/admin/textos";
import { uploadCatalogImage } from "@/lib/supabase/browser";
import { ghostButton, inputClass, labelClass, primaryButton } from "./ui";

export interface SlideValues {
  id?: string;
  title_es: string;
  title_en: string;
  desc_es: string;
  desc_en: string;
  sort_order: number;
  is_active: boolean;
  imageUrl: string | null;
}

interface SlideFormProps {
  values: SlideValues;
  t: Pick<AdminDictionary, "car" | "common" | "prod">;
}

export function SlideForm({ values, t }: SlideFormProps) {
  const router = useRouter();
  const [state, action, pending] = useActionState(saveSlide, null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(false);
  const isNew = !values.id;

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    startTransition(async () => {
      await action(data);
      if (isNew) {
        form.reset();
        router.refresh();
      }
    });
  };

  const onImage = async (file: File | undefined) => {
    if (!file || !values.id) return;
    setUploading(true);
    setUploadError(false);
    try {
      const path = await uploadCatalogImage(file, "carrusel");
      const res = await setSlideImage(values.id, path);
      if (!res.ok) throw new Error(res.error);
    } catch {
      setUploadError(true);
    } finally {
      setUploading(false);
      router.refresh();
    }
  };

  const id = values.id ?? "nuevo";
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-gutter-md rounded border border-outline-variant bg-surface p-gutter-md" noValidate>
      {values.id && <input type="hidden" name="id" value={values.id} />}

      {!isNew && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded bg-carbony">
              {values.imageUrl ? (
                <Image src={values.imageUrl} alt="" fill sizes="96px" className="object-cover" />
              ) : (
                <ManholeMark className="h-5 w-9 text-on-carbony/70" />
              )}
            </div>
            <div>
              <p className="font-display text-title-md uppercase">{values.title_es}</p>
              <span className="font-mono text-label-sm text-on-surface-variant">{values.title_en ? "ES + EN" : "ES"}</span>
            </div>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <label className={`${ghostButton} cursor-pointer focus-within:ring-2 focus-within:ring-primary ${uploading ? "pointer-events-none opacity-60" : ""}`}>
              {uploading ? t.prod.uploading : t.car.changeImage}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="sr-only"
                onChange={(e) => {
                  void onImage(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
            <button
              type="button"
              onClick={() =>
                startTransition(async () => {
                  await toggleSlide(values.id!, !values.is_active);
                  router.refresh();
                })
              }
              aria-pressed={values.is_active}
              className={`rounded px-3 py-1.5 font-body text-label-sm uppercase ${values.is_active ? "bg-success-container text-on-success-container" : "bg-surface-container text-on-surface-variant"}`}
            >
              {values.is_active ? t.car.active : t.car.paused}
            </button>
          </div>
        </div>
      )}
      {uploadError && <p role="alert" className="font-body text-body-md text-error">{t.prod.uploadError}</p>}

      <div className="grid gap-gutter-sm md:grid-cols-2">
        <div>
          <label htmlFor={`${id}-title_es`} className={labelClass}>{t.car.titleEs} *</label>
          <input id={`${id}-title_es`} name="title_es" defaultValue={values.title_es} required maxLength={140} className={inputClass} />
        </div>
        <div>
          <label htmlFor={`${id}-title_en`} className={labelClass}>{t.car.titleEn}</label>
          <input id={`${id}-title_en`} name="title_en" defaultValue={values.title_en} maxLength={140} className={inputClass} />
        </div>
        <div>
          <label htmlFor={`${id}-desc_es`} className={labelClass}>{t.car.descEs}</label>
          <textarea id={`${id}-desc_es`} name="desc_es" defaultValue={values.desc_es} rows={2} maxLength={400} className={inputClass} />
        </div>
        <div>
          <label htmlFor={`${id}-desc_en`} className={labelClass}>{t.car.descEn}</label>
          <textarea id={`${id}-desc_en`} name="desc_en" defaultValue={values.desc_en} rows={2} maxLength={400} className={inputClass} />
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-gutter-md">
        <div className="w-24">
          <label htmlFor={`${id}-sort`} className={labelClass}>{t.car.order}</label>
          <input id={`${id}-sort`} name="sort_order" type="number" min={0} max={999} defaultValue={values.sort_order} className={inputClass} />
        </div>
        {isNew ? (
          <label className="flex items-center gap-2 pb-2 font-body text-body-md">
            <input type="checkbox" name="is_active" defaultChecked className="size-4 accent-primary" />
            {t.car.active}
          </label>
        ) : (
          values.is_active && <input type="hidden" name="is_active" value="on" />
        )}
        <div className="ml-auto flex items-center gap-gutter-md">
          {state && (
            <span role={state.ok ? "status" : "alert"} className={`font-body text-body-md ${state.ok ? "text-success" : "text-error"}`}>
              {state.ok ? state.message : state.error}
            </span>
          )}
          {!isNew && (
            <button
              type="button"
              onClick={() => {
                if (!window.confirm(t.car.deleteConfirm)) return;
                startTransition(async () => {
                  await deleteSlide(values.id!);
                  router.refresh();
                });
              }}
              className="font-body text-label-sm uppercase text-error hover:underline"
            >
              {t.common.delete}
            </button>
          )}
          <button type="submit" disabled={pending} className={primaryButton}>
            {pending ? t.common.saving : isNew ? t.car.newBtn : t.common.save}
          </button>
        </div>
      </div>
    </form>
  );
}

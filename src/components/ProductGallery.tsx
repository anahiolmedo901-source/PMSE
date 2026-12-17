"use client";

import { useState } from "react";
import { isReferenceImage, Photo } from "./Photo";

interface Props {
  images: string[];
  name: string;
  pendingLabel: string;
  photoLabel: string;
  referenceLabel: string;
}

export function ProductGallery({ images, name, pendingLabel, photoLabel, referenceLabel }: Props) {
  const [index, setIndex] = useState(0);
  return (
    <div className="flex flex-col gap-gutter-sm">
      <Photo
        src={images[index]}
        alt={name}
        pendingLabel={pendingLabel}
        sizes="(min-width: 1024px) 58vw, 100vw"
        priority
        note={isReferenceImage(images[index]) ? referenceLabel : undefined}
        className="h-64 w-full rounded border border-outline-variant md:h-[420px]"
      />
      {images.length > 1 && (
        <div className="grid grid-cols-3 gap-gutter-sm sm:grid-cols-4">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${photoLabel} ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              className={`overflow-hidden rounded border-2 ${i === index ? "border-primary" : "border-outline-variant"}`}
            >
              <Photo src={src} alt="" pendingLabel="" sizes="20vw" className="h-20 w-full" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { HeroSlide } from "@/data/catalog";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { ManholeMark } from "./Brand";
import { Icon } from "./Icon";
import { Photo } from "./Photo";
import { localePath } from "@/i18n/rutas";

const INTERVAL_MS = 6000;

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}
const getReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface Props {
  slides: HeroSlide[];
  lang: Locale;
  t: Pick<Dictionary, "hero">;
}

export function HeroCarousel({ slides, lang, t }: Props) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => true);
  const sectionRef = useRef<HTMLElement>(null);
  const total = slides.length;

  const autoplay = total > 1 && !paused && !hovered && !reducedMotion;

  useEffect(() => {
    if (!autoplay) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % total), INTERVAL_MS);
    return () => clearInterval(id);
  }, [autoplay, total]);

  // Deslizar con el dedo en móvil.
  const touchX = useRef<number | null>(null);

  const go = (i: number) => setIndex((i + total) % total);
  const slide = slides[index];

  return (
    <section
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label={t.hero.slides}
      className="relative h-[60vh] min-h-[400px] w-full overflow-hidden bg-carbony text-on-carbony md:h-[580px]"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={(e) => {
        if (!sectionRef.current?.contains(e.relatedTarget as Node)) setHovered(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(index + 1);
        if (e.key === "ArrowLeft") go(index - 1);
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
    >
      {slide.image ? (
        <Photo
          src={slide.image}
          alt=""
          pendingLabel=""
          sizes="100vw"
          priority={index === 0}
          className="absolute inset-0 h-full w-full opacity-75"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0_46px,rgba(181,185,75,0.07)_46px_52px)]"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-pure-black via-carbony/85 to-carbony/50" />

      <div
        className="absolute inset-0 mx-auto flex max-w-7xl flex-col justify-end px-gutter-md pb-24 md:px-page-margin md:pb-gutter-xl"
        role="group"
        aria-roledescription="slide"
        aria-label={`${t.hero.slide} ${index + 1} / ${total}`}
        aria-live={autoplay ? "off" : "polite"}
      >
        <div className="flex max-w-3xl flex-col gap-gutter-sm">
          <div className="flex items-center gap-3">
            <ManholeMark />
            <span className="font-body text-label-sm uppercase tracking-widest text-on-carbony">{t.hero.kicker}</span>
          </div>
          {index === 0 ? (
            <h1 className="font-display text-display-lg-mobile uppercase md:text-display-lg">{slide.title[lang]}</h1>
          ) : (
            <p className="font-display text-display-lg-mobile uppercase md:text-display-lg">{slide.title[lang]}</p>
          )}
          <p className="max-w-xl font-body text-body-md text-on-carbony/90 md:text-body-lg">{slide.desc[lang]}</p>
          <div className="grid grid-cols-2 gap-gutter-xs pt-gutter-xs sm:flex sm:items-center sm:gap-gutter-md">
            <Link
              href={localePath(lang, `/cotizacion`)}
              className="inline-flex items-center justify-center gap-2 rounded bg-secondary px-6 py-3.5 font-body text-label-sm uppercase tracking-wider text-on-secondary transition-colors duration-150 hover:bg-secondary-hover md:text-label-lg"
            >
              {t.hero.ctaPrimary}
              <Icon name="arrowForward" className="hidden size-5 sm:block" />
            </Link>
            <Link
              href={localePath(lang, `/catalogo`)}
              className="inline-flex items-center justify-center rounded border border-ash px-6 py-3.5 font-body text-label-sm uppercase tracking-wider text-on-carbony transition-colors duration-150 hover:border-on-carbony md:text-label-lg"
            >
              {t.hero.ctaSecondary}
            </Link>
          </div>
        </div>
      </div>

      {total > 1 && (
        <div className="absolute bottom-6 right-4 flex items-center gap-3 md:bottom-8 md:right-8">
          <div className="flex items-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => go(i)}
                aria-label={`${t.hero.slide} ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                className={`h-1.5 w-8 rounded-sm transition-colors duration-150 md:w-10 ${
                  i === index ? "bg-secondary" : "bg-on-carbony/35 hover:bg-on-carbony/75"
                }`}
              />
            ))}
          </div>
          {!reducedMotion && (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? t.hero.play : t.hero.pause}
              className="flex size-9 items-center justify-center rounded border border-on-carbony/70 hover:border-on-carbony"
            >
              <Icon name={paused ? "play" : "pause"} />
            </button>
          )}
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label={t.hero.previous}
            className="hidden size-9 items-center justify-center rounded border border-on-carbony/70 hover:border-on-carbony md:flex"
          >
            <Icon name="chevronLeft" />
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label={t.hero.next}
            className="flex size-9 items-center justify-center rounded border border-on-carbony/70 hover:border-on-carbony"
          >
            <Icon name="chevronRight" />
          </button>
        </div>
      )}
    </section>
  );
}

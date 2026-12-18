"use client";

import { useCallback, useEffect, useRef } from "react";

// Symboles des titres de la landing (version A « Trait d'aiguille » choisie par Lou) :
// contour en pointillé rose, détails en trait fin clair. Décoratifs, donc cachés aux lecteurs d'écran.
// Ils « glitchent » à l'arrivée sur la section, au survol ou au toucher, puis de temps en temps
// (calques et variantes du grand titre, voir globals.css). Rien si moins d'animations demandé.
const ICONS = {
  studio: {
    outline:
      "M12 21s-7.5-4.6-10-9.3C.3 8.4 2 4.5 5.7 4.1 8.2 3.8 10 5.3 12 7.4c2-2.1 3.8-3.6 6.3-3.3 3.7.4 5.4 4.3 3.7 7.6C19.5 16.4 12 21 12 21z",
    detail: "M5.2 8.6c.3-1 1-1.5 2-1.6",
  },
  flashs: {
    outline:
      "M12 2c.9 5.8 3.6 8.7 10 10-6.4 1.3-9.1 4.2-10 10-.9-5.8-3.6-8.7-10-10 6.4-1.3 9.1-4.2 10-10z",
    detail: "M20 2.5v4M18 4.5h4",
  },
  projets: {
    outline: "M3.5 20.5l1.3-5.4L16.4 3.5a1.9 1.9 0 012.7 0l1.4 1.4a1.9 1.9 0 010 2.7L8.9 19.2z",
    detail: "M14.2 5.8l4 4M4.8 15.1l4.1 4.1",
  },
  artistes: {
    outline: "M3.6 18L2 7.2l5.6 4.2L12 3.5l4.4 7.9L22 7.2 20.4 18z",
    detail: "M7.5 15h9M3.6 21.2h16.8",
  },
  infos: {
    outline: "M12 5.5a6.5 6.5 0 100 13 6.5 6.5 0 000-13z",
    detail: "M12 9.5v5M9.5 12h5M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4",
  },
  "rendez-vous": {
    outline: "M2.5 5h19v14h-19z",
    detail: "M3 5.6l9 7.4 9-7.4",
  },
} as const;

export type SectionId = keyof typeof ICONS;

const VARIANTS = ["rgb", "dechirure"] as const;
const MIN_GAP = 5000;
const MAX_GAP = 10000;

export function SectionIcon({ id }: { id: SectionId }) {
  const { outline, detail } = ICONS[id];
  const ref = useRef<HTMLSpanElement>(null);

  const glitch = useCallback(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const next = VARIANTS[Math.floor(Math.random() * VARIANTS.length)];
    // Retirer puis remettre l'attribut relance l'animation même si c'est la même variante.
    delete el.dataset.glitch;
    void el.offsetWidth;
    el.dataset.glitch = next;
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout>;
    const schedule = (delay: number) => {
      timer = setTimeout(() => {
        if (!document.hidden) glitch();
        schedule(MIN_GAP + Math.random() * (MAX_GAP - MIN_GAP));
      }, delay);
    };
    // Seulement quand le symbole est à l'écran.
    const io = new IntersectionObserver(
      ([e]) => {
        clearTimeout(timer);
        if (e.isIntersecting) schedule(350);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      clearTimeout(timer);
      io.disconnect();
    };
  }, [glitch]);

  const drawing = (layer: string, outlineColor: string, detailColor: string) => (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`size-full overflow-visible ${layer}`}
    >
      <path d={outline} strokeWidth={1.3} strokeDasharray="1.9 1.9" className={outlineColor} />
      <path d={detail} strokeWidth={1.1} className={detailColor} />
    </svg>
  );

  return (
    <span
      ref={ref}
      aria-hidden
      onPointerEnter={glitch}
      onClick={glitch}
      className="glitch relative mt-[0.06em] block size-[0.85em] shrink-0"
    >
      {drawing("glitch-base", "stroke-flash", "stroke-bone")}
      {drawing("glitch-layer glitch-slice-a", "stroke-flash", "stroke-flash")}
      {drawing("glitch-layer glitch-slice-b", "stroke-white", "stroke-white")}
    </span>
  );
}

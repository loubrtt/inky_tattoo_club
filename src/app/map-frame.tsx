"use client";

import { saveConsent, useConsent } from "./consent";

// Carte OpenStreetMap : service tiers, donc chargée seulement après accord. Sans accord, un
// bouton (verre fumé, comme ceux de la carte) permet de l'afficher.
export function MapFrame({ src }: { src: string }) {
  const consent = useConsent();
  if (consent?.map)
    return (
      <iframe
        title="Plan d’accès au studio (OpenStreetMap)"
        src={src}
        loading="lazy"
        tabIndex={-1}
        // Débord de 60 px de chaque côté : les boutons + / − (en haut à gauche) et les mentions
        // d'OSM sortent du cadre ; le centre, donc le studio, ne bouge pas.
        className="pointer-events-none absolute -top-[60px] -left-[60px] h-[calc(100%+120px)] w-[calc(100%+120px)] max-w-none border-0 [filter:invert(0.92)_hue-rotate(180deg)_saturate(0.6)_brightness(0.9)]"
      />
    );
  return (
    <div className="bg-night-raised absolute inset-0 z-[1] grid place-content-center justify-items-center gap-4 px-6 pb-14 text-center">
      <p className="text-bone-dim max-w-64 text-sm leading-relaxed text-pretty">
        La carte vient d’OpenStreetMap, qui reçoit ton adresse IP quand elle s’affiche.
      </p>
      <button
        type="button"
        disabled={!consent}
        onClick={() => saveConsent({ audience: consent?.audience ?? null, map: true })}
        className="font-editorial border-bone/15 bg-night/60 hover:border-flash hover:text-flash focus-visible:outline-flash min-h-11 cursor-pointer rounded-xl border px-5 text-[0.95rem] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Afficher la carte
      </button>
    </div>
  );
}

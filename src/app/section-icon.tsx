// Symboles des titres de la landing (version A « Trait d'aiguille » choisie par Lou) :
// contour en pointillé rose, détails en trait fin clair. Décoratifs, donc cachés aux lecteurs d'écran.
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

export function SectionIcon({ id }: { id: SectionId }) {
  const { outline, detail } = ICONS[id];
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="mt-[0.06em] size-[0.85em] shrink-0 overflow-visible"
    >
      <path d={outline} strokeWidth={1.3} strokeDasharray="1.9 1.9" className="stroke-flash" />
      <path d={detail} strokeWidth={1.1} className="stroke-bone" />
    </svg>
  );
}

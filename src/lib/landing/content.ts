// Contenu de la landing publique d'un studio, modifiable dans le dashboard (« Site public »)
// et stocké dans studio_sites.content. Chaque valeur à null s'affiche « à compléter ».
// Tout ce qui est ici est PUBLIC : jamais de donnée privée.

import type { Closure, Week } from "@/lib/landing/hours";
import type { Geo, TransitStop } from "@/lib/landing/transit";
import type { Photo } from "@/lib/landing/photo-path";
import {
  EMPTY_CONTEST,
  EMPTY_LEGAL,
  EMPTY_LEGAL_UPDATED,
  type Contest,
  type LegalUpdated,
  type LegalValues,
} from "@/lib/legal/fields";

export type Artist = {
  name: string | null;
  styles: string | null;
  bio: string | null;
  /** Identifiant Instagram sans @ ni lien, ex. "inky.tattoo". */
  instagram: string | null;
  /** Portrait. */
  photo: Photo | null;
};

export type OpeningHours = { days: string; hours: string | null };

export type LandingContent = {
  tagline: string | null;
  intro: string | null;
  /** Texte d'immersion, sous la présentation du haut de page. */
  immersion: string | null;
  about: { title: string | null; text: string | null; styles: string[] };
  flashs: {
    title: string | null;
    text: string | null;
    /** Texte du lien vers le profil Instagram du studio. */
    linkText: string | null;
    /** Précision affichée juste après le lien. */
    linkNote: string | null;
    closing: string | null;
  };
  /** La liste « On tatoue » vient de about.styles. */
  projects: { title: string | null; text: string | null };
  artists: Artist[];
  practical: {
    address: string | null;
    city: string | null;
    access: string | null;
    /** Ancien format en texte libre, affiché seulement si `week` n'est pas réglé. */
    hours: OpeningHours[];
    week: Week | null;
    closures: Closure[];
    /** Stations proches (pastilles de couleur sur la landing). */
    metro: TransitStop[];
    /** Position calculée par le serveur à partir de l'adresse (carte et itinéraires). */
    geo: Geo | null;
  };
  booking: {
    text: string | null;
    instagram: string | null;
    email: string | null;
    phone: string | null;
  };
  photos: { studio: Photo[]; flashs: Photo[]; tattoos: Photo[] };
  legal: LegalValues;
  legalUpdated: LegalUpdated;
  contest: Contest;
  /** Identifiant Google Analytics (G-…), chargé seulement après accord du visiteur. */
  gaId: string | null;
};

// Nom affiché si la base ne répond pas.
export const DEFAULT_STUDIO_NAME = "INKY TATTOO";

export const EMPTY_ARTIST: Artist = {
  name: null,
  styles: null,
  bio: null,
  instagram: null,
  photo: null,
};

export const EMPTY_PHOTOS: LandingContent["photos"] = { studio: [], flashs: [], tattoos: [] };

export const EMPTY_FLASHS: LandingContent["flashs"] = {
  title: null,
  text: null,
  linkText: null,
  linkNote: null,
  closing: null,
};

export const EMPTY_PROJECTS: LandingContent["projects"] = { title: null, text: null };

export const EMPTY_LANDING: LandingContent = {
  tagline: null,
  intro: null,
  immersion: null,
  about: { title: null, text: null, styles: [] },
  flashs: EMPTY_FLASHS,
  projects: EMPTY_PROJECTS,
  artists: [],
  practical: {
    address: null,
    city: null,
    access: null,
    hours: [],
    week: null,
    closures: [],
    metro: [],
    geo: null,
  },
  booking: { text: null, instagram: null, email: null, phone: null },
  photos: EMPTY_PHOTOS,
  legal: EMPTY_LEGAL,
  legalUpdated: EMPTY_LEGAL_UPDATED,
  contest: EMPTY_CONTEST,
  gaId: null,
};

export const INSTAGRAM_HANDLE = /^[A-Za-z0-9._]{1,30}$/;
export const PHONE = /^\+?[0-9 .()-]{6,20}$/;
const EMAIL = /^[^\s@<>"?]+@[^\s@<>"?]+\.[^\s@<>"?]+$/;

/** Lien Instagram seulement si l'identifiant est propre, sinon null. */
export function instagramUrl(handle: string | null | undefined): string | null {
  const h = handle?.trim().replace(/^@/, "");
  return h && INSTAGRAM_HANDLE.test(h) ? `https://www.instagram.com/${h}/` : null;
}

/** Lien qui ouvre directement la conversation Instagram (messagerie), pas le profil. */
export function instagramDmUrl(handle: string | null | undefined): string | null {
  const h = handle?.trim().replace(/^@/, "");
  return h && INSTAGRAM_HANDLE.test(h) ? `https://ig.me/m/${h}` : null;
}

export function mailtoUrl(email: string | null | undefined): string | null {
  const e = email?.trim();
  return e && EMAIL.test(e) ? `mailto:${e}` : null;
}

export function telUrl(phone: string | null | undefined): string | null {
  const p = phone?.trim();
  if (!p || !PHONE.test(p)) return null;
  return `tel:${p.replace(/[^0-9+]/g, "")}`;
}

// Photos du site public, rangées dans le bucket Supabase « site-photos » : <studio_id>/<uuid>.jpg

export const PHOTO_BUCKET = "site-photos";
export const PHOTO_PATH = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.jpg$/;
/** Sous la limite de 1 Mo des Server Actions (le navigateur réduit les photos avant l'envoi). */
export const PHOTO_MAX_BYTES = 950_000;

export type Photo = { path: string; alt: string | null; width: number; height: number };

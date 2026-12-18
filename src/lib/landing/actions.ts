"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireStudio } from "@/lib/auth/dal";
import { logError } from "@/lib/errors";
import { canEditSite } from "@/lib/roles";
import { landingSchema, nestedFieldErrors, type FormState } from "@/lib/validation";
import { geocodeAddress } from "@/lib/landing/geocode";
import { toLandingContent } from "@/lib/landing/data";
import type { LandingContent } from "@/lib/landing/content";
import { parisNow } from "@/lib/landing/hours";
import { PHOTO_BUCKET, PHOTO_MAX_BYTES, type Photo } from "@/lib/landing/photo-path";
import { nextLegalUpdated } from "@/lib/legal/pages";

const MAX_PAYLOAD = 60_000;

function photoPaths(c: LandingContent): string[] {
  const portraits = c.artists.flatMap((a) => (a.photo ? [a.photo] : []));
  return [...c.photos.studio, ...c.photos.flashs, ...c.photos.tattoos, ...portraits].map(
    (p) => p.path,
  );
}

const dimension = (v: FormDataEntryValue | null) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 && n <= 4000 ? n : null;
};

// Envoi d'une photo déjà réduite en JPEG par le navigateur. Elle n'apparaît sur le site
// qu'après « Enregistrer et publier ».
export async function uploadSitePhoto(
  formData: FormData,
): Promise<{ photo: Photo } | { error: string }> {
  const { current } = await requireStudio();
  if (!canEditSite(current.role)) return { error: "Ton rôle ne permet pas d'ajouter des photos." };

  const file = formData.get("file");
  const width = dimension(formData.get("width"));
  const height = dimension(formData.get("height"));
  if (!(file instanceof File) || !width || !height) return { error: "Photo illisible." };
  if (file.size === 0 || file.size > PHOTO_MAX_BYTES) return { error: "Photo trop lourde." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  // Signature JPEG : on ne se fie ni au nom ni au type annoncé.
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff)
    return { error: "Seules les photos JPEG sont acceptées." };

  const path = `${current.studioId}/${crypto.randomUUID()}.jpg`;
  const supabase = await createClient();
  const { error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .upload(path, bytes, { contentType: "image/jpeg", cacheControl: "31536000" });
  if (error) {
    console.error("[landing] envoi photo", error.message);
    return {
      error: /bucket not found/i.test(error.message)
        ? "L'envoi de photos n'est pas encore activé sur la base."
        : "Photo non envoyée. Réessaie dans un instant.",
    };
  }
  return { photo: { path, alt: null, width, height } };
}

export async function saveLanding(_prev: FormState, formData: FormData): Promise<FormState> {
  // Le studio vient du serveur ; le rôle est revérifié ici ET par les règles RLS.
  const { current } = await requireStudio();
  const attempt = (_prev.attempt ?? 0) + 1;
  if (!canEditSite(current.role)) {
    return {
      attempt,
      message: "Seuls les propriétaires et administrateurs peuvent modifier le site.",
    };
  }

  const raw = formData.get("content");
  if (typeof raw !== "string" || raw.length === 0 || raw.length > MAX_PAYLOAD) {
    return { attempt, message: "Contenu trop long ou vide. Raccourcis les textes et réessaie." };
  }
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { attempt, message: "Le formulaire n'a pas pu être lu. Recharge la page et réessaie." };
  }

  const parsed = landingSchema.safeParse(json);
  if (!parsed.success) {
    return {
      attempt,
      errors: nestedFieldErrors(parsed.error),
      message: "Certains champs sont à corriger.",
    };
  }

  const supabase = await createClient();

  // Contenu actuel : sert aux valeurs calculées par le serveur et au ménage des photos.
  const { data: previous, error: readError } = await supabase
    .from("studio_sites")
    .select("content")
    .eq("studio_id", current.studioId)
    .maybeSingle();
  if (readError) {
    logError("landing:read", readError);
    if (readError.code === "42P01" || readError.code === "PGRST205")
      return { attempt, message: "Le site public n'est pas encore activé sur la base." };
    return { attempt, message: "Modifications non enregistrées. Réessaie dans un instant." };
  }
  const before = toLandingContent(previous?.content);

  // Une photo doit venir du dossier de ce studio.
  const paths = photoPaths(parsed.data);
  if (paths.some((p) => !p.startsWith(`${current.studioId}/`)))
    return { attempt, message: "Une photo n'est pas valide. Retire-la et réessaie." };

  // Position de la carte : jamais prise du formulaire. Reprise telle quelle si l'adresse
  // n'a pas changé, sinon recalculée à partir de l'adresse publique.
  const content = {
    ...parsed.data,
    practical: { ...parsed.data.practical, geo: null as typeof parsed.data.practical.geo },
    legalUpdated: nextLegalUpdated(before, parsed.data, parisNow().dateKey),
  };
  const { address, city } = content.practical;
  if (address) {
    const old = before.practical;
    content.practical.geo =
      old.geo && old.address === address && old.city === city
        ? old.geo
        : await geocodeAddress(address, city);
  }

  const { error } = await supabase
    .from("studio_sites")
    .upsert({ studio_id: current.studioId, content }, { onConflict: "studio_id" });
  if (error) {
    logError("landing:save", error);
    if (error.code === "42501")
      return { attempt, message: "Ton rôle ne permet pas de modifier le site." };
    if (error.code === "42P01" || error.code === "PGRST205")
      return { attempt, message: "Le site public n'est pas encore activé sur la base." };
    return { attempt, message: "Modifications non enregistrées. Réessaie dans un instant." };
  }

  // Photos retirées : effacées du stockage. Un échec ne bloque pas l'enregistrement.
  const removed = photoPaths(before).filter(
    (p) => !paths.includes(p) && p.startsWith(`${current.studioId}/`),
  );
  if (removed.length) {
    const { error: removeError } = await supabase.storage.from(PHOTO_BUCKET).remove(removed);
    if (removeError) console.error("[landing] photos non effacées", removeError.message);
  }

  revalidatePath("/", "layout");
  revalidatePath("/dashboard/site");
  return { attempt, ok: true, message: "Site public mis à jour." };
}

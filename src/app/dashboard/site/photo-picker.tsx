"use client";

import { ImagePlus } from "lucide-react";
import { useId, useState } from "react";
import { Field } from "@/components/ui";
import { uploadSitePhoto } from "@/lib/landing/actions";
import { PHOTO_MAX_BYTES, type Photo } from "@/lib/landing/photo-path";
import { photoUrl } from "@/lib/landing/photos";

const MAX_SIDE = 1600;

// Réduit la photo et la convertit en JPEG dans le navigateur. La recopie dans un canvas retire
// aussi les données cachées du fichier (lieu de prise de vue, appareil).
async function prepare(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    for (const quality of [0.85, 0.75, 0.6, 0.45]) {
      const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", quality));
      if (blob && blob.size <= PHOTO_MAX_BYTES) return { blob, width, height };
    }
    throw new Error("poids");
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function send(file: File): Promise<{ photo: Photo } | { error: string }> {
  let ready: Awaited<ReturnType<typeof prepare>>;
  try {
    ready = await prepare(file);
  } catch {
    return { error: `« ${file.name} » n’a pas pu être lue. Essaie en JPEG ou PNG.` };
  }
  const data = new FormData();
  data.set("file", ready.blob, "photo.jpg");
  data.set("width", String(ready.width));
  data.set("height", String(ready.height));
  try {
    return await uploadSitePhoto(data);
  } catch {
    return { error: "Photo non envoyée. Vérifie ta connexion et réessaie." };
  }
}

const smallButton =
  "border-line hover:bg-wash inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40";

export function PhotoPicker({
  label,
  name,
  photos,
  max,
  error,
  onChange,
  onBusy,
}: {
  label: string;
  name: string;
  photos: Photo[];
  max: number;
  error?: string;
  /** Reçoit une fonction : plusieurs envois peuvent se terminer pendant qu'on modifie la liste. */
  onChange: (update: (photos: Photo[]) => Photo[]) => void;
  /** +1 au début d'un envoi, -1 à la fin : empêche d'enregistrer trop tôt. */
  onBusy: (delta: 1 | -1) => void;
}) {
  const inputId = useId();
  const [busy, setBusy] = useState(0);
  const [message, setMessage] = useState<string | null>(null);

  const add = async (files: File[]) => {
    const room = max - photos.length;
    const list = files.slice(0, room);
    setMessage(files.length > room ? `${max} photo${max > 1 ? "s" : ""} maximum.` : null);
    if (!list.length) return;
    setBusy(list.length);
    onBusy(1);
    for (const file of list) {
      const result = await send(file);
      if ("photo" in result) onChange((all) => [...all, result.photo].slice(0, max));
      else setMessage(result.error);
      setBusy((n) => n - 1);
    }
    onBusy(-1);
  };

  const move = (i: number) =>
    onChange((all) => {
      const next = [...all];
      [next[i - 1], next[i]] = [next[i], next[i - 1]];
      return next;
    });

  return (
    <div className="grid gap-3">
      <p className="font-medium">{label}</p>
      {photos.map((p, i) => (
        <div key={p.path} className="flex items-start gap-3">
          {/* Aperçu : petite image déjà réduite, inutile de passer par l'optimiseur. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoUrl(p.path)}
            alt=""
            className="border-line size-20 shrink-0 rounded-lg border object-cover"
          />
          <div className="grid min-w-0 flex-1 gap-2">
            <Field
              label="Description de la photo (pour les lecteurs d’écran)"
              name={`${name}.${i}.alt`}
              maxLength={160}
              value={p.alt ?? ""}
              onChange={(e) => {
                const alt = e.target.value;
                onChange((all) => all.map((x) => (x.path === p.path ? { ...x, alt } : x)));
              }}
            />
            <div className="flex flex-wrap gap-2">
              {max > 1 && (
                <button
                  type="button"
                  className={smallButton}
                  disabled={i === 0}
                  onClick={() => move(i)}
                >
                  Monter
                </button>
              )}
              <button
                type="button"
                className={`${smallButton} text-danger`}
                onClick={() => onChange((all) => all.filter((x) => x.path !== p.path))}
              >
                Retirer
              </button>
            </div>
          </div>
        </div>
      ))}
      {photos.length < max && (
        <div>
          <label
            htmlFor={inputId}
            className={`${smallButton} focus-within:outline-violet cursor-pointer focus-within:outline-2 ${busy ? "pointer-events-none opacity-40" : ""}`}
          >
            <ImagePlus aria-hidden size={16} />
            {busy ? `Envoi… (${busy})` : max > 1 ? "Ajouter des photos" : "Ajouter une photo"}
            <input
              id={inputId}
              type="file"
              accept="image/*"
              multiple={max > 1}
              disabled={busy > 0}
              className="sr-only"
              onChange={(e) => {
                const files = [...(e.target.files ?? [])];
                e.target.value = "";
                void add(files);
              }}
            />
          </label>
        </div>
      )}
      <p aria-live="polite" className="text-danger text-xs empty:hidden">
        {message ?? error}
      </p>
    </div>
  );
}

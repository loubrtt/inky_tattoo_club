import Image from "next/image";
import type { Photo } from "@/lib/landing/photo-path";
import { photoUrl } from "@/lib/landing/photos";

// Photos en bande qu'on fait glisser sur le côté. Rien ne s'affiche sans photo.
export function PhotoStrip({ photos, label }: { photos: Photo[]; label: string }) {
  if (!photos.length) return null;
  return (
    <ul
      aria-label={label}
      tabIndex={0}
      className="focus-visible:outline-flash -mx-5 mt-12 flex snap-x snap-proximity [scrollbar-width:thin] gap-3 overflow-x-auto px-5 pb-3 focus-visible:outline-2 sm:-mx-10 sm:px-10"
    >
      {photos.map((p) => (
        <li key={p.path} className="shrink-0 snap-center">
          <Image
            src={photoUrl(p.path)}
            alt={p.alt ?? ""}
            width={p.width}
            height={p.height}
            sizes="(max-width: 767px) 80vw, 30rem"
            className="border-bone/12 h-72 w-auto max-w-[82vw] rounded-xl border object-cover md:h-96"
          />
        </li>
      ))}
    </ul>
  );
}

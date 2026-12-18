import { publicEnv } from "@/lib/env";
import { PHOTO_BUCKET } from "@/lib/landing/photo-path";

export function photoUrl(path: string): string {
  return `${publicEnv.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${PHOTO_BUCKET}/${path}`;
}

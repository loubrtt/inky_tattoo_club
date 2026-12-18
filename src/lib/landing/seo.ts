import type { LandingContent } from "@/lib/landing/content";

/** « 75009 Paris » ou « 75009 » -> « Paris 9 » ; « 69001 Lyon » -> « Lyon » ; sinon null. */
export function placeName(city: string | null): string | null {
  if (!city) return null;
  const paris = /\b750(0[1-9]|1\d|20)\b/.exec(city);
  if (paris) return `Paris ${Number(paris[1])}`;
  return city.replace(/\b\d{5}\b/g, "").replace(/^[\s,]+|[\s,]+$/g, "") || null;
}

export function seoTitle(studioName: string, content: LandingContent): string {
  const place = placeName(content.practical.city);
  return `${studioName}, studio de tatouage${place ? ` à ${place}` : ""}`;
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Description pour les moteurs, faite des infos du dashboard : phrases entières, 160 signes maximum. */
export function seoDescription(studioName: string, content: LandingContent): string {
  const { about, practical } = content;
  const styles = about.styles.slice(0, 3).map(lowerFirst).join(", ");
  const stations = [...new Set(practical.metro.map((m) => m.station))].slice(0, 2).join(" ou ");
  const parts = [
    styles && `${styles.charAt(0).toUpperCase()}${styles.slice(1)}.`,
    practical.address && `${practical.address}${stations ? `, métro ${stations}` : ""}.`,
  ];
  let text = `${seoTitle(studioName, content)}.`;
  for (const part of parts) if (part && text.length + 1 + part.length <= 160) text += ` ${part}`;
  return text;
}

// Choix des visiteurs sur les cookies, gardé 6 mois dans le cookie inky_consent.
// Format : "v1.a1.m0" (a = audience, m = carte ; 1 = accepté, 0 = refusé, x = jamais demandé).

export const CONSENT_COOKIE = "inky_consent";
export const CONSENT_MAX_AGE = 60 * 60 * 24 * 182;

/** null = pas encore choisi. */
export type Consent = { audience: boolean | null; map: boolean | null };
export const NO_CONSENT: Consent = { audience: null, map: null };

const read = (c: string) => (c === "1" ? true : c === "0" ? false : null);
const write = (v: boolean | null) => (v === null ? "x" : v ? "1" : "0");

export function parseConsent(value: string | null | undefined): Consent {
  const m = /^v1\.a([01x])\.m([01x])$/.exec(value ?? "");
  return m ? { audience: read(m[1]), map: read(m[2]) } : NO_CONSENT;
}

export function serializeConsent(c: Consent): string {
  return `v1.a${write(c.audience)}.m${write(c.map)}`;
}

/** Valeur brute du cookie dans document.cookie, "" si absent. */
export function consentFromCookies(cookies: string): string {
  for (const part of cookies.split("; "))
    if (part.startsWith(`${CONSENT_COOKIE}=`)) return part.slice(CONSENT_COOKIE.length + 1);
  return "";
}

/** Noms des cookies Google Analytics à effacer quand l'accord est retiré. */
export function analyticsCookies(cookies: string): string[] {
  return cookies
    .split("; ")
    .map((c) => c.split("=")[0])
    .filter((n) => n === "_ga" || n.startsWith("_ga_"));
}

export const GA_ID = /^G-[A-Z0-9]{4,20}$/;

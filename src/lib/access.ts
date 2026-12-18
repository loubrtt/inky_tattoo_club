import { LEGAL_PAGES } from "@/lib/legal/pages";

// Dossiers de src/app qui demandent une connexion. Une adresse inconnue n'y est pas : elle doit
// répondre « 404 » (et non renvoyer vers la connexion), sinon les moteurs s'y perdent.
// tests/access.test.ts échoue si une nouvelle page n'est classée ni privée ni publique.
export const PRIVATE_PATHS = ["/dashboard", "/sans-studio", "/nouveau-mot-de-passe"] as const;

export const PUBLIC_PATHS = [
  "/",
  "/connexion",
  "/mot-de-passe-oublie",
  "/auth/confirm",
  ...LEGAL_PAGES.map((p) => `/${p.slug}`),
];

export function needsLogin(pathname: string): boolean {
  return PRIVATE_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

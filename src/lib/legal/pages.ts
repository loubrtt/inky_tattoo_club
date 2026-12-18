import type { LandingContent } from "@/lib/landing/content";
import {
  CONTEST_FIELDS,
  LEGAL_FIELDS,
  LEGAL_PAGE_IDS,
  type LegalPageId,
  type LegalUpdated,
} from "@/lib/legal/fields";
import { CONCOURS } from "@/lib/legal/texts/concours";
import { CONDITIONS } from "@/lib/legal/texts/conditions";
import { CONFIDENTIALITE } from "@/lib/legal/texts/confidentialite";
import { COOKIES } from "@/lib/legal/texts/cookies";
import { MENTIONS } from "@/lib/legal/texts/mentions";

export type LegalPage = {
  id: LegalPageId;
  slug: string;
  title: string;
  /** Libellé du lien de bas de page. */
  link: string;
  text: string;
  /** Date du texte lui-même : à changer quand on modifie le fichier de texte. */
  textDate: string;
};

export const LEGAL_PAGES: readonly LegalPage[] = [
  {
    id: "mentions",
    slug: "mentions-legales",
    title: "Mentions légales",
    link: "Mentions légales",
    text: MENTIONS,
    textDate: "2026-12-12",
  },
  {
    id: "confidentialite",
    slug: "politique-de-confidentialite",
    title: "Politique de confidentialité",
    link: "Politique de confidentialité",
    text: CONFIDENTIALITE,
    textDate: "2026-12-18",
  },
  {
    id: "cookies",
    slug: "gestion-des-cookies",
    title: "Gestion des cookies",
    link: "Gestion des cookies",
    text: COOKIES,
    textDate: "2026-12-18",
  },
  {
    id: "conditions",
    slug: "conditions-de-prestation",
    title: "Conditions générales de prestation et de réservation",
    link: "Conditions de prestation",
    text: CONDITIONS,
    textDate: "2026-12-12",
  },
  {
    id: "concours",
    slug: "reglement-concours",
    title: "INKY GIVEAWAY RULES",
    link: "Règlement des concours",
    text: CONCOURS,
    textDate: "2026-12-12",
  },
];

/** Pages visibles : le règlement des concours seulement quand il est activé dans le dashboard. */
export function visiblePages(content: LandingContent): LegalPage[] {
  return LEGAL_PAGES.filter((p) => p.id !== "concours" || content.contest.enabled);
}

export type Block =
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "p"; text: string }
  | { type: "ul" | "lines"; items: string[] };

/** Texte balisé -> blocs. Les lignes « - » et « | » qui se suivent forment un seul bloc. */
export function parseLegal(text: string): Block[] {
  const blocks: Block[] = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    if (line.startsWith("### ")) blocks.push({ type: "h3", text: line.slice(4) });
    else if (line.startsWith("## ")) blocks.push({ type: "h2", text: line.slice(3) });
    else if (line.startsWith("- ") || line.startsWith("| ")) {
      const type = line[0] === "-" ? "ul" : "lines";
      const last = blocks[blocks.length - 1];
      if (last?.type === type) last.items.push(line.slice(2));
      else blocks.push({ type, items: [line.slice(2)] });
    } else blocks.push({ type: "p", text: line });
  }
  return blocks;
}

/** Valeur et libellé de chaque {{champ}} utilisable dans les textes. */
export function legalTokens(
  content: LandingContent,
): Record<string, { label: string; value: string | null }> {
  const { practical, booking, legal, contest } = content;
  const tokens: Record<string, { label: string; value: string | null }> = {
    address: {
      label: "adresse",
      value: practical.address
        ? [practical.address, practical.city].filter(Boolean).join(", ")
        : null,
    },
    email: { label: "e-mail", value: booking.email },
    instagram: {
      label: "Instagram",
      value: booking.instagram ? `@${booking.instagram.replace(/^@/, "")}` : null,
    },
    claimDays: { label: "délai de réponse", value: contest.claimDays },
  };
  // Libellé court sur la page : sans les précisions du formulaire (parenthèses, deux-points).
  for (const f of LEGAL_FIELDS)
    tokens[f.key] = { label: f.label.replace(/\s*[(:].*$/, ""), value: legal[f.key] };
  return tokens;
}

export function tokensIn(text: string): string[] {
  return [...new Set([...text.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]))];
}

// Tout ce qui peut faire changer une page depuis le dashboard, sous forme comparable.
function fingerprint(page: LegalPage, content: LandingContent): string {
  const tokens = legalTokens(content);
  const values = tokensIn(page.text).map((t) => tokens[t]?.value ?? null);
  const sheet = page.id === "concours" ? CONTEST_FIELDS.map((f) => content.contest[f.key]) : [];
  return JSON.stringify([values, sheet]);
}

/** Dates à enregistrer : aujourd'hui pour les pages dont une info a changé, sinon inchangées. */
export function nextLegalUpdated(
  before: LandingContent,
  after: LandingContent,
  today: string,
): LegalUpdated {
  const changed = LEGAL_PAGES.filter((p) => fingerprint(p, before) !== fingerprint(p, after));
  return Object.fromEntries(
    LEGAL_PAGE_IDS.map((id) => [
      id,
      changed.some((p) => p.id === id) ? today : before.legalUpdated[id],
    ]),
  ) as LegalUpdated;
}

/** Date affichée : la plus récente entre le texte et les infos du dashboard. */
export function pageDate(page: LegalPage, content: LandingContent): string {
  const saved = content.legalUpdated[page.id];
  return saved && saved > page.textDate ? saved : page.textDate;
}

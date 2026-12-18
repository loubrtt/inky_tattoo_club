import { describe, expect, it } from "vitest";
import { EMPTY_LANDING, type LandingContent } from "@/lib/landing/content";
import {
  LEGAL_PAGES,
  legalTokens,
  nextLegalUpdated,
  pageDate,
  parseLegal,
  tokensIn,
  visiblePages,
} from "@/lib/legal/pages";
import { landingSchema } from "@/lib/validation";

const withLegal = (legal: Partial<LandingContent["legal"]>): LandingContent => ({
  ...EMPTY_LANDING,
  legal: { ...EMPTY_LANDING.legal, ...legal },
});

describe("pages légales", () => {
  it("n'utilise que des champs connus et ne laisse aucun crochet du document", () => {
    const known = Object.keys(legalTokens(EMPTY_LANDING));
    for (const page of LEGAL_PAGES) {
      for (const token of tokensIn(page.text)) expect(known).toContain(token);
      expect(page.text).not.toMatch(/\[|À COMPLÉTER/);
    }
  });
  it("regroupe les listes et les lignes d'adresse", () => {
    expect(parseLegal("## A\ntexte\n- un\n- deux\n\n| x\n| y")).toEqual([
      { type: "h2", text: "A" },
      { type: "p", text: "texte" },
      { type: "ul", items: ["un", "deux"] },
      { type: "lines", items: ["x", "y"] },
    ]);
  });
  it("cache le règlement des concours tant qu'il n'est pas activé", () => {
    expect(visiblePages(EMPTY_LANDING).map((p) => p.id)).not.toContain("concours");
    const on = { ...EMPTY_LANDING, contest: { ...EMPTY_LANDING.contest, enabled: true } };
    expect(visiblePages(on).map((p) => p.id)).toContain("concours");
  });
  it("date seulement les pages dont une info a changé", () => {
    const after = withLegal({ siret: "12345678901234" });
    const updated = nextLegalUpdated(EMPTY_LANDING, after, "2027-01-05");
    expect(updated.mentions).toBe("2027-01-05");
    expect(updated.conditions).toBe("2027-01-05");
    expect(updated.confidentialite).toBeNull();
    expect(updated.cookies).toBeNull();
    const mentions = LEGAL_PAGES[0];
    expect(pageDate(mentions, EMPTY_LANDING)).toBe(mentions.textDate);
    expect(pageDate(mentions, { ...after, legalUpdated: updated })).toBe("2027-01-05");
  });
});

describe("landingSchema : pages légales, concours, photos, audience", () => {
  const id = "00000000-0000-4000-8000-000000000000";
  const photo = { path: `${id}/${id}.jpg`, alt: "", width: 800, height: 600 };
  const parse = (patch: object) => landingSchema.safeParse({ ...EMPTY_LANDING, ...patch }).success;

  it("relit le contenu vide à l'identique", () => {
    expect(landingSchema.parse(EMPTY_LANDING)).toEqual(EMPTY_LANDING);
  });
  it("vérifie le SIRET, le lien du concours et l'identifiant Analytics", () => {
    expect(parse({ legal: { siret: "123 456 789 01234" } })).toBe(true);
    expect(parse({ legal: { siret: "123" } })).toBe(false);
    expect(parse({ contest: { enabled: true, postUrl: "https://www.instagram.com/p/x/" } })).toBe(
      true,
    );
    expect(parse({ contest: { postUrl: "javascript:alert(1)" } })).toBe(false);
    expect(parse({ contest: { claimDays: "sept" } })).toBe(false);
    expect(parse({ gaId: "G-ABC1234567" })).toBe(true);
    expect(parse({ gaId: "G-');alert(1)//" })).toBe(false);
  });
  it("n'accepte que des chemins de photo attendus", () => {
    const photos = { studio: [], flashs: [photo], tattoos: [] };
    expect(parse({ photos })).toBe(true);
    expect(parse({ photos: { ...photos, flashs: [{ ...photo, path: "../x.jpg" }] } })).toBe(false);
    expect(parse({ photos: { ...photos, studio: Array(9).fill(photo) } })).toBe(false);
  });
});

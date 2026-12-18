import { describe, expect, it } from "vitest";
import { EMPTY_LANDING, type LandingContent } from "@/lib/landing/content";
import { placeName, seoDescription, seoTitle } from "@/lib/landing/seo";

describe("titre et description pour les moteurs", () => {
  it.each([
    ["75009 Paris", "Paris 9"],
    ["75009", "Paris 9"],
    ["75020 Paris", "Paris 20"],
    ["69001 Lyon", "Lyon"],
    ["12345", null],
    [null, null],
  ])("lieu de %j", (city, expected) => {
    expect(placeName(city)).toBe(expected);
  });
  it("reste correct sans aucune info", () => {
    expect(seoTitle("INKY", EMPTY_LANDING)).toBe("INKY, studio de tatouage");
    expect(seoDescription("INKY", EMPTY_LANDING)).toBe("INKY, studio de tatouage.");
  });
  it("tient en 160 signes, sans phrase coupée", () => {
    const content: LandingContent = {
      ...EMPTY_LANDING,
      about: { ...EMPTY_LANDING.about, styles: ["Dessins personnalisés", "Flashs"] },
      practical: {
        ...EMPTY_LANDING.practical,
        address: "4, Avenue Trudaine",
        city: "75009 Paris",
        metro: [{ line: "2", station: "Anvers" }],
      },
    };
    expect(seoDescription("INKY", content)).toBe(
      "INKY, studio de tatouage à Paris 9. Dessins personnalisés, flashs. 4, Avenue Trudaine, métro Anvers.",
    );
    content.about.styles = ["x".repeat(150)];
    expect(seoDescription("INKY", content).length).toBeLessThanOrEqual(160);
  });
});

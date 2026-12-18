import { describe, expect, it } from "vitest";
import {
  analyticsCookies,
  consentFromCookies,
  NO_CONSENT,
  parseConsent,
  serializeConsent,
} from "@/lib/consent";

describe("consentement aux cookies", () => {
  it.each([
    { audience: true, map: false },
    { audience: null, map: true },
    { audience: false, map: null },
  ])("relit ce qui a été enregistré : %j", (c) => {
    expect(parseConsent(serializeConsent(c))).toEqual(c);
  });
  it.each([null, "", "v1", "v2.a1.m1", "v1.a1.m1;x"])("ignore la valeur %j", (v) => {
    expect(parseConsent(v)).toEqual(NO_CONSENT);
  });
  it("trouve le bon cookie et ceux de Google Analytics", () => {
    const all = "x_inky_consent=no; inky_consent=v1.a1.m0; _ga=1; _ga_ABC=2; _gab=3";
    expect(consentFromCookies(all)).toBe("v1.a1.m0");
    expect(consentFromCookies("")).toBe("");
    expect(analyticsCookies(all)).toEqual(["_ga", "_ga_ABC"]);
  });
});

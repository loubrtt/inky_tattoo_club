import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { needsLogin, PUBLIC_PATHS } from "@/lib/access";

// Adresses des pages et routes de src/app, sans les groupes « (…) ».
const routes = readdirSync("src/app", { recursive: true, encoding: "utf8" })
  .filter((f) => /(^|\/)(page\.tsx|route\.ts)$/.test(f))
  .map((f) => `/${f.split("/").slice(0, -1).join("/")}`.replace(/\/\([^)]+\)/g, "") || "/");

describe("accès aux pages", () => {
  it("classe chaque page en privée ou publique", () => {
    expect(routes.length).toBeGreaterThan(10);
    for (const route of routes) {
      if (route === "/[slug]") continue; // pages légales, listées dans PUBLIC_PATHS
      expect(needsLogin(route) || PUBLIC_PATHS.includes(route), route).toBe(true);
    }
  });
  it("protège tout le dashboard et laisse passer le reste", () => {
    expect(needsLogin("/dashboard")).toBe(true);
    expect(needsLogin("/dashboard/projets/1")).toBe(true);
    expect(PUBLIC_PATHS.some(needsLogin)).toBe(false);
    expect(needsLogin("/nimporte")).toBe(false);
    expect(needsLogin("/dashboardx")).toBe(false);
  });
});

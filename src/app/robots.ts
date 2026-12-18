import type { MetadataRoute } from "next";

// Les moteurs peuvent tout lire ; seules l'accueil et les pages légales demandent à être
// référencées (metadata robots), le reste de l'appli garde « noindex » (src/app/layout.tsx).
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" } };
}

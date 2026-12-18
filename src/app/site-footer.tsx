import Link from "next/link";
import { instagramUrl, type LandingContent } from "@/lib/landing/content";
import { visiblePages } from "@/lib/legal/pages";
import { Fill } from "./fill";
import { NeedleRule } from "./needle-rule";

// Bas de page : ordre et libellés du document maître.
const FOOTER_LINKS = [
  { id: "studio", label: "Le studio" },
  { id: "artistes", label: "Les artistes" },
  { id: "flashs", label: "Les flashs" },
  { id: "infos", label: "Infos pratiques" },
  { id: "rendez-vous", label: "Rendez-vous" },
] as const;

const label = "font-label text-[11px] tracking-[0.18em] uppercase";
const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-flash";

// Bas de page commun à la landing et aux pages légales. home : "" sur la landing, "/" ailleurs.
export function SiteFooter({
  studioName,
  content,
  team,
  home = "",
}: {
  studioName: string;
  content: LandingContent;
  team: { href: string; text: string };
  home?: "" | "/";
}) {
  const { artists, practical, booking } = content;
  // Footer : Instagram du studio, puis ceux des artistes (sans doublon).
  const instagramLinks = [
    { handle: booking.instagram, name: null as string | null },
    ...artists.map((a) => ({ handle: a.instagram, name: a.name })),
  ]
    .map((x) => {
      const href = instagramUrl(x.handle);
      const clean = x.handle?.trim().replace(/^@/, "");
      return href && clean ? { href, handle: `@${clean}`, name: x.name } : null;
    })
    .filter((x): x is { href: string; handle: string; name: string | null } => x !== null)
    .filter((x, i, list) => list.findIndex((y) => y.href === x.href) === i);

  return (
    <footer data-snap-end className="relative px-5 pt-20 pb-32 sm:px-10 md:pb-12 lg:pt-28">
      <NeedleRule variant="footer" />
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <p className="font-editorial text-4xl">{studioName}</p>
          <address className="text-bone-dim mt-4 grid gap-1 not-italic">
            <span>
              <Fill value={practical.address} todo="adresse" />
            </span>
            <span>
              <Fill value={practical.city} todo="code postal et ville" />
            </span>
          </address>
        </div>
        <nav aria-label="Pied de page">
          <h2 className={`${label} text-bone-dim mb-3`}>Navigation</h2>
          <ul className="grid gap-1">
            {FOOTER_LINKS.map((s) => (
              <li key={s.id}>
                <a
                  href={`${home}#${s.id}`}
                  className={`text-bone-dim hover:text-bone inline-flex min-h-10 items-center transition-colors duration-150 ${focusRing}`}
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="grid content-start gap-1">
          {/* Instagram du studio puis des artistes, tels que réglés dans Site public. */}
          {instagramLinks.length > 0 && (
            <h2 className={`${label} text-bone-dim mb-3`}>Suivre INKY</h2>
          )}
          {instagramLinks.length > 0 && (
            <ul className="mb-4 grid gap-1" aria-label="Instagram">
              {instagramLinks.map((ig) => (
                <li key={ig.href}>
                  <a
                    href={ig.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`font-editorial decoration-bone/30 hover:text-flash hover:decoration-flash inline-flex min-h-10 items-baseline gap-2 underline decoration-1 underline-offset-4 transition-colors duration-150 ${focusRing}`}
                  >
                    {ig.handle}
                    {ig.name && (
                      <span className="text-bone-dim text-sm no-underline">{ig.name}</span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <Link
            href={team.href}
            className={`text-bone-dim hover:text-bone inline-flex min-h-10 items-center transition-colors duration-150 ${focusRing}`}
          >
            {team.text}
          </Link>
        </div>
      </div>
      <nav aria-label="Informations légales" className="mx-auto mt-14 max-w-6xl">
        <h2 className={`${label} text-bone-dim mb-3`}>Informations légales</h2>
        <ul className="flex flex-wrap gap-x-7 gap-y-1">
          {visiblePages(content).map((p) => (
            <li key={p.id}>
              <Link
                href={`/${p.slug}`}
                className={`text-bone-dim hover:text-bone inline-flex min-h-10 items-center transition-colors duration-150 ${focusRing}`}
              >
                {p.link}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <p className="text-bone-dim mx-auto mt-14 max-w-6xl text-sm">
        © {new Date().getFullYear()} {studioName} — Tous droits réservés.
      </p>
    </footer>
  );
}

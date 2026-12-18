import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getCurrentUser } from "@/lib/auth/dal";
import type { LandingContent } from "@/lib/landing/content";
import { getPublicLanding } from "@/lib/landing/data";
import { CONTEST_FIELDS } from "@/lib/legal/fields";
import { legalTokens, pageDate, parseLegal, visiblePages } from "@/lib/legal/pages";
import { Analytics, ConsentBanner, ConsentSettings } from "../../consent";
import { Todo } from "../../fill";
import { landingFonts } from "../../landing-fonts";
import { SiteFooter } from "../../site-footer";

const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "UTC" });

// Pages légales publiques : une seule route, adresses fixes listées dans src/lib/legal/pages.ts.
async function load(slug: string) {
  const { studioName, content } = await getPublicLanding();
  const page = visiblePages(content).find((p) => p.slug === slug);
  if (!page) notFound();
  return { studioName, content, page };
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { studioName, page } = await load((await params).slug);
  return {
    title: { absolute: `${page.title} · ${studioName}` },
    description: page.title,
    robots: { index: true, follow: true },
  };
}

const link = "hover:text-flash underline decoration-1 underline-offset-4 break-words";

// Remplace les {{champs}} par leur valeur (ou « à compléter ») et rend les adresses cliquables.
function rich(text: string, tokens: ReturnType<typeof legalTokens>): ReactNode[] {
  return text.split(/(\{\{\w+\}\}|https:\/\/[^\s)]+)/g).map((part, i) => {
    if (part.startsWith("https://"))
      return (
        <a key={i} href={part} target="_blank" rel="noopener noreferrer" className={link}>
          {part}
        </a>
      );
    const name = /^\{\{(\w+)\}\}$/.exec(part)?.[1];
    if (!name) return part;
    const token = tokens[name];
    if (!token?.value) return <Todo key={i}>{token?.label ?? name}</Todo>;
    if (name === "email")
      return (
        <a key={i} href={`mailto:${token.value}`} className={link}>
          {token.value}
        </a>
      );
    return (
      <span key={i} className="whitespace-pre-line">
        {token.value}
      </span>
    );
  });
}

function ContestSheet({ contest }: { contest: LandingContent["contest"] }) {
  return (
    <section aria-labelledby="fiche-concours">
      <h2 id="fiche-concours" className="font-editorial text-bone mt-14 text-2xl sm:text-3xl">
        Le concours en cours
      </h2>
      <dl className="mt-5">
        {CONTEST_FIELDS.filter((f) => f.key !== "claimDays").map((f) => {
          const value = contest[f.key];
          return (
            <div
              key={f.key}
              className="border-bone/12 grid gap-1 border-b py-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-6"
            >
              <dt>{f.label.replace(" (lien https)", "")}</dt>
              <dd className="text-bone whitespace-pre-line">
                {!value ? (
                  <Todo>information</Todo>
                ) : f.key === "postUrl" ? (
                  <a href={value} target="_blank" rel="noopener noreferrer" className={link}>
                    Voir la publication
                  </a>
                ) : (
                  value
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

export default async function LegalPage({ params }: PageProps<"/[slug]">) {
  const { studioName, content, page } = await load((await params).slug);
  const user = await getCurrentUser();
  const team = user
    ? { href: "/dashboard", text: "Accéder à mon espace" }
    : { href: "/connexion", text: "Espace équipe" };
  const tokens = legalTokens(content);
  const offer = { hasAudience: Boolean(content.gaId), hasMap: Boolean(content.practical.geo) };
  const date = pageDate(page, content);

  return (
    <div
      className={`${landingFonts} landing bg-night text-bone flex flex-1 flex-col overflow-x-clip text-base`}
    >
      <header className="px-5 py-6 sm:px-10">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/"
            className="font-editorial hover:text-flash focus-visible:outline-flash inline-flex min-h-10 items-center text-lg font-bold tracking-wide transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            {studioName}
          </Link>
        </div>
      </header>
      <main className="flex-1 px-5 pt-10 pb-28 sm:px-10">
        <article className="text-bone-dim mx-auto max-w-3xl leading-relaxed">
          <h1 className="font-editorial text-bone text-4xl leading-tight text-balance break-words sm:text-6xl">
            {page.title}
          </h1>
          <p className="mt-5">
            Dernière mise à jour :{" "}
            <time dateTime={date}>{dateFormat.format(new Date(`${date}T00:00:00Z`))}</time>
          </p>
          {page.id === "cookies" && <ConsentSettings {...offer} />}
          {page.id === "concours" && <ContestSheet contest={content.contest} />}
          {parseLegal(page.text).map((b, i) => {
            if (b.type === "h2")
              return (
                <h2
                  key={i}
                  className="font-editorial text-bone mt-14 text-2xl break-words sm:text-3xl"
                >
                  {b.text}
                </h2>
              );
            if (b.type === "h3")
              return (
                <h3 key={i} className="text-bone mt-8 text-lg font-semibold">
                  {b.text}
                </h3>
              );
            if (b.type === "p")
              return (
                <p key={i} className="mt-4 text-pretty">
                  {rich(b.text, tokens)}
                </p>
              );
            return (
              <ul
                key={i}
                className={`mt-4 grid gap-1.5 ${b.type === "ul" ? "marker:text-flash list-disc pl-5" : ""}`}
              >
                {b.items.map((item, j) => (
                  <li key={j}>{rich(item, tokens)}</li>
                ))}
              </ul>
            );
          })}
        </article>
      </main>
      <SiteFooter studioName={studioName} content={content} team={team} home="/" />
      {page.id !== "cookies" && <ConsentBanner {...offer} />}
      <Analytics gaId={content.gaId} />
    </div>
  );
}

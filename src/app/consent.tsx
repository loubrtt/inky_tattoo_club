"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  analyticsCookies,
  CONSENT_COOKIE,
  CONSENT_MAX_AGE,
  consentFromCookies,
  GA_ID,
  parseConsent,
  serializeConsent,
  type Consent,
} from "@/lib/consent";

const CHANGE = "inky-consent";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGE, onChange);
  // Choix fait dans un autre onglet : relu au retour sur celui-ci.
  window.addEventListener("focus", onChange);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("focus", onChange);
  };
};

/** Choix du visiteur, ou null pendant le rendu serveur. */
export function useConsent(): Consent | null {
  const raw = useSyncExternalStore(
    subscribe,
    () => consentFromCookies(document.cookie),
    () => null,
  );
  return raw === null ? null : parseConsent(raw);
}

export function saveConsent(next: Consent) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${serializeConsent(next)}; Path=/; Max-Age=${CONSENT_MAX_AGE}; SameSite=Lax${secure}`;
  window.dispatchEvent(new Event(CHANGE));

  // Accord retiré : on recharge sans Google Analytics, dont les cookies sont effacés (voir Analytics).
  if (!next.audience && window.gtag) window.location.reload();
}

function clearAnalyticsCookies() {
  const parts = window.location.hostname.split(".");
  const domains = ["", ...parts.map((_, i) => `; Domain=.${parts.slice(i).join(".")}`)];
  for (const name of analyticsCookies(document.cookie))
    for (const domain of domains) document.cookie = `${name}=; Path=/; Max-Age=0${domain}`;
}

/** Événement de mesure d'audience ; ne fait rien sans accord. */
export function track(event: string) {
  window.gtag?.("event", event);
}

// Google Analytics : rien n'est chargé ni envoyé à Google avant l'accord.
export function Analytics({ gaId }: { gaId: string | null }) {
  const audience = useConsent()?.audience;
  const allowed = audience === true;
  useEffect(() => {
    // Effacés au chargement suivant : Google Analytics réécrit ses cookies en quittant la page.
    if (audience === false && !window.gtag) clearAnalyticsCookies();
  }, [audience]);
  useEffect(() => {
    if (!allowed || !gaId || !GA_ID.test(gaId) || window.gtag) return;
    window.dataLayer = window.dataLayer ?? [];
    window.gtag = function gtag() {
      // gtag.js attend l'objet « arguments », pas un tableau.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", gaId, {
      cookie_expires: 60 * 60 * 24 * 390, // 13 mois maximum, sans prolongation
      cookie_update: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
    document.head.appendChild(script);
  }, [allowed, gaId]);
  return null;
}

// Trois boutons identiques : refuser est aussi simple qu'accepter.
const button =
  "font-editorial border-bone/15 bg-night/60 hover:border-flash hover:text-flash focus-visible:outline-flash min-h-11 cursor-pointer rounded-xl border px-4 text-[0.95rem] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2";

function Choice({
  title,
  text,
  checked,
  onChange,
}: {
  title: string;
  text: string;
  checked: boolean;
  onChange?: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 items-start gap-3 py-1.5">
      <input
        type="checkbox"
        checked={checked}
        disabled={!onChange}
        onChange={(e) => onChange?.(e.target.checked)}
        className="accent-flash mt-1 size-4 shrink-0"
      />
      <span>
        <b className="font-editorial text-bone block text-base">{title}</b>
        <span className="text-bone-dim text-sm">{text}</span>
      </span>
    </label>
  );
}

type Offer = { hasAudience: boolean; hasMap: boolean };

function Choices({
  hasAudience,
  hasMap,
  initial,
  onSave,
}: Offer & { initial: Consent; onSave: (c: Consent) => void }) {
  const [audience, setAudience] = useState(initial.audience === true);
  const [map, setMap] = useState(initial.map === true);
  return (
    <div className="grid gap-1.5">
      <Choice title="Essentiels" text="Font marcher le site. Toujours actifs." checked />
      {hasAudience && (
        <Choice
          title="Mesure d’audience"
          text="Google Analytics, pour savoir comment le site est visité."
          checked={audience}
          onChange={setAudience}
        />
      )}
      {hasMap && (
        <Choice
          title="Carte"
          text="OpenStreetMap, pour afficher le plan d’accès."
          checked={map}
          onChange={setMap}
        />
      )}
      <button
        type="button"
        className={`${button} mt-2 justify-self-start`}
        onClick={() =>
          onSave({
            audience: hasAudience ? audience : initial.audience,
            map: hasMap ? map : initial.map,
          })
        }
      >
        Enregistrer mes choix
      </button>
    </div>
  );
}

// Fenêtre de consentement : affichée tant qu'une catégorie proposée n'a pas reçu de réponse.
export function ConsentBanner({ hasAudience, hasMap }: Offer) {
  const consent = useConsent();
  const [custom, setCustom] = useState(false);
  if (!consent) return null;
  const pending = (hasAudience && consent.audience === null) || (hasMap && consent.map === null);
  if (!pending) return null;
  const all = (v: boolean) =>
    saveConsent({ audience: hasAudience ? v : consent.audience, map: hasMap ? v : consent.map });

  return (
    <section
      aria-labelledby="cookies-titre"
      className="border-bone/12 bg-night-raised/95 text-bone fixed inset-x-3 bottom-[calc(5.75rem+env(safe-area-inset-bottom,0px))] z-[45] max-h-[70svh] overflow-y-auto rounded-[22px] border p-5 text-sm backdrop-blur-md md:right-auto md:bottom-6 md:left-6 md:w-[26rem]"
    >
      <h2 id="cookies-titre" className="font-editorial text-2xl">
        Cookies
      </h2>
      <p className="text-bone-dim mt-2 leading-relaxed text-pretty">
        Les essentiels font marcher le site. Le reste attend ton accord, et tu peux changer d’avis
        quand tu veux.{" "}
        <Link href="/gestion-des-cookies" className="hover:text-flash underline underline-offset-4">
          En savoir plus
        </Link>
      </p>
      {custom && (
        <div className="mt-4">
          <Choices
            hasAudience={hasAudience}
            hasMap={hasMap}
            initial={consent}
            onSave={saveConsent}
          />
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={button} onClick={() => all(true)}>
          Tout accepter
        </button>
        <button type="button" className={button} onClick={() => all(false)}>
          Tout refuser
        </button>
        {!custom && (
          <button type="button" className={button} onClick={() => setCustom(true)}>
            Personnaliser
          </button>
        )}
      </div>
    </section>
  );
}

// Réglages sur la page « Gestion des cookies », modifiables à tout moment.
export function ConsentSettings(offer: Offer) {
  const consent = useConsent();
  const [saved, setSaved] = useState(false);
  return (
    <section
      aria-labelledby="choix-titre"
      className="border-bone/12 bg-night-raised/60 my-12 min-h-64 rounded-[22px] border p-5 sm:p-7"
    >
      <h2 id="choix-titre" className="font-editorial mb-4 text-2xl">
        Tes choix
      </h2>
      {consent && (
        <Choices
          key={serializeConsent(consent)}
          {...offer}
          initial={consent}
          onSave={(c) => {
            saveConsent(c);
            setSaved(true);
          }}
        />
      )}
      <p aria-live="polite" className="text-flash mt-3 min-h-5 text-sm">
        {saved ? "Choix enregistrés." : ""}
      </p>
    </section>
  );
}

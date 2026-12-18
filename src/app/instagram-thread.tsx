"use client";

import { useState } from "react";
import { track } from "./consent";

const HEART =
  "M12 21s-7.5-4.6-10-9.3C.3 8.4 2 4.5 5.7 4.1 8.2 3.8 10 5.3 12 7.4c2-2.1 3.8-3.6 6.3-3.3 3.7.4 5.4 4.3 3.7 7.6C19.5 16.4 12 21 12 21z";

const MAX_MESSAGE = 1000;

// Section Rendez-vous (version B choisie par Lou) : aperçu d'une conversation Instagram, puis
// un vrai champ. Instagram ne permet pas de préremplir un message : on le copie, la messagerie
// s'ouvre et il reste à le coller. Rien n'est envoyé ni enregistré par le site.
export function InstagramThread({ handle, href }: { handle: string; href: string }) {
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const text = message.trim();

  // Le lien s'ouvre normalement ; la copie part dans le même clic (exigé par les navigateurs).
  const copy = () => {
    if (!text) return;
    if (!navigator.clipboard) {
      setStatus("failed");
      return;
    }
    navigator.clipboard.writeText(text).then(
      () => {
        setStatus("copied");
        track("message_copie");
      },
      () => setStatus("failed"),
    );
  };

  return (
    <div className="border-bone/12 bg-night-raised/60 grid min-w-0 gap-2.5 rounded-[22px] border p-4 backdrop-blur-md sm:p-5">
      <div className="border-bone/12 flex items-center gap-3 border-b pb-3">
        <span
          aria-hidden
          className="text-flash grid size-9 shrink-0 place-items-center rounded-full bg-[#050405]"
        >
          <svg viewBox="0 0 24 24" className="size-4">
            <path fill="currentColor" d={HEART} />
          </svg>
        </span>
        <span className="min-w-0">
          <b className="font-editorial block truncate font-bold">{handle}</b>
          <small className="font-editorial text-bone-dim block italic">
            Instagram · message privé
          </small>
        </span>
      </div>
      {/* Exemple de conversation, décoratif. */}
      <p
        aria-hidden
        className="bg-flash text-night max-w-[85%] justify-self-end rounded-[18px] rounded-br-md px-3.5 py-2.5 leading-snug"
      >
        Hello ! Je peux t’envoyer une idée de tatouage ?
      </p>
      <p
        aria-hidden
        className="max-w-[85%] justify-self-start rounded-[18px] rounded-bl-md bg-[#262127] px-3.5 py-2.5 leading-snug"
      >
        Avec plaisir ! Envoie-moi ton idée, en précisant la taille et l’emplacement souhaités.
      </p>
      <div className="border-bone/15 focus-within:border-flash mt-1.5 grid gap-1.5 rounded-xl border p-1.5 transition-colors duration-200">
        <textarea
          aria-label="Ton message pour Instagram"
          aria-describedby="dm-aide"
          placeholder="Écris ton message…"
          rows={3}
          maxLength={MAX_MESSAGE}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            setStatus("idle");
          }}
          className="placeholder:font-editorial placeholder:text-bone-dim w-full resize-none bg-transparent px-2.5 py-1.5 text-base leading-snug outline-none placeholder:italic"
        />
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={copy}
          className="font-editorial hover:text-flash focus-visible:outline-flash inline-flex min-h-11 items-center justify-self-end rounded-lg bg-[#262127] px-3.5 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Ouvrir Instagram
        </a>
      </div>
      <p
        id="dm-aide"
        aria-live="polite"
        className={`text-sm ${status === "copied" ? "text-flash" : "text-bone-dim"}`}
      >
        {status === "copied"
          ? "Message copié : colle-le dans la conversation."
          : status === "failed"
            ? "La copie n’a pas marché : sélectionne ton message et copie-le à la main."
            : "Ton message est copié à l’ouverture d’Instagram, il te reste à le coller."}
      </p>
    </div>
  );
}

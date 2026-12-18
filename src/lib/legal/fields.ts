// Champs des pages légales et du règlement de concours, remplis dans le dashboard (Site public).
// Module sans dépendance : utilisé par la validation, le formulaire et les pages publiques.

export const LEGAL_FIELDS = [
  { key: "owner", label: "Nom du responsable", max: 80, rows: 1 },
  { key: "siret", label: "SIRET (14 chiffres)", max: 20, rows: 1 },
  { key: "phone", label: "Téléphone (affiché dans les mentions légales)", max: 20, rows: 1 },
  {
    key: "retentionLeads",
    label: "Durée de conservation des demandes sans suite",
    max: 200,
    rows: 1,
  },
  {
    key: "retentionLogs",
    label: "Durée de conservation des données techniques et journaux",
    max: 200,
    rows: 1,
  },
  {
    key: "retentionHealth",
    label: "Durée et modalités de conservation des données de santé",
    max: 300,
    rows: 2,
  },
  { key: "deposit", label: "Acompte : demandé ou non, montant, paiement", max: 600, rows: 3 },
  { key: "cancelNotice", label: "Délai de prévenance pour annuler ou reporter", max: 200, rows: 1 },
  { key: "lateTolerance", label: "Retard toléré", max: 200, rows: 1 },
  { key: "agePolicy", label: "Politique d’âge (majeurs, mineurs)", max: 600, rows: 2 },
  { key: "companions", label: "Accompagnateurs", max: 300, rows: 2 },
  { key: "paymentMethods", label: "Moyens de paiement acceptés", max: 300, rows: 1 },
  {
    key: "mediator",
    label: "Médiateur de la consommation (nom et coordonnées)",
    max: 400,
    rows: 2,
  },
] as const;
export type LegalKey = (typeof LEGAL_FIELDS)[number]["key"];

// Fiche propre à chaque concours (libellés du document maître), affichée dans cet ordre.
export const CONTEST_FIELDS = [
  { key: "name", label: "Nom du concours", max: 120, rows: 1 },
  { key: "network", label: "Réseau social", max: 80, rows: 1 },
  { key: "postUrl", label: "Publication officielle (lien https)", max: 300, rows: 1 },
  { key: "startsAt", label: "Date et heure de début", max: 80, rows: 1 },
  { key: "endsAt", label: "Date et heure de clôture", max: 80, rows: 1 },
  { key: "entryRules", label: "Conditions particulières de participation", max: 800, rows: 2 },
  { key: "winners", label: "Nombre de gagnants", max: 40, rows: 1 },
  { key: "method", label: "Méthode de désignation", max: 300, rows: 1 },
  { key: "resultsAt", label: "Date d’annonce des résultats", max: 80, rows: 1 },
  { key: "prize", label: "Description du ou des lots", max: 800, rows: 2 },
  { key: "prizeValue", label: "Valeur indicative du lot", max: 80, rows: 1 },
  { key: "prizeTerms", label: "Conditions d’utilisation du lot", max: 800, rows: 2 },
  { key: "claimBy", label: "Date limite de réclamation du lot", max: 80, rows: 1 },
  { key: "extra", label: "Conditions particulières éventuelles", max: 800, rows: 2 },
  { key: "claimDays", label: "Délai de réponse du gagnant, en jours", max: 3, rows: 1 },
] as const;
export type ContestKey = (typeof CONTEST_FIELDS)[number]["key"];

export const LEGAL_PAGE_IDS = [
  "mentions",
  "confidentialite",
  "cookies",
  "conditions",
  "concours",
] as const;
export type LegalPageId = (typeof LEGAL_PAGE_IDS)[number];

export type LegalValues = Record<LegalKey, string | null>;
export type Contest = { enabled: boolean } & Record<ContestKey, string | null>;
/** Dernière modification des infos de chaque page ("yyyy-MM-dd"), posée par le serveur. */
export type LegalUpdated = Record<LegalPageId, string | null>;

const nulls = <K extends string>(keys: readonly K[]) =>
  Object.fromEntries(keys.map((k) => [k, null])) as Record<K, null>;

export const EMPTY_LEGAL: LegalValues = nulls(LEGAL_FIELDS.map((f) => f.key));
export const EMPTY_CONTEST: Contest = {
  enabled: false,
  ...nulls(CONTEST_FIELDS.map((f) => f.key)),
};
export const EMPTY_LEGAL_UPDATED: LegalUpdated = nulls(LEGAL_PAGE_IDS);

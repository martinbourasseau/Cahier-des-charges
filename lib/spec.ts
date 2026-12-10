// Single source of truth for the questions Lucie answers.
// Amounts live in lib/prices.ts (server only) so they never reach her browser.

export type Tag = "inclus" | "option" | "recommande" | "evolution" | "surdim";

export type Option = {
  id: string;
  label: string;
  desc?: string;
  priceNote?: string; // non-monetary note such as "Sur devis"
  tag?: Tag;
};

type Base = { id: string; label: string; help?: string; showIf?: (a: Answers) => boolean };

export type Question =
  | (Base & { kind: "single"; options: Option[] })
  | (Base & { kind: "multi"; options: Option[] })
  | (Base & { kind: "text" | "textarea" | "date"; placeholder?: string })
  | (Base & { kind: "included"; items: { label: string; desc?: string }[] });

export type Group = { id: string; title: string; intro?: string; questions: Question[]; showIf?: (a: Answers) => boolean; tone?: "warn" };
export type Section = { id: string; nav: string; title: string; intro: string; groups: Group[] };

export type Answers = Record<string, string | string[]>;

import { AGENT_SECTION, HUB_SECTION, agentOn, defaultsFor, hubOn } from "./sections-agent-hub";


export const SECTIONS: Section[] = [
  {
    id: "structure",
    nav: "Alterinno",
    title: "Votre structure et vos outils",
    intro: "Quelques repères pour dimensionner les deux projets au plus juste. Une réponse approximative suffit.",
    groups: [
      {
        id: "contact",
        title: "Contact",
        questions: [
          { id: "contact_nom", kind: "text", label: "Votre nom et votre rôle", placeholder: "Lucie, dirigeante" },
          { id: "contact_email", kind: "text", label: "Votre adresse e-mail", placeholder: "lucie@alterinno.fr" },
        ],
      },
      {
        id: "volumes",
        title: "Volumes",
        questions: [
          {
            id: "nb_clients", kind: "single", label: "Combien de clients accompagnez-vous en même temps ?",
            options: [
              { id: "lt20", label: "Moins de 20" }, { id: "20-50", label: "20 à 50" }, { id: "50-150", label: "50 à 150" },
              { id: "150-500", label: "150 à 500" }, { id: "gt500", label: "Plus de 500" },
            ],
          },
          {
            id: "nb_nouveaux", kind: "single", label: "Combien de nouveaux clients par mois, environ ?",
            help: "Sert à dimensionner l'agent IA.",
            options: [
              { id: "lt5", label: "Moins de 5" }, { id: "5-15", label: "5 à 15" }, { id: "15-40", label: "15 à 40" }, { id: "gt40", label: "Plus de 40" },
            ],
          },
          {
            id: "nb_internes", kind: "single", label: "Combien de personnes de l'équipe utiliseront la plateforme ?",
            options: [
              { id: "1", label: "Moi seule" }, { id: "2-3", label: "2 à 3" }, { id: "4-10", label: "4 à 10" }, { id: "gt10", label: "Plus de 10" },
            ],
          },
          {
            id: "volume_docs", kind: "single", label: "Combien de documents par client, en moyenne ?",
            options: [{ id: "lt5", label: "Moins de 5" }, { id: "5-15", label: "5 à 15" }, { id: "gt15", label: "Plus de 15" }],
          },
        ],
      },
      {
        id: "outils",
        title: "Vos outils actuels",
        questions: [
          {
            id: "compte_google", kind: "single", label: "Quel type de compte Google utilisez-vous ?",
            help: "Google Workspace : une adresse à votre nom de domaine (ex. @alterinno.fr), avec un abonnement Google.",
            options: [
              { id: "workspace", label: "Google Workspace" }, { id: "gmail", label: "Gmail personnel" }, { id: "nsp", label: "Je ne sais pas" },
            ],
          },
          {
            id: "crm_outil", kind: "single", label: "Où est tenue votre base clients aujourd'hui ?",
            options: [
              { id: "sheets", label: "Google Sheets" }, { id: "autre", label: "Un autre outil" }, { id: "nsp", label: "Je ne sais pas" },
            ],
          },
          {
            id: "crm_details", kind: "textarea", label: "Décrivez votre base clients",
            help: "Un ou plusieurs fichiers ? Les principales colonnes ? Le nom de l'outil s'il ne s'agit pas de Google Sheets.",
            placeholder: "Un fichier avec une ligne par client : nom, prénom, e-mail, téléphone, type d'accompagnement, dates…",
          },
          {
            id: "outil_client", kind: "textarea", label: "Quel outil vos clients utilisent-ils aujourd'hui pour retrouver leurs documents ?",
            help: "Nom de l'outil, lien éventuel. Le Client Hub reprendra ses habitudes.",
          },
          { id: "a_conserver", kind: "textarea", label: "Qu'est-ce qui doit absolument être conservé de cet outil ?" },
          {
            id: "contraintes", kind: "multi", label: "Quelles contraintes s'appliquent à vos documents ?",
            help: "Cochez tout ce qui vous concerne : cela oriente la façon de classer et de conserver les documents.",
            options: [
              { id: "qualiopi", label: "Certification Qualiopi (preuves à conserver)" },
              { id: "financements", label: "Financements CPF, OPCO ou France Travail (pièces spécifiques)" },
              { id: "conservation", label: "Durées de conservation à respecter" },
              { id: "consentement", label: "Consentement explicite des clients" },
              { id: "aucune", label: "Aucune contrainte particulière" },
              { id: "nsp", label: "Je ne sais pas" },
            ],
          },
        ],
      },
    ],
  },

  AGENT_SECTION,
  HUB_SECTION,
  {
    id: "suivi",
    nav: "Hébergement",
    title: "Hébergement, maintenance et prise en main",
    intro: "Les frais mensuels sont séparés en deux : les abonnements techniques, payés aux fournisseurs, et la maintenance, qui reste facultative.",
    groups: [
      {
        id: "hosting",
        title: "Hébergement",
        questions: [
          {
            id: "hebergement", kind: "single", label: "Quelle formule d'hébergement ?",
            help: "Google est déjà payé par Alterinno : les documents n'ajoutent aucun frais de stockage.",
            options: [
              { id: "minimale", label: "Minimale", tag: "recommande", desc: "Retenue en rendez-vous. Sauvegarde de la base vers votre Google Drive." },
              { id: "economique", label: "Économique", desc: "Sauvegardes gérées par le fournisseur et plus de capacité, si les volumes augmentent." },
            ],
          },
          {
            id: "comptes", kind: "single", label: "À quel nom ouvrir les comptes techniques ?",
            options: [
              { id: "alterinno", label: "Au nom d'Alterinno", tag: "recommande", desc: "Vous restez propriétaire de vos données." },
              { id: "prestataire", label: "Au nom du prestataire, refacturés" },
              { id: "discuter", label: "À discuter" },
            ],
          },
        ],
      },
      {
        id: "maint",
        title: "Maintenance",
        questions: [
          {
            id: "maintenance", kind: "single", label: "Quel suivi après la mise en ligne ?",
            options: [
              { id: "sans", label: "Sans contrat", priceNote: "Au temps passé", desc: "Interventions ponctuelles sur demande." },
              { id: "essentielle", label: "Essentielle", desc: "Mises à jour de sécurité, surveillance, contrôle des sauvegardes, corrections." },
            ],
          },
          {
            id: "prise_en_main", kind: "multi", label: "Comment souhaitez-vous être formée ?",
            options: [
              { id: "session", label: "Une session de prise en main", tag: "inclus" },
              { id: "guide", label: "Un guide écrit", tag: "inclus" },
              { id: "videos", label: "Des vidéos courtes", priceNote: "Sur devis", tag: "evolution" },
              { id: "consultants", label: "Une session pour les consultants", priceNote: "Sur devis", tag: "evolution" },
            ],
          },
        ],
      },
    ],
  },

  {
    id: "planning",
    nav: "Planning",
    title: "Planning et priorités",
    intro: "Dernière étape. Vos réponses me permettent de préparer un devis définitif et un calendrier.",
    groups: [
      {
        id: "quand",
        title: "Calendrier",
        questions: [
          {
            id: "ordre", kind: "single", label: "Dans quel ordre lancer les projets ?",
            options: [
              { id: "ensemble", label: "Les deux ensemble", tag: "recommande", desc: "Environ 3 à 4 semaines, circuit complet dès la mise en service." },
              { id: "agent", label: "L'agent d'abord, le Hub ensuite" },
              { id: "hub", label: "Le Hub d'abord, l'agent ensuite" },
            ],
          },
          {
            id: "demarrage", kind: "single", label: "Quand souhaitez-vous démarrer ?",
            options: [
              { id: "asap", label: "Dès que possible" }, { id: "mois", label: "Dans le mois" },
              { id: "trimestre", label: "Au prochain trimestre" }, { id: "date", label: "À une date précise" },
            ],
          },
          { id: "date_souhaitee", kind: "date", label: "Date souhaitée", showIf: (a) => a.demarrage === "date" },
        ],
      },
      {
        id: "recette",
        title: "Validation et transmission",
        questions: [
          { id: "validateur", kind: "text", label: "Qui valide les choix et les livraisons de votre côté ?", placeholder: "Lucie seule, ou avec…" },
          {
            id: "mode_recette", kind: "single", label: "Comment tester avant la mise en ligne ?",
            options: [
              { id: "ensemble", label: "Une séance de test ensemble, puis corrections", tag: "recommande" },
              { id: "seule", label: "Je teste seule pendant une semaine et je fais un retour" },
              { id: "deux", label: "Les deux" },
            ],
          },
          {
            id: "fichiers", kind: "multi", label: "Que pouvez-vous me transmettre ?",
            help: "Ce sont eux qui permettent de fixer le devis définitif de l'agent.",
            options: [
              { id: "modeles_bilan", label: "Les modèles du bilan de compétences" },
              { id: "modeles_formation", label: "Les modèles de formation" },
              { id: "modeles_accomp", label: "Les modèles d'accompagnement d'entreprise" },
              { id: "sheets", label: "Un exemple de votre base Google Sheets (données anonymisées)" },
              { id: "captures", label: "Des captures de votre outil client actuel" },
              { id: "logo", label: "Le logo et la charte graphique" },
            ],
          },
          {
            id: "fichiers_mode", kind: "single", label: "Comment me les transmettre ?",
            options: [
              { id: "drive", label: "Par un dossier Google Drive partagé", tag: "recommande" },
              { id: "mail", label: "Par e-mail" },
              { id: "rdv", label: "Lors d'un prochain rendez-vous" },
            ],
          },
        ],
      },
      {
        id: "libre",
        title: "En vos mots",
        questions: [
          { id: "priorites", kind: "textarea", label: "Qu'est-ce qui compte le plus pour vous dans ces deux projets ?" },
          { id: "idees", kind: "textarea", label: "Une idée, un besoin ou un outil que ce questionnaire n'a pas couvert ?" },
          { id: "questions", kind: "textarea", label: "Vos questions" },
        ],
      },
    ],
  },
];

export const DEFAULTS: Answers = {
  ...defaultsFor(SECTIONS),
  agent_version: "integre",
  hub_choice: "oui",
  hebergement: "minimale",
  nommage: "standard",
  rangement: "categorie",
  declenchement: "auto",
  categorie_source: "ajout",
  validation: "toujours",
  domaine: "espace",
};

export function isVisible(a: Answers, x: { showIf?: (a: Answers) => boolean }) {
  return !x.showIf || x.showIf(a);
}

export function allQuestions() {
  return SECTIONS.flatMap((s) => s.groups.flatMap((g) => g.questions.map((q) => ({ s, g, q }))));
}

export type Totals = {
  agent: number;
  hub: number;
  hubBase: number;
  hubOptions: number;
  oneOff: number;
  onQuote: string[];
  monthly: string;
  maintenance: string;
  warnings: string[];
};

export type Prices = { agent: Record<string, number>; hubBase: number; hubFeatures: Record<string, number> };
const NO_PRICES: Prices = { agent: {}, hubBase: 0, hubFeatures: {} };

// Without prices (in the browser) the amounts are 0; the server passes lib/prices.ts.
export function computeTotals(a: Answers, prices: Prices = NO_PRICES): Totals {
  const agent = agentOn(a) ? prices.agent[a.agent_version as string] ?? 0 : 0;
  const hubBase = hubOn(a) ? prices.hubBase : 0;
  const hubOptions = hubOptionKeys(a).reduce((s, k) => s + (prices.hubFeatures[k] ?? 0), 0);
  const onQuote: string[] = [];
  for (const { g, q } of allQuestions()) {
    if (!isVisible(a, g) || !isVisible(a, q)) continue;
    if (q.kind !== "multi" && q.kind !== "single") continue;
    const v = a[q.id];
    const ids = Array.isArray(v) ? v : v ? [v] : [];
    for (const o of q.options) if (ids.includes(o.id) && o.tag === "evolution") onQuote.push(o.label);
  }
  const warnings: string[] = [];
  if (a.agent_version === "integre" && !hubOn(a)) warnings.push("L'agent intégré suppose le Client Hub : sans lui, la version autonome suffit.");
  const tank = selectedWith(a, (o) => o.tag === "surdim").length;
  if (tank) warnings.push(`${tank} fonction${tank > 1 ? "s" : ""} « surdimensionnée${tank > 1 ? "s" : ""} » cochée${tank > 1 ? "s" : ""} : à discuter ensemble.`);
  const anything = agentOn(a) || hubOn(a);
  const monthly = !anything ? "—" : a.hebergement === "economique" ? "≈ 45 à 55 $" : "≈ 20 à 25 $";
  const maintenance = a.maintenance === "essentielle" ? "50 à 90 € HT" : a.maintenance === "sans" ? "Au temps passé" : "—";
  return { agent, hub: hubBase + hubOptions, hubBase, hubOptions, oneOff: agent + hubBase + hubOptions, onQuote, monthly, maintenance, warnings };
}

// Options ticked in visible questions that match a predicate.
export function selectedWith(a: Answers, pred: (o: Option) => boolean): (Option & { qid: string })[] {
  const out: (Option & { qid: string })[] = [];
  for (const { g, q } of allQuestions()) {
    if (!isVisible(a, g) || !isVisible(a, q)) continue;
    if (q.kind !== "multi" && q.kind !== "single") continue;
    const v = a[q.id];
    const ids = Array.isArray(v) ? v : v ? [v] : [];
    for (const o of q.options) if (ids.includes(o.id) && pred(o)) out.push({ ...o, qid: q.id });
  }
  return out;
}

const HUB_QIDS = new Set(HUB_SECTION.groups.flatMap((g) => g.questions.map((q) => q.id)));

// Priced Client Hub features currently ticked, keyed "question.option".
export function hubOptionKeys(a: Answers): string[] {
  if (!hubOn(a)) return [];
  return selectedWith(a, (o) => o.tag === "option").filter((o) => HUB_QIDS.has(o.qid)).map((o) => `${o.qid}.${o.id}`);
}

export function hubOptionTotal(): number {
  return HUB_SECTION.groups.flatMap((g) => g.questions).reduce((n, q) => n + (q.kind === "multi" || q.kind === "single" ? q.options.filter((o) => o.tag === "option").length : 0), 0);
}

export function answerLabel(q: Question, v: string | string[] | undefined): string {
  if (v === undefined || v === "" || (Array.isArray(v) && !v.length)) return "";
  if (q.kind === "single" || q.kind === "multi") {
    const ids = Array.isArray(v) ? v : [v];
    return q.options.filter((o) => ids.includes(o.id)).map((o) => o.label).join(", ");
  }
  return Array.isArray(v) ? v.join(", ") : v;
}

export const eur = (n: number) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(n) + " €";

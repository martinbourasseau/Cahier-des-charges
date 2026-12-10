// Single source of truth: the questions Lucie answers, their options and indicative prices.
// Prices are HT (excl. VAT) estimates from the meeting report, not a quote.

export type Tag = "inclus" | "recommande" | "evolution" | "surdim";

export type Option = {
  id: string;
  label: string;
  desc?: string;
  price?: number; // one-off, € HT
  priceNote?: string; // shown instead of / next to the price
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

const has = (a: Answers, q: string, v: string) => {
  const x = a[q];
  return Array.isArray(x) ? x.includes(v) : x === v;
};
const agentOn = (a: Answers) => !!a.agent_version && a.agent_version !== "non";
const hubOn = (a: Answers) => a.hub_choice === "oui";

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
            help: "Sert à estimer le coût d'usage de l'IA, qui reste de quelques dollars par mois.",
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

  {
    id: "agent",
    nav: "Agent IA",
    title: "Agent IA : création client et documents",
    intro: "À chaque nouveau client ajouté à votre base, l'agent identifie sa catégorie, remplit vos modèles et range les documents. Il n'invente jamais une information manquante : il la signale.",
    groups: [
      {
        id: "agent_v",
        title: "Version de l'agent",
        questions: [
          {
            id: "agent_version", kind: "single", label: "Quelle version souhaitez-vous ?",
            options: [
              { id: "autonome", label: "Autonome", price: 1200, desc: "Une interface web réservée à vous. Les documents sont rangés dans Google Drive." },
              { id: "integre", label: "Intégrée au Client Hub", price: 1500, tag: "recommande", desc: "Les documents apparaissent directement dans l'espace du client et dans le vôtre." },
              { id: "non", label: "Pas pour l'instant", price: 0 },
            ],
          },
        ],
      },
      {
        id: "agent_inclus",
        title: "Inclus dans les deux versions",
        showIf: agentOn,
        questions: [
          {
            id: "agent_socle", kind: "included", label: "",
            items: [
              { label: "Interface web privée", desc: "Connexion avec votre compte Google, accessible à vous seule." },
              { label: "Vos modèles, à votre main", desc: "Déposer, remplacer ou retirer un modèle, catégorie par catégorie." },
              { label: "Connexion à Google Sheets et Google Drive", desc: "Lecture de votre base, création d'un dossier par client." },
              { label: "Trois circuits indépendants", desc: "Bilan de compétences, formation, accompagnement d'entreprise." },
              { label: "Signalement des informations manquantes", desc: "Liste dans l'interface et e-mail récapitulatif." },
              { label: "Historique et relance", desc: "Voir ce qui a été généré, relancer après avoir complété la base." },
              { label: "Mise en service et prise en main", desc: "Tests sur des cas réels et guide d'utilisation." },
            ],
          },
        ],
      },
      {
        id: "agent_cat",
        title: "Catégories et documents",
        showIf: agentOn,
        questions: [
          {
            id: "agent_categories", kind: "multi", label: "Quelles catégories l'agent doit-il traiter ?",
            options: [
              { id: "bilan", label: "Bilan de compétences", tag: "inclus" },
              { id: "formation", label: "Formation", tag: "inclus" },
              { id: "accompagnement", label: "Accompagnement d'entreprise", tag: "inclus" },
              { id: "autre", label: "Une autre catégorie", priceNote: "Sur devis", tag: "evolution" },
            ],
          },
          { id: "docs_bilan", kind: "textarea", label: "Documents à générer pour un bilan de compétences", placeholder: "Listez les documents, un par ligne", showIf: (a) => has(a, "agent_categories", "bilan") },
          { id: "docs_formation", kind: "textarea", label: "Documents à générer pour une formation", placeholder: "Listez les documents, un par ligne", showIf: (a) => has(a, "agent_categories", "formation") },
          { id: "docs_accompagnement", kind: "textarea", label: "Documents à générer pour un accompagnement d'entreprise", placeholder: "Listez les documents, un par ligne", showIf: (a) => has(a, "agent_categories", "accompagnement") },
          { id: "docs_autre", kind: "textarea", label: "Quelle autre catégorie, et quels documents ?", showIf: (a) => has(a, "agent_categories", "autre") },
          {
            id: "format_modeles", kind: "single", label: "Sous quel format sont vos modèles aujourd'hui ?",
            options: [
              { id: "gdocs", label: "Google Docs" }, { id: "word", label: "Word" }, { id: "pdf", label: "PDF (à refaire en modèle modifiable)" },
              { id: "mix", label: "Un mélange" }, { id: "aucun", label: "Pas encore de modèles" },
            ],
          },
          {
            id: "format_sortie", kind: "multi", label: "Sous quel format voulez-vous les documents générés ?",
            options: [
              { id: "gdocs", label: "Google Docs, modifiable", tag: "inclus" },
              { id: "pdf", label: "PDF", tag: "inclus" },
              { id: "word", label: "Word (.docx)", tag: "inclus" },
            ],
          },
          {
            id: "nommage", kind: "single", label: "Comment nommer les fichiers ?",
            options: [
              { id: "standard", label: "NOM Prénom, type de document, date", tag: "recommande" },
              { id: "perso", label: "Mon propre format (à préciser en commentaire)" },
              { id: "egal", label: "Peu importe" },
            ],
          },
        ],
      },
      {
        id: "agent_trigger",
        title: "Déclenchement",
        showIf: agentOn,
        questions: [
          {
            id: "declenchement", kind: "single", label: "Quand l'agent doit-il se lancer ?",
            options: [
              { id: "auto", label: "Dès qu'une ligne est ajoutée dans la base", tag: "recommande" },
              { id: "case", label: "Quand je coche une case « Générer » dans la base" },
              { id: "bouton", label: "Depuis un bouton dans l'interface de l'agent" },
            ],
          },
          {
            id: "categorie_source", kind: "single", label: "Comment l'agent connaît-il la catégorie du client ?",
            options: [
              { id: "colonne", label: "Une colonne de ma base l'indique déjà" },
              { id: "ajout", label: "On ajoute une colonne avec une liste déroulante", tag: "recommande" },
              { id: "ia", label: "L'IA la déduit, et je confirme en cas de doute" },
            ],
          },
        ],
      },
      {
        id: "agent_valid",
        title: "Contrôle et validation",
        showIf: agentOn,
        questions: [
          {
            id: "validation", kind: "single", label: "Voulez-vous relire les documents avant qu'ils soient utilisés ?",
            options: [
              { id: "toujours", label: "Oui, je valide chaque document", tag: "recommande" },
              { id: "manque", label: "Seulement quand une information manque" },
              { id: "jamais", label: "Non, publication directe" },
            ],
          },
          {
            id: "signalement", kind: "multi", label: "Comment être prévenue d'une information manquante ?",
            options: [
              { id: "interface", label: "Dans l'interface de l'agent", tag: "inclus" },
              { id: "email", label: "Par e-mail récapitulatif", tag: "inclus" },
              { id: "surlignage", label: "Champ vide surligné dans le document", tag: "inclus" },
              { id: "rappel", label: "Rappel automatique si rien n'est complété sous quelques jours", priceNote: "Sur devis", tag: "evolution" },
            ],
          },
        ],
      },
      {
        id: "agent_plus",
        title: "Options supplémentaires de l'agent",
        intro: "Non comprises dans le prix de l'agent. Cochez celles qui vous intéressent : elles seront chiffrées à part.",
        showIf: agentOn,
        questions: [
          {
            id: "agent_options", kind: "multi", label: "Qu'aimeriez-vous ajouter, maintenant ou plus tard ?",
            options: [
              { id: "envoi_client", label: "Envoi automatique des documents au client par e-mail", priceNote: "Sur devis", tag: "evolution" },
              { id: "signature", label: "Signature électronique des documents", priceNote: "Sur devis + abonnement", tag: "evolution" },
              { id: "retroactif", label: "Génération pour les clients déjà existants", priceNote: "Sur devis", tag: "evolution" },
              { id: "formulaire", label: "Fiche client créée depuis un formulaire en ligne (Google Forms)", priceNote: "Sur devis", tag: "evolution" },
              { id: "agenda", label: "Création automatique d'un rendez-vous dans Google Agenda", priceNote: "Sur devis", tag: "evolution" },
              { id: "echeances", label: "Rappels d'échéances (fin de formation, suivi à 6 mois…)", priceNote: "Sur devis", tag: "evolution" },
              { id: "resume", label: "Résumé IA du dossier d'un client", priceNote: "Sur devis", tag: "evolution" },
              { id: "second_user", label: "Accès à l'interface pour une seconde personne", priceNote: "Sur devis", tag: "evolution" },
              { id: "refonte_modeles", label: "Harmonisation ou refonte de vos modèles", priceNote: "Sur devis", tag: "evolution" },
            ],
          },
        ],
      },
    ],
  },

  {
    id: "hub",
    nav: "Client Hub",
    title: "Client Hub : l'espace privé de vos clients",
    intro: "Un seul site : chaque client voit son espace, vous administrez l'ensemble. Le prototype est livré en 3 semaines maximum. Le socle est fixe ; chaque option retirée fait baisser le prix.",
    groups: [
      {
        id: "hub_v",
        title: "Votre choix",
        questions: [
          {
            id: "hub_choice", kind: "single", label: "Souhaitez-vous le Client Hub ?",
            options: [
              { id: "oui", label: "Oui, le prototype", price: 5000, desc: "Socle à environ 5 000 € HT, plus les options que vous gardez ci-dessous." },
              { id: "non", label: "Pas pour l'instant", price: 0 },
            ],
          },
        ],
      },
      {
        id: "hub_socle",
        title: "Le socle, toujours inclus",
        showIf: hubOn,
        questions: [
          {
            id: "hub_socle_items", kind: "included", label: "",
            items: [
              { label: "Connexion sécurisée", desc: "Compte personnel, mot de passe oublié." },
              { label: "Accueil de chaque client", desc: "Ses informations et ses documents récents." },
              { label: "Dossiers et documents", desc: "Consultation, téléchargement, classement par dossier." },
              { label: "Administration", desc: "Créer un client, déposer et attribuer des documents, régler leur visibilité, gérer les comptes." },
              { label: "Branché sur votre Google", desc: "Vous vous connectez avec Google ; les documents restent dans votre Drive." },
              { label: "Contact", desc: "Coordonnées de l'interlocuteur et contact par e-mail." },
              { label: "Sécurité", desc: "Chaque client isolé des autres, journal des accès, tests avant mise en ligne." },
              { label: "Ordinateur, tablette et mobile", desc: "Mise en ligne et prise en main comprises." },
            ],
          },
        ],
      },
      {
        id: "hub_options",
        title: "Options du prototype",
        intro: "Toutes cochées, le prototype revient à environ 10 000 € HT. Décochez ce qui ne vous sert pas.",
        showIf: hubOn,
        questions: [
          {
            id: "hub_opts", kind: "multi", label: "Quelles options garder ?",
            options: [
              { id: "consultant", label: "Espace consultant", price: 1000, desc: "Des comptes consultants qui voient uniquement leurs clients attribués." },
              { id: "suivi", label: "Suivi de l'accompagnement", price: 1500, desc: "Étapes, objectifs, échéances et progression visibles par le client." },
              { id: "notifs", label: "Notifications e-mail", price: 500, desc: "Le client est prévenu quand un document l'attend." },
              { id: "historique", label: "Historique complet", price: 700, desc: "Journal consultable de toutes les opérations." },
              { id: "perso", label: "Personnalisation avancée", price: 1300, desc: "Reprise fine de l'apparence de votre outil actuel, écrans sur mesure." },
            ],
          },
          {
            id: "nb_consultants", kind: "single", label: "Combien de consultants ?", showIf: (a) => has(a, "hub_opts", "consultant"),
            options: [{ id: "1-2", label: "1 à 2" }, { id: "3-5", label: "3 à 5" }, { id: "gt5", label: "Plus de 5" }],
          },
          {
            id: "droits_consultants", kind: "multi", label: "Que peuvent faire les consultants ?", showIf: (a) => has(a, "hub_opts", "consultant"),
            options: [
              { id: "voir", label: "Voir les dossiers de leurs clients" },
              { id: "deposer", label: "Déposer des documents" },
              { id: "modifier", label: "Modifier la fiche d'un client" },
              { id: "creer", label: "Créer un client" },
            ],
          },
          {
            id: "suivi_elements", kind: "multi", label: "Que doit montrer le suivi ?", showIf: (a) => has(a, "hub_opts", "suivi"),
            options: [
              { id: "etapes", label: "Les étapes de l'accompagnement" }, { id: "objectifs", label: "Les objectifs" },
              { id: "echeances", label: "Les échéances" }, { id: "progression", label: "Une progression en pourcentage" },
              { id: "notes", label: "Des notes partagées avec le client" },
            ],
          },
          {
            id: "notif_events", kind: "multi", label: "Quand prévenir le client ?", showIf: (a) => has(a, "hub_opts", "notifs"),
            options: [
              { id: "document", label: "Un nouveau document est disponible" }, { id: "etape", label: "Une nouvelle étape commence" },
              { id: "echeance", label: "Une échéance approche" },
            ],
          },
        ],
      },
      {
        id: "hub_acces",
        title: "Accès des clients",
        showIf: hubOn,
        questions: [
          {
            id: "client_login", kind: "single", label: "Comment vos clients se connectent-ils ?",
            options: [
              { id: "mdp", label: "E-mail et mot de passe", tag: "inclus" },
              { id: "lien", label: "Lien de connexion reçu par e-mail, sans mot de passe", tag: "inclus" },
              { id: "deux", label: "Les deux, au choix du client", tag: "inclus" },
            ],
          },
          {
            id: "comptes_entreprise", kind: "single", label: "Pour un accompagnement d'entreprise, combien de personnes par client ?",
            options: [
              { id: "un", label: "Un seul compte par client", tag: "inclus" },
              { id: "plusieurs", label: "Plusieurs personnes d'une même entreprise", priceNote: "Sur devis", tag: "evolution" },
            ],
          },
          {
            id: "creation_comptes", kind: "single", label: "Qui crée les comptes clients ?",
            options: [
              { id: "admin", label: "Moi, depuis l'administration", tag: "inclus" },
              { id: "agent", label: "L'agent IA, automatiquement à l'arrivée du client", tag: "inclus", desc: "Avec l'agent intégré." },
            ],
          },
        ],
      },
      {
        id: "hub_look",
        title: "Apparence et adresse",
        showIf: hubOn,
        questions: [
          {
            id: "design", kind: "single", label: "Quelle direction pour l'interface ?",
            options: [
              { id: "reprendre", label: "Reprendre au plus près mon outil actuel" },
              { id: "sobre", label: "Une interface sobre aux couleurs d'Alterinno" },
              { id: "libre", label: "Je vous laisse proposer" },
            ],
          },
          {
            id: "domaine", kind: "single", label: "À quelle adresse le Hub doit-il répondre ?",
            options: [
              { id: "espace", label: "espace.alterinno.fr", tag: "recommande" },
              { id: "autre", label: "Une autre adresse (à préciser)" },
              { id: "nsp", label: "Je ne sais pas" },
            ],
          },
          { id: "domaine_detail", kind: "text", label: "Quelle adresse ?", showIf: (a) => a.domaine === "autre" },
          {
            id: "ressources", kind: "multi", label: "Que pouvez-vous fournir ?",
            options: [
              { id: "logo", label: "Le logo en bonne qualité" }, { id: "charte", label: "Une charte graphique" },
              { id: "captures", label: "Des captures de l'outil actuel" }, { id: "demo", label: "Une démonstration de l'outil actuel" },
            ],
          },
        ],
      },
      {
        id: "hub_later",
        title: "Évolutions possibles, plus tard",
        intro: "Hors prototype. Cochez ce qui pourrait vous servir un jour : cela m'aide à préparer la plateforme pour l'accueillir.",
        showIf: hubOn,
        questions: [
          {
            id: "hub_evolutions", kind: "multi", label: "Qu'est-ce qui pourrait vous être utile ?",
            options: [
              { id: "depot_client", label: "Le client dépose lui-même des documents", priceNote: "Sur devis", tag: "evolution" },
              { id: "signature", label: "Signature électronique dans l'espace", priceNote: "Sur devis", tag: "evolution" },
              { id: "questionnaires", label: "Questionnaires en ligne (positionnement, satisfaction)", priceNote: "Sur devis", tag: "evolution" },
              { id: "ressources_communes", label: "Espace de ressources communes à tous les clients", priceNote: "Sur devis", tag: "evolution" },
              { id: "rdv_google", label: "Prise de rendez-vous reliée à Google Agenda", priceNote: "Sur devis", tag: "evolution" },
              { id: "factures", label: "Devis et factures visibles par le client", priceNote: "Sur devis", tag: "evolution" },
              { id: "app", label: "Installation sur l'écran d'accueil du téléphone", priceNote: "Sur devis", tag: "evolution" },
              { id: "google_client", label: "Connexion des clients avec leur compte Google", priceNote: "Sur devis", tag: "evolution" },
            ],
          },
        ],
      },
      {
        id: "hub_tank",
        title: "Fonctions des versions B et C",
        tone: "warn",
        intro: "« Un tank pour abattre un moustique » : ces fonctions font doublon avec Gmail et Google Agenda, multiplient le prix par deux ou trois et ne tiennent ni les 3 semaines ni le budget mensuel minimal. Elles restent listées pour que vous puissiez me dire si l'une d'elles vous manquerait vraiment.",
        showIf: hubOn,
        questions: [
          {
            id: "hub_tank_items", kind: "multi", label: "L'une d'elles vous semble-t-elle indispensable ?",
            options: [
              { id: "messagerie", label: "Messagerie interne", tag: "surdim" },
              { id: "kanban", label: "Plan d'action en tableau (Kanban)", tag: "surdim" },
              { id: "missions", label: "Gestion avancée des missions et objectifs", tag: "surdim" },
              { id: "rdv", label: "Gestion complète des rendez-vous", tag: "surdim" },
              { id: "permissions", label: "Permissions détaillées par personne", tag: "surdim" },
              { id: "automatisations", label: "Automatisations supplémentaires", tag: "surdim" },
            ],
          },
        ],
      },
    ],
  },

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
              { id: "minimale", label: "Minimale", priceNote: "≈ 20 à 25 $ / mois", tag: "recommande", desc: "Retenue en rendez-vous. Sauvegarde de la base vers votre Google Drive." },
              { id: "economique", label: "Économique", priceNote: "≈ 45 à 55 $ / mois", desc: "Sauvegardes gérées par le fournisseur et plus de capacité, si les volumes augmentent." },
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
              { id: "essentielle", label: "Essentielle", priceNote: "50 à 90 € HT / mois", desc: "Mises à jour de sécurité, surveillance, contrôle des sauvegardes, corrections." },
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
          {
            id: "enveloppe", kind: "single", label: "Quelle enveloppe envisagez-vous pour l'ensemble ?",
            options: [
              { id: "lt6", label: "Moins de 6 000 € HT" }, { id: "6-8", label: "6 000 à 8 000 € HT" },
              { id: "8-10", label: "8 000 à 10 000 € HT" }, { id: "gt10", label: "Plus de 10 000 € HT" }, { id: "discuter", label: "À discuter" },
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
  agent_version: "integre",
  agent_categories: ["bilan", "formation", "accompagnement"],
  format_sortie: ["gdocs", "pdf"],
  signalement: ["interface", "email"],
  hub_choice: "oui",
  hub_opts: ["consultant", "suivi", "notifs", "historique", "perso"],
  hebergement: "minimale",
  prise_en_main: ["session", "guide"],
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

export function computeTotals(a: Answers): Totals {
  const agent = a.agent_version === "integre" ? 1500 : a.agent_version === "autonome" ? 1200 : 0;
  const hubBase = hubOn(a) ? 5000 : 0;
  const hubOptQ = SECTIONS.find((s) => s.id === "hub")!.groups.find((g) => g.id === "hub_options")!.questions[0] as Extract<Question, { kind: "multi" }>;
  const picked = (a.hub_opts as string[] | undefined) ?? [];
  const hubOptions = hubOn(a) ? hubOptQ.options.filter((o) => picked.includes(o.id)).reduce((s, o) => s + (o.price ?? 0), 0) : 0;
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
  const tank = (a.hub_tank_items as string[] | undefined) ?? [];
  if (hubOn(a) && tank.length) warnings.push(`${tank.length} fonction${tank.length > 1 ? "s" : ""} des versions B ou C cochée${tank.length > 1 ? "s" : ""} : à discuter ensemble.`);
  const monthly = !agent && !hubBase ? "—" : a.hebergement === "economique" ? "≈ 45 à 55 $" : "≈ 20 à 25 $";
  const maintenance = a.maintenance === "essentielle" ? "50 à 90 € HT" : a.maintenance === "sans" ? "Au temps passé" : "—";
  return { agent, hub: hubBase + hubOptions, hubBase, hubOptions, oneOff: agent + hubBase + hubOptions, onQuote, monthly, maintenance, warnings };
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

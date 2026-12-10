// Agent IA and Client Hub sections: every feature from the meeting and from the two demos
// (ALTERINNO AI HUB and ALTERINNO CLIENT HUB), each one a box Lucie ticks or unticks.
import type { Answers, Option, Section } from "./spec";

const has = (a: Answers, q: string, v: string) => {
  const x = a[q];
  return Array.isArray(x) ? x.includes(v) : x === v;
};
export const agentOn = (a: Answers) => !!a.agent_version && a.agent_version !== "non";
export const hubOn = (a: Answers) => a.hub_choice === "oui";

// Option builders: included in the base, part of a priced pack, extra on quote, or oversized.
const inc = (id: string, label: string, desc?: string): Option => ({ id, label, desc, tag: "inclus" });
const opt = (id: string, label: string, desc?: string): Option => ({ id, label, desc, tag: "option" });
const evo = (id: string, label: string, desc?: string): Option => ({ id, label, desc, priceNote: "Sur devis", tag: "evolution" });
const tank = (id: string, label: string, desc?: string): Option => ({ id, label, desc, tag: "surdim" });

const consultant = opt, suivi = opt, notifs = opt, historique = opt, perso = opt;


export const AGENT_SECTION: Section = {
  id: "agent",
  nav: "Agent IA",
  title: "Agent IA : création client et documents",
  intro: "À chaque nouveau client ajouté à votre base, l'agent identifie sa catégorie, remplit vos modèles et range les documents. Il n'invente jamais une information manquante : il la signale. Cochez ce que vous voulez, décochez le reste.",
  groups: [
    {
      id: "agent_v",
      title: "Version de l'agent",
      questions: [
        {
          id: "agent_version", kind: "single", label: "Quelle version souhaitez-vous ?",
          options: [
            { id: "autonome", label: "Autonome", desc: "Une interface web réservée à vous. Les documents sont rangés dans Google Drive." },
            { id: "integre", label: "Intégrée au Client Hub", tag: "recommande", desc: "Les documents apparaissent directement dans l'espace du client et dans le vôtre." },
            { id: "non", label: "Pas pour l'instant" },
          ],
        },
      ],
    },
    {
      id: "agent_ui",
      title: "L'interface web de l'agent",
      intro: "Un site privé auquel vous seule avez accès. Voici tout ce qu'il peut contenir.",
      showIf: agentOn,
      questions: [
        {
          id: "agent_acces", kind: "multi", label: "Connexion et accès",
          options: [
            inc("google", "Connexion avec votre compte Google", "Accès limité à votre adresse."),
            inc("deconnexion", "Déconnexion automatique après inactivité"),
            evo("second", "Accès pour une seconde personne de l'équipe"),
            evo("deux_facteurs", "Double authentification", "Un code en plus du mot de passe Google."),
          ],
        },
        {
          id: "agent_accueil", kind: "multi", label: "Tableau de bord de l'agent",
          options: [
            inc("derniers", "Les derniers clients traités", "Nom, catégorie, date, nombre de documents produits."),
            inc("attente", "Les documents en attente de votre validation"),
            inc("manques", "Les informations manquantes à compléter"),
            inc("etat", "L'état de l'agent", "Actif, en pause, dernière vérification de la base."),
            evo("stats", "Statistiques", "Documents produits par mois et par catégorie, temps gagné estimé."),
            inc("pause", "Mettre l'agent en pause et le relancer"),
          ],
        },
        {
          id: "agent_modeles", kind: "multi", label: "Gestion de vos modèles",
          options: [
            inc("deposer", "Déposer un modèle dans une catégorie", "Glisser-déposer un fichier Word ou Google Docs."),
            inc("remplacer", "Remplacer ou retirer un modèle"),
            inc("apercu_modele", "Voir les champs que l'agent remplit dans chaque modèle"),
            inc("activer", "Activer ou désactiver un modèle sans le supprimer"),
            evo("versions_modele", "Garder l'historique des versions d'un modèle"),
            evo("editeur", "Modifier un modèle directement dans l'interface"),
          ],
        },
        {
          id: "agent_docs", kind: "multi", label: "Documents produits",
          options: [
            inc("liste", "Liste de tous les documents générés", "Recherche par client, catégorie ou date."),
            inc("apercu", "Aperçu avant validation"),
            inc("valider", "Valider, refuser ou régénérer un document"),
            inc("ouvrir_drive", "Ouvrir le document ou le dossier du client dans Google Drive"),
            evo("corriger", "Corriger une valeur avant génération sans toucher à la base"),
            evo("lot", "Valider plusieurs documents d'un coup"),
          ],
        },
        {
          id: "agent_suivi", kind: "multi", label: "Suivi et historique",
          options: [
            inc("journal", "Journal de chaque traitement", "Qui, quand, quels documents, quelles informations manquaient."),
            inc("relancer", "Relancer une génération après avoir complété la base"),
            inc("recap_mail", "E-mail récapitulatif après chaque nouveau client"),
            evo("synthese_quotidienne", "Synthèse quotidienne ou hebdomadaire par e-mail"),
            evo("export", "Export du journal en tableur"),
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
            inc("bilan", "Bilan de compétences"),
            inc("formation", "Formation"),
            inc("accompagnement", "Accompagnement d'entreprise"),
            evo("autre", "Une autre catégorie"),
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
          options: [inc("gdocs", "Google Docs, modifiable"), inc("pdf", "PDF"), inc("word", "Word (.docx)")],
        },
        {
          id: "nommage", kind: "single", label: "Comment nommer les fichiers ?",
          options: [
            { id: "standard", label: "NOM Prénom, type de document, date", tag: "recommande" },
            { id: "perso", label: "Mon propre format (à préciser en commentaire)" },
            { id: "egal", label: "Peu importe" },
          ],
        },
        {
          id: "rangement", kind: "single", label: "Comment ranger les dossiers clients dans Google Drive ?",
          options: [
            { id: "categorie", label: "Un dossier par catégorie, puis un dossier par client", tag: "recommande" },
            { id: "client", label: "Un dossier par client, tout au même niveau" },
            { id: "annee", label: "Par année, puis par client" },
            { id: "existant", label: "Comme mon organisation actuelle (à préciser)" },
          ],
        },
      ],
    },
    {
      id: "agent_trigger",
      title: "Déclenchement et validation",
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
            inc("interface", "Dans l'interface de l'agent"),
            inc("email", "Par e-mail récapitulatif"),
            inc("surlignage", "Champ vide surligné dans le document"),
            inc("sheets", "Case colorée dans votre Google Sheets"),
            evo("rappel", "Rappel automatique si rien n'est complété sous quelques jours"),
          ],
        },
      ],
    },
    {
      id: "agent_cas",
      title: "Cas particuliers",
      showIf: agentOn,
      questions: [
        {
          id: "maj_apres", kind: "single", label: "Si une information change dans votre base après la génération ?",
          options: [
            { id: "prevenir", label: "L'agent me prévient et je décide de régénérer", tag: "recommande" },
            { id: "auto", label: "Les documents sont régénérés automatiquement" },
            { id: "rien", label: "On ne touche plus aux documents déjà produits" },
          ],
        },
        {
          id: "chgt_categorie", kind: "single", label: "Si un client change de catégorie ?",
          options: [
            { id: "regenerer", label: "Nouveaux documents de la nouvelle catégorie, les anciens sont archivés", tag: "recommande" },
            { id: "prevenir", label: "L'agent me prévient, je décide" },
            { id: "rien", label: "Rien ne se passe" },
          ],
        },
        {
          id: "doublon", kind: "single", label: "Si le même client est saisi deux fois ?",
          options: [
            { id: "signaler", label: "L'agent le signale et ne génère rien en double", tag: "recommande" },
            { id: "generer", label: "L'agent génère quand même" },
          ],
        },
        {
          id: "expediteur", kind: "single", label: "Depuis quelle adresse partent les e-mails de l'agent ?",
          options: [
            { id: "moi", label: "Mon adresse Google habituelle" },
            { id: "dediee", label: "Une adresse dédiée, par exemple agent@alterinno.fr" },
            { id: "egal", label: "Peu importe" },
          ],
        },
      ],
    },
    {
      id: "agent_plus",
      title: "Automatisations supplémentaires",
      intro: "Non comprises dans l'agent de base. Cochez celles qui vous intéressent : elles seront chiffrées à part.",
      showIf: agentOn,
      questions: [
        {
          id: "agent_options", kind: "multi", label: "Qu'aimeriez-vous ajouter, maintenant ou plus tard ?",
          options: [
            evo("envoi_client", "Envoi automatique des documents au client par e-mail"),
            evo("signature", "Signature électronique des documents", "Nécessite un abonnement à un service de signature."),
            evo("retroactif", "Génération pour les clients déjà existants"),
            evo("formulaire", "Fiche client créée depuis un formulaire en ligne (Google Forms)"),
            evo("agenda", "Création automatique d'un rendez-vous dans Google Agenda"),
            evo("echeances", "Rappels d'échéances (fin de formation, suivi à 6 mois…)"),
            evo("resume", "Résumé IA du dossier d'un client"),
            evo("attestations", "Attestations de fin de parcours générées automatiquement"),
            evo("relances_client", "Relance du client quand une pièce manque"),
            evo("refonte_modeles", "Harmonisation ou refonte de vos modèles"),
          ],
        },
      ],
    },
    {
      id: "agent_famille",
      title: "Aller plus loin : les agents de la démonstration AI Hub",
      intro: "La démonstration ALTERINNO AI HUB présentait six autres agents. Ils ne font pas partie de ce projet ; dites-moi lesquels pourraient vous servir plus tard.",
      questions: [
        {
          id: "autres_agents", kind: "multi", label: "Quels agents vous intéressent ?",
          options: [
            evo("memo", "MEMO, intelligence documentaire", "Analyse vos fichiers, extrait l'essentiel, prépare des synthèses et classe vos connaissances."),
            evo("minutes", "MINUTES, réunions et comptes rendus", "Structure les réunions, relève les décisions, rédige les comptes rendus et les plans d'action."),
            evo("organize", "ORGANIZE, diagnostic organisationnel", "Analyse les questionnaires, repère les irritants et priorise les axes d'amélioration."),
            evo("formation_agent", "FORMATION, conception pédagogique", "Conçoit des parcours, des exercices, des quiz et des supports prêts à animer."),
            evo("strategy", "STRATEGY, accompagnement stratégique", "Structure les réflexions, compare des scénarios et prépare une note de décision."),
            evo("flow", "FLOW, suivi opérationnel", "Suit les missions, les échéances et les plans d'action, prépare les relances."),
          ],
        },
        {
          id: "aihub_fonctions", kind: "multi", label: "Quelles fonctions de l'espace AI Hub vous intéressent ?",
          options: [
            evo("vue", "Vue d'ensemble de l'activité des agents"),
            evo("missions", "Missions confiées aux agents, avec statut et progression"),
            evo("bibliotheque", "Bibliothèque des documents analysés, avec la synthèse de l'agent"),
            evo("historique_ia", "Historique des activités, filtrable par période et par agent"),
            evo("fiche_agent", "Fiche de chaque agent : compétences, missions en cours et passées"),
            evo("recherche_ia", "Recherche dans les agents, missions et documents"),
            evo("synthese_matin", "Synthèse de l'activité chaque matin"),
            tank("scene", "Espace animé où l'on voit les agents travailler", "Effet de démonstration ; sans utilité au quotidien."),
          ],
        },
      ],
    },
  ],
};

export const HUB_SECTION: Section = {
  id: "hub",
  nav: "Client Hub",
  title: "Client Hub : l'espace privé de vos clients",
  intro: "Un seul site : chaque client voit son espace, vous administrez l'ensemble. Le prototype est livré en 3 semaines maximum. Toutes les fonctions possibles sont listées ci-dessous : cochez celles que vous voulez, décochez les autres. Les fonctions marquées « Surdimensionné » relèvent du « tank pour abattre un moustique » : elles font doublon avec Gmail et Google Agenda et alourdissent fortement le projet.",
  groups: [
    {
      id: "hub_v",
      title: "Votre choix",
      questions: [
        {
          id: "hub_choice", kind: "single", label: "Souhaitez-vous le Client Hub ?",
          options: [
            { id: "oui", label: "Oui, le prototype", desc: "Le socle, plus les fonctions que vous gardez ci-dessous." },
            { id: "non", label: "Pas pour l'instant" },
          ],
        },
      ],
    },
    {
      id: "hub_connexion",
      title: "1. Connexion et compte",
      showIf: hubOn,
      questions: [
        {
          id: "hub_f_connexion", kind: "multi", label: "Pour vos clients",
          options: [
            inc("mdp", "Connexion par e-mail et mot de passe"),
            inc("lien", "Lien de connexion reçu par e-mail, sans mot de passe"),
            inc("oubli", "Mot de passe oublié"),
            inc("profil", "Profil : nom, fonction, entreprise, coordonnées"),
            inc("changer_mdp", "Changer son mot de passe"),
            opt("google_client", "Connexion avec un compte Google"),
            evo("apple", "Connexion avec un identifiant Apple"),
            opt("deux_facteurs", "Double authentification"),
            evo("sessions", "Voir ses appareils connectés et les déconnecter"),
            evo("acces_recents", "Journal de ses connexions récentes"),
            evo("rgpd", "Télécharger ses données ou demander leur suppression"),
            perso("avatar", "Photo ou couleur de profil"),
          ],
        },
      ],
    },
    {
      id: "hub_accueil",
      title: "2. Accueil du client",
      showIf: hubOn,
      questions: [
        {
          id: "hub_f_accueil", kind: "multi", label: "Ce que le client voit en arrivant",
          options: [
            inc("bienvenue", "Message d'accueil et informations principales"),
            inc("docs_recents", "Ses documents récents"),
            inc("interlocuteur", "Son interlocuteur chez Alterinno et comment le joindre"),
            suivi("progression", "La progression de son accompagnement"),
            suivi("prochaine_etape", "La prochaine étape et ses échéances"),
            notifs("non_lus", "Ses notifications non lues"),
            opt("prochain_rdv", "Son prochain rendez-vous"),
            evo("recherche_globale", "Une recherche dans tout son espace"),
            perso("accueil_mesure", "Un accueil personnalisé à l'image de votre outil actuel"),
          ],
        },
      ],
    },
    {
      id: "hub_documents",
      title: "3. Dossiers et documents",
      showIf: hubOn,
      questions: [
        {
          id: "hub_f_documents", kind: "multi", label: "Côté client",
          options: [
            inc("dossiers", "Ses documents rangés par dossiers"),
            inc("apercu", "Aperçu d'un document sans le télécharger"),
            inc("telecharger", "Téléchargement"),
            inc("recherche", "Recherche et tri des fichiers"),
            inc("lecture_seule", "Dossiers en lecture seule, protégés contre toute modification"),
            opt("depot_client", "Le client dépose lui-même des documents", "Glisser-déposer, formats et taille contrôlés."),
            evo("dossier_client", "Le client crée ses propres dossiers"),
            evo("partages", "Page « Mes partages » : ce qui lui a été partagé et ce qu'il a partagé"),
            evo("versions", "Historique des versions d'un document"),
            evo("resume_doc", "Résumé automatique de chaque document"),
            evo("quota", "Espace de stockage utilisé, affiché au client"),
          ],
        },
        {
          id: "hub_f_types", kind: "multi", label: "Types de fichiers acceptés",
          options: [
            inc("pdf", "PDF"), inc("word", "Word"), inc("excel", "Excel"), inc("ppt", "PowerPoint"), inc("images", "Images (PNG, JPG)"),
            evo("video", "Vidéos"),
          ],
        },
      ],
    },
    {
      id: "hub_accompagnement",
      title: "4. Suivi de l'accompagnement",
      showIf: hubOn,
      questions: [
        {
          id: "hub_f_suivi", kind: "multi", label: "Ce que le client peut suivre",
          options: [
            suivi("etapes", "Les étapes de son parcours", "Par exemple : Éclairer, Aligner, Structurer, Transformer, Ancrer."),
            suivi("objectifs", "Ses objectifs, avec un indicateur et une cible"),
            suivi("echeances", "Les échéances de chaque étape"),
            suivi("progression_pct", "La progression en pourcentage"),
            suivi("note_consultant", "Une note du consultant à chaque étape"),
            suivi("docs_etape", "Les documents liés à chaque étape"),
            evo("questionnaires", "Questionnaires en ligne (positionnement, satisfaction)"),
            evo("attestation", "Attestation de fin de parcours téléchargeable"),
            tank("kanban", "Plan d'action en tableau (Kanban)", "Colonnes à faire, en cours, à valider, terminé, avec priorités."),
            tank("missions", "Gestion avancée des missions et objectifs"),
          ],
        },
        {
          id: "suivi_elements_note", kind: "textarea", label: "Les étapes de vos parcours, si elles diffèrent selon la catégorie",
          placeholder: "Bilan de compétences : phase préliminaire, investigation, conclusion…",
          showIf: (a) => ((a.hub_f_suivi as string[] | undefined) ?? []).includes("etapes"),
        },
      ],
    },
    {
      id: "hub_rdv",
      title: "5. Rendez-vous",
      showIf: hubOn,
      questions: [
        {
          id: "hub_f_rdv", kind: "multi", label: "Rendez-vous dans l'espace",
          options: [
            opt("rdv_liste", "Voir ses prochains rendez-vous (lus dans Google Agenda)"),
            evo("rdv_demande", "Demander un rendez-vous depuis l'espace"),
            evo("rdv_rappel", "Rappel par e-mail la veille"),
            tank("rdv_complet", "Gestion complète des rendez-vous", "Types (visio, sur site, téléphone), statuts, notes, annulations : Google Agenda le fait déjà."),
          ],
        },
      ],
    },
    {
      id: "hub_communication",
      title: "6. Communication",
      showIf: hubOn,
      questions: [
        {
          id: "hub_f_comm", kind: "multi", label: "Échanges entre le client et Alterinno",
          options: [
            inc("contact_mail", "Bouton pour écrire à son interlocuteur par e-mail"),
            opt("formulaire_contact", "Formulaire « Contacter Alterinno »", "Objet, catégorie (accompagnement, administratif, rendez-vous, document à transmettre), pièce jointe."),
            notifs("centre_notifs", "Centre de notifications dans l'espace", "Lu, non lu, tout marquer comme lu."),
            notifs("mail_document", "E-mail quand un document l'attend"),
            notifs("mail_etape", "E-mail quand une étape commence ou qu'une échéance approche"),
            notifs("preferences_notifs", "Le client choisit les notifications qu'il reçoit"),
            tank("messagerie", "Messagerie interne", "Conversations et pièces jointes dans l'espace : doublon avec Gmail."),
          ],
        },
      ],
    },
    {
      id: "hub_equipe",
      title: "7. Clients entreprises",
      intro: "Pour les accompagnements d'entreprise, quand plusieurs personnes d'une même société doivent accéder à l'espace.",
      showIf: hubOn,
      questions: [
        {
          id: "hub_f_equipe", kind: "multi", label: "Équipe du client",
          options: [
            inc("un_compte", "Un compte par client"),
            opt("plusieurs", "Plusieurs personnes pour une même entreprise"),
            evo("inviter", "Le responsable invite lui-même ses collègues"),
            evo("roles_client", "Deux niveaux côté client : responsable et membre"),
            evo("retirer", "Le responsable retire ou rétablit un accès"),
            tank("permissions", "Permissions détaillées personne par personne"),
          ],
        },
      ],
    },
    {
      id: "hub_consultant",
      title: "8. Espace consultant",
      intro: "Si des consultants travaillent avec vous sur certains clients.",
      showIf: hubOn,
      questions: [
        {
          id: "hub_f_consultant", kind: "multi", label: "Ce que peut faire un consultant",
          options: [
            consultant("clients_attribues", "Voir uniquement les clients qui lui sont attribués"),
            consultant("consulter", "Consulter leurs dossiers et documents"),
            consultant("deposer_c", "Déposer et partager des documents"),
            consultant("modifier_fiche", "Modifier la fiche d'un client"),
            consultant("suivi_c", "Mettre à jour le suivi d'accompagnement"),
            consultant("tableau_c", "Tableau de bord de ses clients"),
            evo("demandes_c", "Recevoir les demandes de contact de ses clients"),
            evo("creer_client_c", "Créer un client"),
          ],
        },
        {
          id: "nb_consultants", kind: "single", label: "Combien de consultants ?",
          showIf: (a) => ((a.hub_f_consultant as string[] | undefined) ?? []).length > 0,
          options: [{ id: "1-2", label: "1 à 2" }, { id: "3-5", label: "3 à 5" }, { id: "gt5", label: "Plus de 5" }],
        },
      ],
    },
    {
      id: "hub_admin",
      title: "9. Votre administration",
      showIf: hubOn,
      questions: [
        {
          id: "hub_f_admin", kind: "multi", label: "Ce que vous pouvez faire",
          options: [
            inc("tableau_admin", "Tableau de bord : clients, derniers dépôts, comptes en attente"),
            inc("creer_client", "Créer un client et son espace"),
            inc("comptes", "Créer, inviter, désactiver et réactiver des comptes"),
            inc("depot_admin", "Déposer des documents et choisir le dossier de destination"),
            inc("visibilite", "Partager un document avec le client ou le lui masquer"),
            inc("explorateur", "Explorateur de tous les documents, tous clients confondus"),
            inc("voir_comme", "Ouvrir l'espace d'un client pour voir ce qu'il voit"),
            inc("agent_admin", "L'agent IA dans votre administration", "Avec l'agent intégré."),
            consultant("attribuer", "Attribuer des clients aux consultants"),
            historique("historique_ops", "Historique de toutes les opérations, avec filtres"),
            historique("export_historique", "Export de l'historique"),
            evo("demandes_admin", "Boîte des demandes de contact, à marquer comme traitées"),
            evo("archives", "Archiver un client à la fin de son accompagnement"),
            evo("modeles_dossiers", "Arborescence de dossiers créée automatiquement selon la catégorie"),
            tank("missions_admin", "Gestion des missions et plans d'action de tous les clients"),
          ],
        },
      ],
    },
    {
      id: "hub_securite",
      title: "10. Sécurité et confidentialité",
      showIf: hubOn,
      questions: [
        {
          id: "hub_f_securite", kind: "multi", label: "Protection des données",
          options: [
            inc("isolement", "Chaque client isolé des autres, vérifié dans la base elle-même"),
            inc("prives", "Documents jamais publics : chaque téléchargement est vérifié"),
            inc("controle_fichiers", "Contrôle des fichiers déposés : type, taille, poids total"),
            inc("journal_acces", "Journal des accès"),
            inc("tests", "Tests d'isolement avant la mise en ligne"),
            inc("europe", "Données hébergées en Europe"),
            evo("antivirus", "Analyse antivirus des fichiers déposés"),
            evo("conservation", "Suppression automatique après une durée de conservation"),
          ],
        },
      ],
    },
    {
      id: "hub_vie",
      title: "11. Reprise de l'existant et fin d'accompagnement",
      showIf: hubOn,
      questions: [
        {
          id: "reprise", kind: "single", label: "Faut-il reprendre vos clients et documents actuels ?",
          options: [
            { id: "non", label: "Non, on démarre avec les nouveaux clients" },
            { id: "comptes", label: "Oui, les comptes clients seulement", tag: "option" },
            { id: "tout", label: "Oui, les comptes et leurs documents", priceNote: "Sur devis", tag: "evolution", desc: "Selon le volume et l'outil d'origine." },
          ],
        },
        { id: "reprise_volume", kind: "text", label: "Combien de clients et de documents environ ?", placeholder: "40 clients, 600 documents", showIf: (a) => a.reprise === "comptes" || a.reprise === "tout" },
        {
          id: "fin_accompagnement", kind: "single", label: "Que devient l'espace d'un client à la fin de son accompagnement ?",
          options: [
            { id: "ouvert", label: "Il reste ouvert" },
            { id: "lecture", label: "Il passe en lecture seule", tag: "recommande" },
            { id: "ferme", label: "Il est fermé après un délai ; les documents restent dans votre Drive" },
            { id: "supprime", label: "Il est supprimé après la durée de conservation" },
          ],
        },
        { id: "duree_conservation", kind: "text", label: "Durée de conservation souhaitée", placeholder: "Par exemple : 3 ans après la fin de l'accompagnement" },
        {
          id: "textes_legaux", kind: "single", label: "Qui rédige les textes légaux du portail ?",
          help: "Mentions légales, politique de confidentialité et conditions d'utilisation : obligatoires dès que le portail contient des données personnelles.",
          options: [
            { id: "moi", label: "Je les fournis" },
            { id: "ia", label: "Rédigés par l'intelligence artificielle, adaptés à Alterinno, puis relus par vous", tag: "option" },
            { id: "conseil", label: "Mon conseil (avocat, délégué à la protection des données)" },
          ],
        },
      ],
    },
    {
      id: "hub_look",
      title: "12. Apparence et adresse",
      showIf: hubOn,
      questions: [
        {
          id: "hub_f_look", kind: "multi", label: "Présentation",
          options: [
            inc("logo", "Votre logo et vos couleurs"),
            inc("responsive", "Utilisable sur ordinateur, tablette et mobile"),
            perso("reprise", "Reprise fine de l'apparence de votre outil actuel"),
            perso("ecrans", "Écrans conçus sur mesure"),
            evo("installable", "Installable sur l'écran d'accueil du téléphone"),
            evo("anglais", "Version en anglais"),
          ],
        },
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
  ],
};

// Everything included, in a pack or advised starts ticked; extras and oversized features start unticked.
export function defaultsFor(sections: Section[]): Answers {
  const out: Answers = {};
  for (const s of sections)
    for (const g of s.groups)
      for (const q of g.questions)
        if (q.kind === "multi") out[q.id] = q.options.filter((o) => o.tag === "inclus" || o.tag === "option").map((o) => o.id);
  return out;
}

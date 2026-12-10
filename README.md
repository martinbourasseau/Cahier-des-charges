# Cahier des charges interactif — Alterinno

Questionnaire en ligne pour qu'Alterinno choisisse les options de l'agent IA et du Client Hub. L'estimation se met à jour en direct ; les réponses sont enregistrées dans Supabase et consultables sur `/reponses` (protégé par mot de passe).

## Pages

- `/` : le questionnaire (5 étapes, brouillon gardé dans le navigateur et enregistré automatiquement).
- `/reponses` : les réponses reçues, avec le récapitulatif et l'estimation.

## Contenu

Toutes les questions, options et prix indicatifs sont dans `lib/spec.ts`. Modifier ce fichier suffit pour ajouter une option : le formulaire, l'estimation et la page des réponses le lisent.

## Variables d'environnement (Vercel)

| Nom | Rôle |
|---|---|
| `SUPABASE_URL` | URL du projet Supabase `alterinno-cahier-des-charges` |
| `SUPABASE_PUBLISHABLE_KEY` | Clé publishable, utilisée côté serveur uniquement |
| `ADMIN_TOKEN` | Jeton secret exigé par la fonction SQL `list_submissions` |
| `ADMIN_PASSWORD` | Mot de passe de la page `/reponses` |

## Base de données

Table `public.submissions` (RLS activée, aucun accès direct pour `anon`). Deux fonctions :

- `save_submission` : enregistre ou met à jour une réponse (taille limitée, l'état « envoyé » ne repasse jamais en brouillon).
- `list_submissions(p_token)` : lit les réponses seulement si le jeton correspond à l'empreinte SHA-256 stockée dans `private.settings`.

Les deux sont `SECURITY DEFINER` et exécutables par `anon` volontairement : c'est le seul chemin d'accès, et la lecture exige le jeton.

## Développement

```bash
npm install
npm run dev
```

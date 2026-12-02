# Espace équipe

Le cockpit des deux administrateurs, servi sur **equipe.osteo-upgrade.fr**
(pages `/equipe`). Application web installable sur téléphone et ordinateur,
avec notifications push.

## Pourquoi

On ajoutait du contenu sans le vendre. L'espace équipe organise une boucle :
**ce que Kevin livre devient automatiquement du travail de communication pour
Gérald, et on mesure ce qui fait vendre.** Il cadre aussi les rôles (page
« Rôles et objectifs ») et rend l'avancée de chacun visible sans flicage :
trois priorités par semaine, cochées le vendredi, jamais d'heures.

## Modules

| Module | Où | Ce qu'il fait |
|---|---|---|
| Tableau de bord | `/equipe` | Emails à traiter, relances du jour, tickets, tâches, publications, priorités, objectifs, ventes du mois |
| Boîte mail | `/equipe/emails` | La page de `/admin/emails`, dans le cadre de l'espace. Ajout : « Qui répond » (attribution), notes internes, « En faire une idée » |
| Suivi client, support | `/equipe/clients`, `/equipe/support` | Les pages de `/admin/clients` et `/admin/support`, dans le cadre de l'espace. Ajout sur les tickets : « En faire une idée » |

Ces trois pages ne sont pas dupliquées : `app/equipe/{emails,clients,support}`
réexporte la page d'administration. Dans l'espace équipe, `AuthLayout` et
`AdminBackButton` lisent le contexte `components/equipe/cadre.tsx` et
s'effacent : c'est la navigation de l'espace qui s'affiche.
| Tâches et priorités | `/equipe/taches` | Vue par mois, par personne ou par statut ; tâches récurrentes ; 3 priorités par semaine |
| Boîte à idées | `/equipe/idees` | Par produit, votes, demandes clients, discussion, transformation en tâche |
| Fiches de sortie | `/equipe/sorties` | Un contenu livré = une fiche : kit com, plan de diffusion, brouillons IA, médias, résultats |
| Calendrier éditorial | `/equipe/calendrier` | Instagram, TikTok, LinkedIn, newsletter, email ; texte et médias prêts à copier |
| Médiathèque | `/equipe/medias` | Fichiers sur Vercel Blob (jusqu'à 2 Go), statuts, retours qui deviennent des tâches |
| Comptes | `/equipe/compta` | Stripe par produit, frais, remboursements, MRR, dépenses saisies, export CSV |
| Rôles et objectifs | `/equipe/roles` | La fiche des rôles, les rituels, les objectifs du mois (mesurés seuls) |
| Réglages | `/equipe/reglages` | Notifications par appareil et par catégorie, heures de silence, guide de ton de l'IA |

## Le circuit d'une sortie

1. **La fiche se crée.** Seule (synchronisation quotidienne) ou à la main.
2. **Le kit com** est rempli par l'auteur du contenu : trois points clés, le
   message, la cible, la page de destination. « Kit prêt » prévient l'autre.
3. **« Planifier »** crée le plan de diffusion standard (`PLAN_DIFFUSION` dans
   `lib/equipe.ts`) : 5 publications sur 8 jours, chacune avec son lien suivi
   (UTM) et sa tâche au mois concerné.
4. **Brouillons IA** : Claude écrit à partir du contenu, du kit et du guide de
   ton ; pour TikTok, un script de facecam minuté. Rien ne part sans relecture.
5. **À l'heure prévue**, notification « À publier » : la fiche de la
   publication s'ouvre avec le texte à copier et les médias à télécharger.
6. **« C'est publié »** termine la tâche, passe les médias en « publié » et
   fait avancer la fiche (en cours, puis communiqué).
7. **Résultats** : essais et abonnements arrivés par les liens de la campagne.

### Sources synchronisées (`lib/equipe-sorties.ts`)

Une fiche = quelque chose qu'on peut annoncer à un client. Les correctifs et
le travail interne n'en font pas, sinon la liste se noie.

- **OsteoUpgrade, historique** : `data/sorties-osteoupgrade-historique.json`,
  trié à la main (offre étudiant, facturation annuelle, parrainage…). Les
  versions jusqu'à `jusqua` ne sont lues que là.
- **OsteoUpgrade, versions suivantes** : `CHANGELOG.md`, **une fiche par
  version**, avec les puces « Ajouté » qui ne parlent ni d'administration ni
  de technique (`TECHNIQUE`). Une version sans rien de visible pour un client
  ne crée pas de fiche. Les sections « Outils internes » sont ignorées.
- **MyOsteoflow** : `data/osteoflow-changelog.json`, copie du journal
  (`src/data/changelog.ts` du dépôt Osteoflow). Une fiche par version qui
  contient au moins une nouveauté (`feature`) ; les versions de correctifs
  ou d'améliorations sont ignorées. MyOsteoflow est une application de
  bureau : **recopier ce fichier à chaque version** (ou créer la fiche à la
  main).
- **L'Académie** : une fiche par parcours et par chapitre animé, « à venir »
  tant que le parcours est en brouillon, datée le jour de sa publication.

Une fiche existante n'est jamais réécrite (`source_ref` unique). Une fiche
importée qui ne répond plus à ces règles est **retirée** à la synchronisation
suivante, sauf si quelqu'un y a travaillé (kit, statut, publication, média,
tâche ou commentaire). Dans la liste, l'icône « œil barré » passe une fiche
en « Pas à communiquer » d'un clic.

### Attribution des ventes

Le middleware retient désormais la première campagne (`utm_*`) sur **toutes**
les pages du site, plus seulement sur les funnels (même cookie `ou_attrib`).
Le paiement la recopie dans les metadata de l'abonnement Stripe ;
`/api/equipe/resultats` compte les essais et abonnés par `utm_campaign`.

## Notifications

Web Push (VAPID) via `web-push`, service worker `public/equipe-sw.js` (sans
cache). Sur iPhone : ajouter l'espace à l'écran d'accueil (iOS 16.4+), puis
activer depuis Réglages.

Tout `notifyAdmin()` existant est relayé en push (`lib/admin-notify.ts`),
classé par `categorieAlerte()` : emails, support, ventes, inscriptions
(coupées par défaut), alertes (paiement échoué, résiliation, bug).
S'ajoutent : tâches confiées, échéances, commentaires, idées, kits prêts,
médias déposés, publications à faire, relances du jour, récap.

Variables d'environnement (Vercel) :

```
NEXT_PUBLIC_VAPID_PUBLIC_KEY=...
VAPID_PRIVATE_KEY=...
VAPID_SUBJECT=mailto:contact@osteo-upgrade.fr
```

Générer la paire une fois : `npx web-push generate-vapid-keys`. Changer de
clés invalide tous les abonnements (il faut réactiver sur chaque appareil).

## Tâches planifiées (`vercel.json`)

| Route | Quand (UTC) | Rôle |
|---|---|---|
| `/api/equipe/cron/quotidien` | 5 h 30 chaque jour | Fiches de sortie, tâches et dépenses récurrentes, échéances, point du matin, relances |
| `/api/equipe/cron/rappels` | toutes les 15 minutes | Publications dont l'heure arrive dans les 20 minutes (un rappel par publication) |
| `/api/equipe/cron/recap` | 6 h le lundi | Récap de la semaine (email + push), rappel des priorités |

La fréquence de 15 minutes suppose l'offre Pro de Vercel (l'offre gratuite
limite les tâches planifiées à une par jour).

## Sous-domaine

1. Vercel → projet `osteoupgrade` → Domains : ajouter `equipe.osteo-upgrade.fr`.
2. DNS : `CNAME equipe → cname.vercel-dns.com`.
3. Facultatif : `EQUIPE_HOST=equipe.osteo-upgrade.fr` (sinon tout hôte
   commençant par `equipe.` est reconnu) et `EQUIPE_URL` pour les liens des
   emails.

Sur ce sous-domaine, le middleware renvoie tout chemin vers `/equipe/…`, sauf
`/admin`, `/auth`, `/api` et les ressources : la boîte mail et le suivi client
s'ouvrent sans changer d'adresse. La connexion revient sur la page demandée
(`/auth?next=…`, limité à `/equipe` et `/admin`).

La session Supabase est propre à chaque domaine : il faut se connecter une
fois sur le sous-domaine.

## Médiathèque

Envoi direct du navigateur vers Vercel Blob (`@vercel/blob/client`, en
plusieurs morceaux au-delà de 20 Mo) ; le jeton n'est délivré qu'à un admin
(`/api/equipe/medias/upload`). Les blobs sont publics mais à adresse
aléatoire, comme les autres médias du site. Surveiller le stockage Blob : des
vidéos facecam pèsent vite plusieurs Go.

## Schéma

`supabase/migrations/20261202_espace_equipe.sql` : tables `equipe_*`, colonnes
`received_emails.assigned_to` / `assigned_at`. RLS activée sans politique :
tout passe par la clé service-role derrière `currentAdmin()`.

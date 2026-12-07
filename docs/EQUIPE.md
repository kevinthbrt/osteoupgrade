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

## Organisation

Six rubriques, pas plus (`components/equipe/EquipeShell.tsx`). Une rubrique
regroupe ses écrans en onglets, affichés automatiquement en tête de page.

| Rubrique | Onglets | Ce qu'on y fait |
|---|---|---|
| **Accueil** | | Le point du jour (emails, relances, tickets, tâches, publications, ventes, apprenants actifs de la semaine), **les 3 priorités de la semaine** et **les objectifs du mois**, modifiables sur place |
| **Clients** | Mails · Suivi client · Support | Boîte mail (« Qui répond », notes internes, « En faire une idée »), relances, tickets |
| **Tâches** | Tâches du mois · Idées | Listes à cocher par personne (les deux visibles), avancement « 13 / 43 chapitres », étoile « prioritaire cette semaine » ; boîte à idées (votes, demandes clients, transformation en tâche) |
| **Communication** | Calendrier · À annoncer · Médias | Publications par réseau ; contenus sortis à transformer en publications (kit com, plan, brouillons IA, résultats) ; visuels et vidéos |
| **Chiffres** | Comptes · Académie | Stripe par produit, frais, remboursements, MRR, dépenses, export CSV ; utilisation des parcours de l'Académie (apprenants, chapitres, exercices qui bloquent, simulateur) |
| **Réglages** | Notifications et IA · Qui fait quoi | Notifications par appareil, guide de ton ; fiche des rôles et rituels |

Sur téléphone, la barre du bas donne Accueil, Clients, Tâches et Com ;
« Plus » ouvre les autres rubriques.

L'encart « Installer l'application » (`components/equipe/InstallerApp.tsx`),
en tête de l'Accueil et des Réglages, explique l'installation selon
l'appareil : bouton direct sur Android et sur ordinateur (Chrome, Edge),
gestes illustrés sur iPhone et iPad (Safari obligatoire). Il disparaît une
fois l'application installée.

Les pages Mails, Suivi client, Support et Académie ne sont pas dupliquées : `app/equipe/{emails,clients,support,academie}`
réexporte la page d'administration. Dans l'espace équipe, `AuthLayout` et
`AdminBackButton` lisent le contexte `components/equipe/cadre.tsx` et
s'effacent : c'est la navigation de l'espace qui s'affiche.
| Tâches et priorités | `/equipe/taches` | Vue par mois, par personne ou par statut ; tâches récurrentes ; 3 priorités par semaine |
| Boîte à idées | `/equipe/idees` | Par produit, votes, demandes clients, discussion, transformation en tâche |
| Fiches de sortie | `/equipe/sorties` | Un contenu livré = une fiche : kit com, plan de diffusion, brouillons IA, médias, résultats |
| Calendrier éditorial | `/equipe/calendrier` | Instagram, TikTok, LinkedIn, newsletter, email ; texte et médias prêts à copier |
| Médiathèque | `/equipe/medias` | Fichiers sur Vercel Blob (jusqu'à 2 Go), statuts, retours qui deviennent des tâches |
| Comptes | `/equipe/compta` | Stripe par produit, frais, remboursements, MRR, dépenses saisies, export CSV |
| Académie | `/equipe/academie` | Réexporte `/admin/regions/suivi` : apprenants actifs, achèvement et décrochage par chapitre, exercices qui bloquent, simulateur |
| Rôles et objectifs | `/equipe/roles` | La fiche des rôles, les rituels, les objectifs du mois (mesurés seuls) |
| Réglages | `/equipe/reglages` | Notifications par appareil et par catégorie, heures de silence, guide de ton de l'IA |

## Le circuit d'une sortie

1. **La fiche se crée**, à la main, par celui qui a produit le contenu.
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

### Création des fiches

Les fiches se créent **à la main** (« Nouvelle fiche »), quand un contenu sort
et qu'il mérite d'être annoncé. Un import automatique (CHANGELOG, versions
de MyOsteoflow, chapitres) a été essayé puis retiré : il noyait les vraies
sorties sous les correctifs et le travail interne.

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

Chaque tentative d'envoi est inscrite dans `equipe_push_journal` (un appareil,
une issue : envoyée, refusée, appareil désabonné, catégorie coupée, heure de
silence, aucun appareil, clés absentes), visible dans **Réglages →
Dernières notifications** et purgée après 30 jours. « Envoyée » veut dire
acceptée par Apple ou Google : si rien ne s'affiche, la cause est sur le
téléphone. Les notifications partent en urgence « high » : en « normal »,
Android en économie d'énergie et iOS peuvent les retarder ou les abandonner.

Générer la paire une fois : `npx web-push generate-vapid-keys`. Changer de
clés invalide tous les abonnements (il faut réactiver sur chaque appareil).

## Tâches planifiées (`vercel.json`)

| Route | Quand (UTC) | Rôle |
|---|---|---|
| `/api/equipe/cron/quotidien` | 5 h 30 chaque jour | Tâches et dépenses récurrentes, échéances, point du matin, relances |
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

## Tâches et priorités

Une priorité **est** une tâche marquée d'une étoile (`equipe_taches.prioritaire`),
**sans date** : elle reste prioritaire jusqu'à ce qu'elle soit cochée ou qu'on
retire l'étoile. Une première version liait l'étoile à une semaine
(`priorite_semaine`, conservée mais inutilisée) : une tâche non finie
disparaissait alors des priorités le lundi suivant.

Les priorités de l'Accueil affichent, pour chacun, ses tâches étoilées
ouvertes et celles terminées depuis lundi (barrées). « Nouvelle priorité » y
crée une tâche déjà étoilée. Au-delà de trois priorités ouvertes, un
avertissement invite à retirer des étoiles : si tout est prioritaire, plus rien
ne l'est.

L'avancement (`progress_current` / `progress_total`, unité dans
`progress_label`) se règle dans la fiche de la tâche et avance d'un clic
(+1). Avancer passe la tâche « en cours » ; atteindre le total la termine.

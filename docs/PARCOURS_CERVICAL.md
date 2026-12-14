# Parcours cervical

Deuxième parcours régional, après le lombaire. Directives communes à tous les
parcours : `docs/PARCOURS_REGIONAUX.md`, section « Créer un nouveau parcours
régional ».

## L'objectif

Permettre une **prise en charge complète** du patient qui consulte pour le
cou : de la question « est-ce que cela relève de moi ? » jusqu'au suivi et à
la réorientation, en passant par les céphalées, les vertiges, le bras et le
traumatisme, qui font l'essentiel des consultations cervicales difficiles.

Le parcours se suit seul, sans avoir fait le lombaire. Les notions
strictement identiques (calcul des rapports de vraisemblance, biais du
praticien) tiennent en un rappel court avec un lien vers le chapitre lombaire.

## Statut

- **9 décembre 2026** : sommaire validé. Les outils et sources cités
  ci-dessous sont des pistes : chacun est vérifié à la source au moment
  d'écrire le chapitre.
- **Lot 1 rédigé et en base** (module `cervical` en brouillon, migration
  `20261209_cervical_01_comprendre_trier.sql`) : `epidemiologie`,
  `classification`, `valeur-des-tests`, `drapeaux-rouges`. Au passage, la
  fiche du test de Sharp-Purser a été corrigée (Uitvlugt 1988 : Se 69 %,
  Sp 96 %).
- **Lot 1 mis en scène** (`20261209_cervical_02_mise_en_scene_lot1.sql`) :
  personnages et répliques à chaque section, 8 visuels interactifs (courbe
  d'un épisode, trois faits, les quatre grades, les quatre catégories, tests
  du bras, clusters de Wainner et de Cook, conduite graduée), tests placés
  dans leur section, mode animé. Méthode retenue : chaque lot est mis en
  scène juste après sa rédaction.
- **Plans d'ouverture du lot 1** (`public/plans/cervical-ch1-ouverture` à
  `ch4`) et leurs scènes dialoguées
  (`20261210_cervical_03_scenes_ouverture_lot1.sql`). Les plans des chapitres
  1 et 4 servent de couverture aux parties « Comprendre » et « Trier ».
- **Lot 2 rédigé et en base** (10 décembre,
  `20261210_cervical_04_trier_lot2.sql`) : `traumatisme` (règle canadienne,
  NEXUS, sujet âgé), `arteres-cervicales` (dissection, risque réel, tests
  positionnels abandonnés, décret 2007-435), `myelopathie` (signes, cluster de
  Cook, sévérité mJOA et conduite AO Spine), `douleur-non-cervicale` (cœur,
  apex pulmonaire, méningite, hémorragie méningée, artérite à cellules
  géantes, thyroïdite subaiguë). Sources lues pour chaque chiffre ; Légifrance
  refusant les robots, le décret a été lu dans sa version publiée par l'ARS.
- **Lot 2 mis en scène** (`20261210_cervical_05_mise_en_scene_lot2.sql`) :
  personnages et répliques, 10 visuels (règle canadienne en frise, compteur
  NEXUS, barres des deux règles, signes d'alerte de la dissection, avant tout
  geste, ce que raconte le patient myélopathique, sévérité et conduite,
  conduite à tenir, compteur des signes de méningite, conduite graduée), tests
  médullaires et cluster de Cook placés, scènes d'ouverture, mode animé.
- **Plans d'ouverture du lot 2** (`public/plans/cervical-ch5-ouverture` à
  `ch8`), posés sur les scènes d'ouverture
  (`20261210_cervical_06_plans_lot2.sql`).
- **Lot 3 rédigé et en base** (11 décembre, `20261210_cervical_07_lot3.sql`) :
  `rhumatismes` (charnière C1-C2 de la polyarthrite, tests de la charnière
  haute, rachis ankylosé, pseudopolyarthrite et critères EULAR/ACR 2012, dent
  couronnée), `anamnese` (récit, carte des symptômes, tête, bras,
  traumatisme, questions systématiques, attentes), `drapeaux-jaunes` (renvoi
  au lombaire pour les outils communs, pronostic du coup du lapin, facteurs
  de Walton, règle de Ritchie, NDI), `examen-physique` (mobilité,
  flexion-rotation, flexion cranio-cervicale, erreur de repositionnement,
  palpation selon Seffinger). Trois formulations adoucies à la relecture des
  sources (aggravation de l'atteinte C1-C2, fiabilité de la palpation du
  mouvement, seuil du test de flexion-rotation).
- **Lot 3 mis en scène** (`20261210_cervical_08_mise_en_scene_lot3.sql`) :
  personnages et répliques, 11 visuels (fragile ou imitateur, déficit des
  rachis ankylosés, barème de la pseudopolyarthrite, trois objectifs de
  l'anamnèse, céphalée cervicogénique comparée à la migraine, questions
  systématiques, ce qui prédit après un coup du lapin, règle de Ritchie,
  chiffres du test de flexion-rotation, paliers du test cranio-cervical,
  deux usages de la palpation), tests placés, scènes d'ouverture sans plan,
  mode animé. Mme Roux garde sa céphalée gauche du chapitre « Classification ».
- **Plans d'ouverture du lot 3** (`public/plans/cervical-ch9-ouverture` à
  `ch12`), posés sur les scènes d'ouverture
  (`20261211_cervical_09_plans_lot3.sql`).
- **Lot 4 rédigé et en base** (13 décembre, `20261213_cervical_10_lot4.sql`) :
  `examen-neurologique` (racines C5 à T1, racine ou moelle, test
  neurodynamique avec les critères de Wainner et la règle des trois
  conditions du lombaire, cluster de Wainner, quand le déficit change la
  conduite), `mecanismes-douleur` (renvoi au lombaire pour la grille,
  douleur radiculaire ou projetée selon Dwyer 1990 et Cooper 2007,
  hypersensibilité après un coup du lapin selon Sterling 2003 et 2005),
  `profil-reponse` (Childs 2004, Fritz et Brennan 2007, première intention
  par catégorie et par phase selon les recommandations de 2017, phase jugée
  à l'irritabilité, trois profils retrouvés, règle de Cleland non validée en
  2010), `croiser-les-axes` (quatre questions version cou, grille remplie sur
  M. Benali, Camille et Mme Roux, conclusion en quatre lignes). Le texte
  complet des recommandations de 2017 a été lu pour les premières intentions
  et le lien phase et irritabilité. Aucune sensibilité du cluster de Wainner
  n'est citée (24 % correspond à quatre tests sur quatre, pas à trois).
- **Lot 4 mis en scène** (`20261213_cervical_11_mise_en_scene_lot4.sql`) :
  personnages et répliques, 13 visuels (racines C5 à T1, racine ou moelle,
  cluster de Wainner, déficit qui change la conduite, radiculaire ou
  projetée, hypersensibilité après un coup du lapin, trois repères au
  cabinet, première intention, irritabilité, de l'irritabilité au profil,
  règle de Cleland, quatre questions, grille sur trois patients), tests et
  cluster placés, scènes d'ouverture sans plan, mode animé. M. Benali a une
  radiculopathie C6 droite.
- **Plans d'ouverture du lot 4** (`public/plans/cervical-ch13-ouverture` à
  `ch16`), posés sur les scènes d'ouverture
  (`20261213_cervical_12_plans_lot4.sql`).
- **Prochain lot** : le répertoire des tableaux cliniques, en commençant par
  la radiculopathie cervicale.

## Sommaire proposé

Même ossature que le lombaire (les quatre axes : sécurité, mécanisme, profil,
risque), répertoire des tableaux propre au cou.

### Comprendre

| Chapitre | Contenu | Pistes de sources |
|---|---|---|
| La cervicalgie en chiffres | Fréquence, évolution, récidive, ce que ces chiffres changent dans le discours au patient | Global Burden of Disease, cohortes de pronostic |
| Les catégories de cervicalgie | Quatre catégories : mobilité réduite, trouble de la coordination (coup du lapin), céphalée, douleur irradiée ; aiguë, subaiguë, chronique | JOSPT 2017 (Blanpied) |
| Décider avec des probabilités | Rappel court, puis ce que valent les tests cervicaux | Revues de précision diagnostique |
| Cas final | | |

### Trier

| Chapitre | Contenu | Pistes de sources |
|---|---|---|
| Drapeaux rouges cervicaux | Ce qu'ils valent, conduite graduée | Revues de drapeaux rouges, IFOMPT |
| Après un traumatisme : faut-il une radio ? | Règle canadienne de la colonne cervicale, critères NEXUS, sujet âgé et chute de sa hauteur | Stiell 2001 et 2003, Hoffman 2000 |
| Dissection artérielle et manipulation | Signes d'alerte, cadre de raisonnement avant tout geste cervical, consentement, ce que dit vraiment le risque | Cadre IFOMPT 2020 |
| La myélopathie cervicale | Fréquente, lente, souvent ratée : signes, cluster clinique, urgence ou non | Cook 2010, AO Spine |
| Quand la douleur ne vient pas du cou | Cœur, tumeur de l'apex pulmonaire, méningite, hémorragie méningée, artérite temporale, thyroïde | Recommandations spécifiques à chaque cause |
| Rhumatismes inflammatoires et cou | Atteinte C1-C2 de la polyarthrite, spondyloarthrite, pseudopolyarthrite rhizomélique | Recommandations EULAR |

### Interroger et examiner

| Chapitre | Contenu | Pistes de sources |
|---|---|---|
| L'anamnèse cervicale structurée | Céphalées, vertiges, bras, traumatisme, sommeil, déglutition, signes médullaires | JOSPT 2017 |
| Drapeaux jaunes et pronostic | Outils de repérage, poids particulier dans le coup du lapin, Neck Disability Index | Sterling, Walton, Carroll |
| L'examen physique cervical | Mobilité, flexion-rotation, segments, fléchisseurs profonds, membre supérieur | JOSPT 2017, Jull |
| Examen neurologique du membre supérieur | Racines C5 à T1, signes médullaires (Hoffmann, réflexes vifs), tests neurodynamiques du membre supérieur | Wainner 2003 |

### Classer pour décider

| Chapitre | Contenu |
|---|---|
| Quel mécanisme de douleur domine ? | Rappel de la grille, puis le cou : douleur nociplastique après coup du lapin, radiculopathie |
| Quel profil de réponse au traitement ? | Les profils appliqués au cou |
| La grille de décision | Croiser les axes pour le cou |

### Répertoire des tableaux cliniques

| Chapitre | Contenu | Pistes de sources |
|---|---|---|
| Radiculopathie cervicale | Cluster de Wainner, évolution, quand adresser | Wainner 2003, JOSPT 2017 |
| Cervicalgie mécanique et douleur facettaire | Ce qu'on peut affirmer, ce qu'on ne peut pas | Revues sur les blocs facettaires |
| Le coup du lapin | Classification québécoise, pronostic, prise en charge par phase | Spitzer 1995, Sterling |
| Céphalée cervicogénique | Critères, test de flexion-rotation, la distinguer de la migraine et de la céphalée de tension | ICHD-3, Hall |
| Vertiges et cou | Vertige cervicogénique, vertige positionnel paroxystique bénin (manœuvres), signes centraux à ne pas manquer | Recommandations sur le vertige positionnel, HINTS |
| Instabilité cranio-cervicale | Polyarthrite, trisomie 21, après traumatisme : quand ne pas toucher | IFOMPT |
| Le torticolis aigu | Tableau, évolution, ce qu'on fait | |
| Le cou et l'épaule | Tri cou ou épaule, douleur projetée | |
| Autres diagnostics de voisinage | Défilé thoracobrachial, articulation temporo-mandibulaire, nerfs du membre supérieur (canal carpien, double compression), charnière cervico-thoracique | |
| Le rachis cervical opéré | Arthrodèse, prothèse discale : ce qui change pour le praticien | |

### Traiter

| Chapitre | Contenu | Pistes de sources |
|---|---|---|
| Ce que recommandent réellement les guidelines | Par catégorie et par durée | JOSPT 2017, Ontario (OPTIMa), NICE si pertinent |
| Thérapie manuelle cervicale et thoracique | Mobilisation, manipulation, thoracique pour le cou, bénéfice et risque | Cochrane, JOSPT 2017 |
| Exercice | Fléchisseurs profonds, renforcement, contrôle sensorimoteur (vertiges, coup du lapin) | Jull, Treleaven |
| Adjuvants | Neurodynamique, puncture sèche, traction, collier : ce qui sert, ce qui ne sert pas | |
| Éducation et adaptation au profil | Discours après un traumatisme, peur du mouvement, rassurer sans minimiser | |
| Cas final | | |

### Situations particulières

| Chapitre | Contenu |
|---|---|
| L'enfant et l'adolescent | Torticolis, syndrome de Grisel, plagiocéphalie, ce qui doit inquiéter |
| Le sujet âgé | Fracture de l'odontoïde après une chute, myélopathie, polymédication |
| Le sportif | Traumatismes de contact, brûlure du plexus (« burner »), retour au jeu |
| Le travail et les écrans | Ce que dit la littérature sur la posture, aménagement, maintien en emploi |
| Cas final | |

### Déjouer les pièges

| Chapitre | Contenu |
|---|---|
| Les tests qu'il faut cesser d'utiliser | Tests artériels de préposition, tests de « blocage » |
| Les fausses croyances | « Usure », « posture », « vertèbre déplacée », « cou de texto » |
| Pourquoi tout semble marcher | Rappel court, exemples cervicaux |

### Orienter

| Chapitre | Contenu |
|---|---|
| Ce que le médecin propose | Médicaments, infiltrations, chirurgie |
| L'imagerie cervicale | Quand la demander, lire un compte rendu (arthrose, protrusions) |
| Réorienter : qui, quand, comment | Urgences, ORL, neurologue, rhumatologue, médecin traitant |
| Cas final | |

### Intégrer

| Chapitre | Contenu |
|---|---|
| L'arbre de décision cervical | Grille en quatre axes, comme le lombaire |

## Les personnages

Mêmes guides que le lombaire (ostéopathes, scientifique, gourou), nouveaux
patients. Les noms déjà pris par le lombaire (Léa, Mme Lefèvre, M. Garnier…)
ne sont pas réutilisés.

| Personnage (id) | Profil | Rôle dans le parcours |
|---|---|---|
| Mme Roux (`roux`) | 38 ans, graphiste | Céphalée cervicogénique, travail sur écran, posture |
| M. Benali (`benali`) | 46 ans, plombier | Radiculopathie, examen neurologique, cluster de Wainner |
| Camille (`camille`) | 27 ans, commerciale | Coup du lapin, règle canadienne, pronostic |
| Mme Colin (`colin`) | 76 ans, retraitée | Vertiges, peur de tomber, fracture du sujet âgé |
| M. Vasseur (`vasseur`) | 64 ans, professeur retraité | Mains maladroites : le piège de la myélopathie |
| M. Diallo (`diallo`) | 31 ans, infirmier de nuit, rugby le week-end | Le sportif (brûlure du plexus, retour au jeu), le cou et l'épaule, le torticolis aigu |
| La vertèbre cervicale (`cervicale`) | Personnage anatomique | Mécanismes, à la première personne |

Images livrées le 9 décembre (`public/personnages/<id>/`, originaux dans
`Parcours animés/4-livrees/personnages/` sur le Mac, planches dans
`1-references/`). Attitudes communes : neutre, douleur (main sur la nuque), inquiet, raconte,
reflechit, soulage. Attitudes propres : `roux/cephalee`, `roux/ecran`,
`benali/bras`, `benali/main-sur-tete`, `camille/raide`, `colin/vertige`,
`vasseur/boutons`. Vertèbre : neutre, inquiet, perplexe, fier.

Diversité : le guide reste l'ostéopathe femme pour tout le parcours cervical,
et le parcours lombaire n'est pas retouché. La variété passe par les patients
des chapitres à venir : M. Diallo est le premier (attitudes communes plus
`diallo/bras-ballant` et `diallo/pret`, livrées le 11 décembre et déclarées
dans `lib/personnages.ts`).

## Ce qui reste à décider

- Les plans des lots suivants : prompts déposés avec chaque lot, dans
  `2-a-generer`. Sans plan, une partie n'a pas de couverture.
- Les briques à créer : tests cervicaux manquants dans `orthopedic_tests`,
  questionnaires (Neck Disability Index, Dizziness Handicap Inventory),
  exercices.

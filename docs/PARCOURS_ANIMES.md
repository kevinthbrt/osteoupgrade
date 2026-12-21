# Parcours animés

Comment transformer les parcours régionaux (`/regions`, voir
`docs/PARCOURS_REGIONAUX.md`) en un module d’apprentissage vivant, avec un
aspect « jeu vidéo », en s’appuyant sur les personnages cartoon créés pour la
communication d’OsteoUpgrade et de MyOsteoflow.

Ce document garde la façon de faire, les idées retenues et celles qui ne le
sont pas (ou pas encore), pour ne pas rediscuter ce qui a déjà été tranché.

Maquette de référence : page privée « Parcours lombaire animé »
(https://claude.ai/artifact/NYTBeitvrvo1Dra184onWk). Elle montre la page de
parcours, l’exercice sur la colonne, le simulateur, une scène d’ouverture et
la fin de chapitre.

## Reprise du travail : où on en est

À lire en premier pour reprendre le chantier, dans une nouvelle session comme
après un compactage. Mis à jour le 29 novembre 2026.

### La ligne directrice

1. **Le cours d’abord, l’animation ensuite.** Le parcours lombaire a été
   audité et corrigé (`docs/AUDIT_PARCOURS_LOMBAIRE.md`) : 42 chapitres, à
   jour de la littérature. Le texte est la valeur de la formation : on le met
   en scène, on ne le dilue pas.
2. **Objectif pédagogique** : un thérapeute manuel doit tout savoir de la
   région, reconnaître chaque tableau et adapter son traitement.
3. **On met en scène chapitre par chapitre**, dans l’ordre du parcours,
   avec des images créées au fil de l’eau pour chaque chapitre.
4. **Deux façons de montrer** : les personnages découpés pour tout ce qui
   réagit (exercices, scènes à choix), les plans (scènes entières illustrées)
   pour les moments forts. Si un personnage découpé rend mal sur un décor, on
   passe à un plan par réplique.

### Les préférences de l’équipe

- Rédaction : règles de `CLAUDE.md` (pas de tiret cadratin ni demi-cadratin,
  apostrophes et guillemets français).
- Le parcours lombaire est **publié** depuis le 21 décembre 2026
  (migration `20261221_academie_ouverture_lombaire.sql`) : toute migration de
  contenu lombaire est vue aussitôt par les abonnés. Le parcours cervical reste
  en brouillon, et ses migrations s’appliquent directement en base ; l’équipe
  relit sur le site (aperçu Vercel de la PR).
- Toute affirmation scientifique ajoutée est vérifiée à la source avant
  d’entrer en base.
- **L’équipe génère les images elle-même** avec ChatGPT ; Claude écrit les
  prompts, puis intègre et range les images.

### La mise en évidence du texte

Les sections longues gagnent à être balisées, sans changer un mot du texte.
Quatre procédés, définis dans `app/globals.css` (`.region-html`) :

| Balise | Usage | Rendu |
|---|---|---|
| `<mark>` | L’idée essentielle d’un paragraphe, une ou deux au plus | Surligneur jaune, qui se dessine à l’apparition |
| `<span class="chiffre">` | Un chiffre clé | Violet, gras |
| `<strong>` | Un terme ou un intitulé (« Premier fait ») | Gras, plus foncé |
| `<span class="alerte">` | Un signe grave, dans les chapitres de tri | Rouge, gras |

À poser à chaque chapitre mis en scène, par une migration qui vérifie que le
texte lu, une fois les balises retirées, n’a pas changé (modèle :
`20261129_lombaire_23_relief_chapitre1.sql`). Fait pour les chapitres 1 à 26
(pour les 2 et 3, dans la migration qui anime le chapitre).

### Les tests et clusters dans leur section

Dans un chapitre animé, un test ou un cluster lié au chapitre
(`region_chapter_tests`, `region_chapter_clusters`) s’affiche dans l’encart
de la section qui en parle, sous un intitulé « À l’examen » : une fiche
dépliable avec les valeurs (Se, Sp, RV), la note du chapitre, la
réalisation, la vidéo (lue sur place) et l’intérêt. La colonne
`section_index` porte l’`order_index` de la section ; sans elle, le test
reste en bas de page. Un test membre d’un cluster placé dans la même section
s’affiche dans la fiche du cluster, pas à côté
(`components/regions/anime/OutilsSection.tsx`).

À faire à chaque chapitre animé qui a des tests : les placer dans la
migration du chapitre. Placement des chapitres 3 à 22 :
`20261203_lombaire_68_tests_dans_les_sections.sql`. La règle de Flynn
(« Thérapie manuelle lombaire ») est placée dans sa section par la migration
du chapitre. Reste en bas de page « Les tests qu’il faut cesser
d’utiliser », à placer quand il sera animé.

### Les visuels interactifs dans les sections

**Règle de l’équipe : à chaque chapitre mis en scène, passer chaque section
au crible.** Ce qui se voit mieux qu’il ne se lit (deux tableaux qui se
ressemblent, une séquence, des critères qui se comptent, des notions à
distinguer, un calcul) devient un visuel interactif dans l’encart, posé par
la migration du chapitre. Un gros pavé de texte qui énumère est le signal.

La colonne `region_chapter_sections.visuels` (jsonb, tableau) les décrit ; le
texte en base n’est pas modifié. Chaque visuel s’accroche à un bloc du texte
(`paragraphe`, index du `<p>` à partir de 0) : il s’affiche juste après, ou à
sa place avec `remplace: true` (`jusqua` étend le remplacement aux blocs
suivants, inclus). Le texte remplacé reste lisible derrière « Lire en
texte ». Composants dans `components/regions/anime/visuels/`, types dans
`types.ts` :

- `comparatif` : deux colonnes ou plus (`a` et `b`, ou `valeurs`), un
  critère révélé à chaque clic, un `pied` pleine largeur ; sur mobile, un
  bloc par critère ;
- `frise` : une séquence dévoilée étape par étape ; `accent` pour l’étape à
  retenir, `ton` (`alerte`, `attention`, `calme`) pour des niveaux de
  gravité ;
- `cartes` : des cartes à retourner, la question ou le nom devant,
  l’explication derrière (`emoji` facultatif, `intro` au-dessus) ;
- `compteur` : des critères à cocher, le verdict suit le nombre coché
  (`paliers` par `min`), un item `fort` impose `si_fort` à lui seul ;
- `echelle_rv` : un test choisi parmi quelques-uns (valeurs reprises de ses
  fiches), la probabilité avant le test, et les deux issues côte à côte
  (RV+ si positif, RV− si négatif), avec le verdict des seuils du chapitre 3.
  Ne jamais mettre RV+ et RV− sur une même échelle : c’est le résultat qui
  décide lequel s’applique ;
- `faux_positifs` : mille patients testés, la part de vrais malades parmi
  les positifs selon la fréquence de la maladie ;
- `centralisation` : silhouette de dos schématique, la douleur suit les
  séries de répétitions (centralisation, périphérisation, rien).

Les textes d’un visuel reprennent le chapitre, sans rien y ajouter qui n’y
soit pas : un seuil, une valeur ou un conseil absent du texte n’entre pas
dans un visuel. Pas d’anatomie fine : des schémas logiques et des
silhouettes simples. Un nouveau type se crée quand aucun des existants ne
convient, et s’ajoute à cette liste.

Faits : pilote (`20261203_lombaire_69_visuels_pilote.sql`, chapitres 3, 10
et 16), puis passage au crible des chapitres 1 à 22
(`20261203_lombaire_71_visuels_chapitres_1_a_22.sql`) : 41 visuels dans 40
sections. Depuis le lot 2, chaque migration de chapitre pose ses visuels.

### Le circuit d’une image

1. Claude écrit le prompt dans `Osteoupgrade PUB/Parcours animés/2-a-generer/`
   sur le Mac de l’équipe (machine `air-de-kevin`, accessible quand le dossier
   est partagé avec la session), avec la planche à joindre et le regard.
2. L’équipe génère l’image et l’envoie dans la conversation.
3. Claude la convertit en WebP (1600 px de large au plus pour un décor ou un
   plan, rognée à son contenu pour un personnage) et la place dans
   `public/decors/`, `public/plans/` ou `public/personnages/<personnage>/`.
   Pour un personnage : ajouter l’expression dans `lib/personnages.ts`, et son
   regard dans `REGARDS` s’il n’est pas de face.
4. Commit et push sur la branche de la PR.
5. Copie sur le Mac dans `4-livrees/<decors|plans|personnages>/`, en PNG,
   récupérée depuis GitHub avec le compte de l’équipe
   (`gh api -H "Accept: application/vnd.github.raw" repos/kevinthbrt/osteoupgrade/contents/<chemin>?ref=<branche>`).
6. Suppression du prompt dans `2-a-generer`, qui ne garde que ce qui reste à
   faire.

### État d’avancement

- **Fait** : lecteur pas à pas, personnages, décors, plans, scènes à choix,
  « Que dites-vous au patient ? », « Trouvez le niveau », sons, progression
  (points, série, badges), entraînement au simulateur. Chapitre pilote animé : « Les
  fausses croyances ». Patient renommé M. Dupont (`dupont`).
- **Livré** : décors `cabinet` et `salle-attente`, plans `ch1-ouverture`,
  `ch2-ouverture` à `ch18-ouverture`,
  personnage `scientifique` (`presente`), attitudes `osteo/attention` et
  `dupont/inquiet`.
- **Chapitres animés** : « Les fausses croyances » (pilote), « La lombalgie
  en chiffres » (`20261129_lombaire_22_chapitre1_anime.sql`) et « Trois
  catégories, pas cinquante » (`20261129_lombaire_24_chapitre2_anime.sql` :
  scène « Trois bacs », que_dire « On ne trouve rien ? », tri « Dans quel
  bac ? », QCM « Où en est-il ? » sur la grille HAS) et « Décider avec des
  probabilités » (`20261129_lombaire_26_chapitre3_anime.sql` : scène « Lasègue
  positif » avec le scientifique, que_dire « Donc j’ai une hernie ? », tri
  « Exclure ou confirmer ? » par rapports de vraisemblance ; calculateur et QCM
  replacés dans le fil) et « Drapeaux rouges : ce qu’ils valent vraiment »
  (`20261129_lombaire_29_chapitre4_anime.sql` : ouverture « Trente cases »
  dans la salle d’attente, première histoire à choix du parcours « Réglé
  depuis quatre ans » avec trois fins, vrai-faux « Drapeau ou pas ? »,
  que_dire « Ce qui doit vous faire revenir », tri existant en clôture) et
  « Le syndrome de la queue de cheval »
  (`20261129_lombaire_31_chapitre5_anime.sql` : ouverture « Un sur cent
  mille », que_dire « La bonne question » sur la formulation, histoire à
  choix « Depuis hier » avec trois fins, vrai-faux existant en clôture),
  appliquées le 29 novembre 2026 ; « Quand la douleur lombaire ne vient pas
  du dos » (`20261130_lombaire_33_chapitre6_anime.sql` : ouverture « Rien ne
  bouge », tri « Ça bouge ou pas ? », histoire à choix « Une masse qui bat »
  avec trois fins, tri final « D’où vient la douleur ? » à cinq organes) et
  « Reconnaître une lombalgie inflammatoire »
  (`20261130_lombaire_35_chapitre7_anime.sql` : ouverture « Quatre heures du
  matin », tri « Mécanique ou inflammatoire ? », QCM ASAS existant, cas à
  compter « Combien de critères ? », QCM « Le bon courrier ») et
  « L’anamnèse lombaire structurée » (`20261130_lombaire_38_chapitre8_anime.sql` :
  ouverture « Ça descend dans la jambe », tri « Dans quel temps ? » à six
  catégories, que_dire « Ça me réveille la nuit » avec Thomas, histoire à
  choix « Ce qu’il croit », QCM « En sortant de l’interrogatoire ») et
  « Drapeaux jaunes et stratification du risque »
  (`20261130_lombaire_41_chapitre9_anime.sql` : ouverture « Ne plus jamais se
  pencher », tri « Quel drapeau ? », QCM « Que disent les essais ? »,
  que_dire « Plus jamais se pencher ? », QCM « Ce que le repérage change »),
  appliquées le 30 novembre 2026 ; « L’examen physique lombaire »
  (`20261202_lombaire_46_chapitre10_anime.sql` : entrée de Mme Martin,
  ouverture « Ça a quitté la cuisse » sur la centralisation, tri « Que fait
  la douleur ? », que_dire « Une vertèbre déplacée ? », QCM « Avant de
  traiter » sur le signe comparable) et « Examen neurologique et tests
  neurodynamiques » (`20261202_lombaire_48_chapitre11_anime.sql` : entrée de
  Mme Lefèvre, ouverture « Ça tire », tri « Quelle racine ? », vrai-faux
  « Positif ou pas ? », histoire à choix « Le pied qui accroche », QCM « Ce
  que vous notez ») et « Quel mécanisme de douleur domine ? »
  (`20261202_lombaire_50_chapitre12_anime.sql` : ouverture « Lequel fait
  mal ? », scène « Le DN4 de M. Dupont » et QCM « Combien sur dix ? »,
  que_dire « C’est dans ma tête ? » avec Mme Lefèvre, histoire à choix
  « L’étiquette » avec Mme Martin, tri existant en clôture) et « Quel profil de
  réponse au traitement ? » (`20261202_lombaire_52_chapitre13_anime.sql` :
  ouverture « Six semaines » avec Mme Martin, QCM « Avant le profil » avec
  Thomas, vrai-faux « Changer de cap », histoire à choix « On arrête ? »
  avec M. Dupont, que_dire « Mais j’ai quoi, alors ? » avec Mme Lefèvre,
  tri existant en clôture), appliquées le 2 décembre 2026 ; « La grille de
  décision » (`20261202_lombaire_54_chapitre14_anime.sql` : ouverture « Le
  verdict » avec M. Dupont, tri « Quel axe ? », QCM « La ligne qui
  manque », vrai-faux « Comparer ce qui se compare » sur l’EIFEL et
  l’Oswestry, cas pas à pas existant en clôture), appliquée le 3 décembre
  2026 ; « Radiculopathie et conflit disco-radiculaire »
  (`20261203_lombaire_56_chapitre15_anime.sql` : ouverture « Jusqu’où ? »
  avec Mme Martin, tri « Référée, radiculalgie ou radiculopathie ? »,
  que_dire « Une hernie pareille » avec M. Dupont, histoire à choix « Plus
  bas » avec Thomas, vrai-faux « Ce que disent les essais », cas guidé
  existant en clôture) et « Sténose lombaire dégénérative »
  (`20261203_lombaire_58_chapitre16_anime.sql` : ouverture « Le caddie »
  avec M. Dupont, QCM existant « Neurogène ou vasculaire », histoire à choix
  « Trois suspects » avec Mme Lefèvre, que_dire « En fauteuil ? », tri
  « Sténose, artérite ou hanche ? ») et « Douleur discogénique et lombalgie
  non spécifique » (`20261203_lombaire_60_chapitre17_anime.sql` : ouverture
  « En barre » avec Thomas, vrai-faux « Ce qu’on peut affirmer », histoire à
  choix « Le bon sens » avec M. Dupont (une préférence en flexion),
  que_dire « Dégénérescence » avec Mme Martin, tri « Changer
  d’hypothèse ? » ; essai d’O’Keeffe dit randomisé, point clé sur les mots
  ramené à la perception du patient) et « Douleur facettaire lombaire »
  (`20261203_lombaire_62_chapitre18_anime.sql` : ouverture « Le plan de
  travail » avec Mme Lefèvre, vrai-faux « Ce qui a tenu », histoire à choix
  « L’extension interdite » avec Mme Lefèvre, tri « Facette, sténose ou
  spondylolyse ? », que_dire « La radiofréquence » avec Mme Martin ; points
  clés complétés), appliquées le 3 décembre 2026.
- **Lot 1 (chapitres 19 à 22)**, fait d’un trait, appliqué le 3 décembre
  2026 :
  - « Instabilité clinique, spondylolyse et spondylolisthésis »
    (`20261203_lombaire_64_chapitre19_anime.sql` : ouverture « Ça lâche »
    avec Thomas, QCM « Ce que dit la règle », histoire à choix « Le test
    négatif » avec Mme Martin, mère d’une gymnaste, que_dire « Ma vertèbre
    a glissé » avec Mme Lefèvre, tri « Instabilité, lyse ou glissement ? » ;
    les quatre critères de Hicks nommés, délai de l’adolescent aligné) ;
  - « Ceinture pelvienne et sacro-iliaque »
    (`20261203_lombaire_65_chapitre20_anime.sql` : ouverture « Juste là »
    avec Mme Martin, QCM « Par où commencer ? », vrai-faux « Ce qui porte
    l’information », calculateur replacé après la grossesse, que_dire « Mon
    bassin est décalé », histoire à choix « À bascule » avec Thomas ;
    cluster de Laslett corrigé : deux positifs sur quatre) ;
  - « Les diagnostics de voisinage »
    (`20261203_lombaire_66_chapitre21_anime.sql` : ouverture « Sur l’os »
    avec M. Dupont, histoire à choix « Le traitement d’épreuve », tri
    « Quel voisin ? », que_dire « Mon psoas » avec Mme Martin ; point clé
    sur Maigne ramené à une hypothèse, point clé ajouté sur le psoas) ;
  - « Hanche et fesse : quand la douleur n’est pas lombaire »
    (`20261203_lombaire_67_chapitre22_anime.sql` : ouverture « Ma
    sciatique » avec Mme Martin, que_dire « Une piqûre ? », vrai-faux « Le
    piriforme », tri « Dos ou hanche ? », histoire à choix « Après la
    chute » avec Mme Lefèvre ; points clés précisés).
  Plans `ch19-ouverture` à `ch22-ouverture` intégrés le 3 décembre
  (`20261203_lombaire_72_plans_chapitres_19_a_22.sql`).
- **Lot 2, chapitres 23 à 26** (3 décembre), chacun avec ses visuels
  interactifs :
  - « La fracture vertébrale ostéoporotique »
    (`20261203_lombaire_74_chapitre23_anime.sql` : ouverture « Le sac de
    courses » avec Mme Lefèvre, histoire à choix « En attendant le
    résultat », que_dire « Je n’ose plus bouger », vrai-faux « Ce qui protège
    vraiment », tri « Quel niveau ? ») ;
  - « Le rachis lombaire opéré » (`…_75_chapitre24_anime.sql` : ouverture
    « Le mot sur le compte rendu » avec M. Dupont, vrai-faux « Ce qu’on
    cherche », histoire à choix « La cicatrice » avec Mme Martin, QCM
    existant replacé, que_dire « Plus jamais mal ? ») ;
  - « Ce que recommandent réellement les guidelines »
    (`…_76_chapitre25_anime.sql` : ouverture « Trois jours au lit » avec
    Mme Martin, tri « Recommandé ou non ? », que_dire « La meilleure
    technique » avec Thomas, histoire à choix « Une bonne traction » avec
    M. Dupont, vrai-faux existant replacé ; point clé sur le repos au lit
    aligné sur le texte) ;
  - « Thérapie manuelle lombaire » (`…_77_chapitre26_anime.sql` :
    ouverture « Ça a craqué » avec Mme Martin, QCM existant replacé,
    que_dire « Remise en place », histoire à choix « À mon âge » avec
    Mme Lefèvre, QCM « Le SNAG fait mal », tri « Haute vélocité ? » ; règle
    de Flynn placée dans sa section).
  Plans `ch23-ouverture` à `ch26-ouverture` intégrés le 4 décembre
  (`20261204_lombaire_79_plans_chapitres_23_a_26.sql`).
- **Lot 3, chapitres 27 à 30** (4 décembre), chacun avec ses visuels
  interactifs :
  - « Exercice, McKenzie et contrôle moteur »
    (`20261204_lombaire_80_chapitre27_anime.sql` : ouverture « Lequel je
    choisis ? » avec Thomas, histoire à choix « La bonne direction » avec
    Mme Martin, QCM « Pour qui le gainage ? », que_dire « Douze exercices »
    avec M. Dupont, vrai-faux « La douleur autorisée ») ;
  - « Adjuvants » (`…_81_chapitre28_anime.sql` : ouverture « La fenêtre »
    avec M. Dupont, QCM « Par où commencer ? », histoire à choix « La
    ceinture » avec Mme Lefèvre, tri « Fenêtre ou traitement ? ») ;
  - « Éducation et adaptation au profil » (`…_82_chapitre29_anime.sql` :
    ouverture « Le dos fragile » avec M. Dupont, tris « À dire ou à
    supprimer ? » et « Quoi faire ? », vrai-faux « RESTORE », que_dire
    « Combien de séances ? » avec Mme Martin ; le deuxième point clé ne
    cite plus de phrases absentes du texte) ;
  - « Grossesse et post-partum » (`…_83_chapitre30_anime.sql` : ouverture
    « C’est normal », où Mme Martin parle de sa belle-fille enceinte, faute
    de personnage enceinte ; tri « Sans attendre ? », vrai-faux « Ce qu’on
    fait », QCM « Après l’accouchement »).
  Plans `ch27-ouverture` à `ch29-ouverture` intégrés le 4 décembre
  (`20261204_lombaire_84_plans_chapitres_27_a_30.sql`). Le premier plan du
  chapitre 30 montrait Mme Martin : remplacé par le plan avec Sophie
  (`20261204_lombaire_86_plan_chapitre30_sophie.sql`).
- **Sophie, 32 ans, enceinte de sept mois** (institutrice), pour « Grossesse
  et post-partum » : planche validée le 4 décembre, gardée comme référence
  dans `docs/planches/sophie.webp` (et sur le Mac dans
  `1-references/sophie.png`). Six attitudes sur fond transparent :
  `neutre` (par défaut), `raconte`, `douleur`, `reflechit`, `soulage`,
  `inquiet`, dans `public/personnages/sophie/`, toutes tournées vers la
  droite de l’écran. Elle raconte l’ouverture « C’est normal » et tient
  deux sections du chapitre 30 ; Mme Martin garde « Après l’accouchement »
  (`20261204_lombaire_85_sophie_chapitre30.sql`).
- **Lot 4, chapitres 31 à 34** (4 décembre), chacun avec ses visuels
  interactifs :
  - « L’enfant et l’adolescent » (`20261204_lombaire_87_chapitre31_anime.sql` :
    ouverture « Le cartable » avec Léa et Mme Martin, tris « Avis médical ? »
    et « Quel tableau ? », histoire à choix « Les consignes » ; correction
    sur la scoliose idiopathique, qui n’est pas toujours indolore, d’après
    Ramirez, JBJS 1997, et point clé aligné) ;
  - « Le sujet âgé » (`…_88_chapitre32_anime.sql` : ouverture « L’usure » avec
    Mme Lefèvre, vrai-faux « Ce que l’âge change », QCM « Avant de traiter »,
    que_dire « Quel exercice ? ») ;
  - « Le sportif : reprendre et prévenir » (`…_89_chapitre33_anime.sql` :
    ouverture « Combien de semaines ? » avec Léa, QCM « Le lendemain », tri
    « Qu’est-ce qu’on cherche ? », vrai-faux « Prévenir », que_dire « Le
    gainage à part » avec Thomas) ;
  - « Le travail : maintenir et reprendre » (`…_90_chapitre34_anime.sql` :
    ouverture « Un mois d’arrêt » avec Mme Martin, que_dire « Mon travail
    m’abîme » avec Thomas, tri « Quel dispositif ? », vrai-faux « Ce qui
    prévient » ; seuils des visites vérifiés sur le code du travail, version
    de juin 2026).
  Plans `ch31-ouverture` à `ch34-ouverture` intégrés le 6 décembre
  (`20261204_lombaire_91_plans_chapitres_31_a_34.sql`) ; au chapitre 31,
  Léa et sa mère sont toutes deux à gauche.
- **Lot 5, le 6 décembre** : chapitres 35, 37, 38 et 39 animés, avec leurs
  visuels interactifs :
  - « Les tests qu’il faut cesser d’utiliser »
    (`20261206_lombaire_92_chapitre35_anime.sql` : ouverture « Le bassin de
    travers » avec Thomas, le QCM existant « Le test des pouces », vrai-faux
    « La même famille », tri « À garder, à abandonner », que_dire « Remis en
    place » avec M. Dupont ; translation sacro-iliaque corrigée d’après
    Sturesson 1989 : moins d’un millimètre en moyenne, et non un à deux) ;
  - « Pourquoi tout semble marcher » (`…_93_chapitre37_anime.sql` :
    ouverture « Deux séances » avec M. Dupont, le QCM existant, tri « Quel
    biais ? », histoire à choix « Une séance de plus ? » avec Mme Martin,
    vrai-faux « Ce que ça ne dit pas ») ;
  - « Ce que le médecin propose » (`…_94_chapitre38_anime.sql` : ouverture
    « Je dors debout » avec M. Dupont, vrai-faux « Ce que disent les
    essais », tri « Quelle intervention ? », QCM « Après l’infiltration »,
    que_dire « Ça va me soulager ? » avec Mme Martin ; l’essai du MRC sur
    l’arthrodèse corrigé : « guère mieux » que la réadaptation, et non « pas
    mieux ») ;
  - « L’imagerie lombaire » (`…_95_chapitre39_anime.sql` : ouverture « Pour
    être sûr » avec Thomas, tri « Imagerie ou pas ? », vrai-faux « L’IRM qui
    rassure ? », tri « Banal ou informatif ? », le QCM existant, histoire à
    choix « Le compte rendu » avec Mme Martin).
  Plans `ch35-ouverture` à `ch39-ouverture` intégrés le 6 décembre
  (`20261206_lombaire_96_plans_chapitres_35_37_39.sql`, puis
  `20261206_lombaire_97_plan_chapitre38.sql`).
- **Lot 6, le 6 décembre** : « Réorienter : qui, quand, comment »
  (`20261206_lombaire_98_chapitre40_anime.sql` : ouverture « Un plateau »
  avec Thomas, histoire à choix « Demain, sans faute ? » avec Mme Martin,
  tris « Quel niveau ? » et « Constat ou impression ? », que_dire « Vous me
  laissez tomber ? » avec M. Dupont ; les trois modèles de courrier
  décortiqués en tableau). Plan `ch40-ouverture` intégré
  (`20261206_lombaire_102_plan_chapitre40.sql`).
  Décision prise ensuite : le chapitre « Cas cliniques intégratifs » est
  retiré, ses six cas ayant chacun un jumeau au simulateur
  (`…_99_retrait_cas_cliniques.sql`) ; l’arbre de décision devient le
  chapitre 40 (numérotation de 0 à 40).
- **Arbre en quatre axes, le 6 décembre** (`…_100_arbre_quatre_axes.sql`) :
  l’arbre est reconstruit sur les axes du parcours (sécurité, mécanisme,
  profil et première intention, risque), suivis des tableaux qui affinent
  la conduite (sténose, ceinture pelvienne, charnière, clunéaux). L’ancien
  arbre n’avait pas d’axe 4, plaçait les tableaux avant le profil et
  obligeait à choisir entre extension et manipulation. Le nouvel arbre vit
  dans `payload.grille` ; l’ancien (`racine`, `noeuds`) et son composant
  `ArbreDecisionVisuel` ont été retirés après fusion
  (`…_125_nettoyage_apres_fusion.sql`). Composant `components/regions/GrilleDecision.tsx` :
  déroulé pas à pas avec une conclusion en quatre lignes, ou carte
  complète par bandes d’axe, chaque question renvoyant à son chapitre.
- **Simulateur sans IA, le 6 décembre** (`…_101_simulateur_sans_ia.sql`) :
  voir « Le simulateur de consultation ».
- **Léa, 15 ans** (gymnaste, fille de Mme Martin), prévue pour « L’enfant et
  l’adolescent », « Le sportif » et la spondylolyse : planche validée le
  3 décembre, gardée comme référence dans `docs/planches/lea.webp` (et sur le
  Mac dans `1-references/lea.png`). Six attitudes générées une à une sur
  fond transparent, comme pour Thomas : `neutre` (par défaut), `raconte`,
  `douleur`, `reflechit`, `soulage`, `inquiet`, dans
  `public/personnages/lea/`, déclarées dans `lib/personnages.ts`. Elle tient
  au chapitre 19 l’histoire à choix « Le test négatif », à la place de sa
  mère (`20261203_lombaire_73_lea_chapitre19.sql`).
- **Thomas, 29 ans** (patient jeune, lombalgie inflammatoire) : planche
  gardée comme référence dans `docs/planches/thomas.webp` (et sur le Mac dans
  `1-references/thomas.png`). Attitudes générées une à une sur fond
  transparent (découper une planche donne des bords sales ; on ne le fait
  plus) : `neutre` (par défaut), `raconte`, `douleur`, `reflechit`,
  `soulage`, `inquiet`, dans `public/personnages/thomas/`. Il tient au
  chapitre 7 deux sections et le « Que dites-vous ? » « C’est grave ? »
  (`20261130_lombaire_37_thomas_chapitre7.sql`).
- **Orthographe** : les traits d’union manquants (au-delà, c’est-à-dire,
  lui-même…) sont corrigés dans tout le parcours
  (`20261129_lombaire_27_traits_union.sql`), de même que les apostrophes
  droites (`20261130_lombaire_42_apostrophes.sql`). À surveiller dans tout
  nouveau texte.
- **« L’arbre de décision complet » animé, le 7 décembre**
  (`…_103_chapitre_arbre_anime.sql`) : ouverture « Le nom du tissu » avec
  M. Dupont, histoire à choix « Le filet » avec Thomas (un embranchement
  auquel on ne sait pas répondre : il manque un élément d’examen), tri « Ça
  décide ? » ; visuels : les deux usages de l’arbre comparés, les trois
  embranchements qu’on saute en cartes. L’arbre reste l’exercice final. Le
  premier point clé disait « sécurité, mécanisme, tableau, profil » : il
  reprend l’ordre de la grille (sécurité, mécanisme, profil, risque, le
  tableau affinant ensuite). Plan `arbre-ouverture` intégré
  (`20261207_lombaire_104_plan_chapitre_arbre.sql`).
- **« Les fausses croyances » mis à niveau, le 7 décembre**
  (`…_105_fausses_croyances_visuels.sql`) : le chapitre pilote reçoit ses
  visuels (gainage comparé, ce que l’imagerie trouve chez des sujets sans
  douleur, les trois conseils de repos en cartes, les sept phrases à
  retourner) et sa mise en évidence. Prompt du plan « Huit ans plus tard »
  dans `2-a-generer/`.
- **Visuels manquants posés le 7 décembre** (`…_107_visuels_manquants.sql`) :
  dix visuels dans les chapitres passés au crible avant la règle. Chapitre 1,
  l’épisode au fil des mois ; 6, les quatre pistes viscérales et vasculaires
  comparées ; 8, les questions à reformuler ; 12, les degrés de l’IASP et les
  critères nociplastiques en frises ; 13, les deux niveaux de tri ; 17, le
  tableau évocateur, les mots qui changent l’attente, ce qui doit faire
  changer d’hypothèse ; 21, les quatre tableaux de voisinage comparés. Plan
  « Huit ans plus tard » intégré (`…_106_plan_fausses_croyances.sql`).
- **Nettoyage après fusion, le 9 décembre** (`…_125_nettoyage_apres_fusion.sql`) :
  ancien arbre, `expected.issue` et colonne `secret` du simulateur retirés.
  Par lots de quatre : relecture entre deux lots, prompts des plans donnés
  d’un coup. Pour chaque chapitre : proposer le scénario, écrire les prompts
  des images manquantes, passer les sections au crible des visuels
  interactifs, intégrer, activer.
- **Remplacement des premières découpes : terminé le 7 décembre.** Les
  images de la première maquette (M. Dupont, disque, vertèbre, colonne,
  bassin) sont toutes régénérées, détourées et sans signe dessiné ; les
  émotions animées prennent le relais (`EMOTIONS_PAR_DEFAUT`), et les
  positions des disques de la colonne ont été remesurées (`DISQUES_COLONNE`).
  Le décor du tribunal est livré (`public/decors/tribunal.webp`).
- **À ne pas oublier** : les DOI des anciennes références (audit, point A10) ;
  les activités des chapitres qui n’en ont pas ; le cas final de chaque
  partie ; relier les points des parcours à l’expérience du tableau de bord
  (question posée à l’équipe, sans réponse pour l’instant).

## L’objectif pédagogique

Un thérapeute manuel qui termine un parcours doit **tout savoir** de la région :
reconnaître chaque tableau clinique, savoir ce qui ne relève pas de lui et vers
qui l’orienter, et **adapter son traitement** au tableau, au mécanisme de
douleur, au profil et au risque du patient. Il ne pose pas de diagnostic
médical, mais il raisonne comme s’il devait le faire.

L’animation sert cet objectif. Elle ne remplace jamais le contenu : elle le
rend plus facile à suivre, à retenir et à appliquer.

## Ce qui est retenu

### 1. Le texte reste, on le met en scène

Le contenu théorique des chapitres (`region_chapter_sections`) est conservé.
Il est sourcé et relu, c’est lui qui fait la valeur de la formation. On ne
réécrit pas pour faire « fun » : on découpe, on illustre, on fait réagir.

### 2. La structure d’un chapitre en six temps

1. **Ouverture** : une scène de 20 à 30 secondes, un patient arrive avec un
   problème concret. Elle donne envie de connaître la suite.
2. **Notions** : les sections du chapitre, découpées en blocs courts. Chaque
   bloc peut être « porté » par un personnage, mais c’est le texte qui explique.
3. **Vérification immédiate** : une micro-question juste après la notion, et
   non toutes les activités en bas du chapitre.
4. **Au cabinet** : le patient revient, on applique la notion (quoi dire, quoi
   faire, quoi éviter).
5. **À retenir** : les points clés (`key_points`), en cartes à retourner.
6. **Fin de chapitre** : score, animation de réussite, bouton « Chapitre
   suivant ».

Le dosage varie selon le chapitre. Un chapitre de triage ou d’examen garde
plus de texte et de tableaux, avec les personnages surtout dans l’ouverture et
les vérifications. Un chapitre sur les croyances ou l’éducation se prête à une
mise en scène presque complète.

### 3. Trois rôles fixes pour les personnages

| Rôle | Personnage | Ce qu’il porte | À qui il parle |
|---|---|---|---|
| Guide | L’ostéopathe (polo OsteoUpgrade) | La méthode, les pièges, les conseils | À l’apprenant |
| Patient | M. Dupont (gilet beige), puis d’autres patients | Le vécu, les croyances, la réaction aux mots du praticien | Au praticien |
| Anatomie | Le disque, les vertèbres, le bassin | Les mécanismes, à la première personne | À l’apprenant |

**Règle absolue : un personnage ne porte jamais seul une affirmation
scientifique.** Il apporte l’émotion et le point de vue. La donnée est dans le
texte, avec sa référence. Un personnage anatomique qui dit « moi, le disque, je
change avec l’âge » doit être accompagné du chiffre et de la source.

Corollaire : les personnages anatomiques ne doivent pas réintroduire ce que le
parcours combat. Pas de vertèbre « déplacée » qu’on « remet en place », pas de
disque « écrasé ». Quand une croyance fausse apparaît, c’est pour être
démontée (la vertèbre vexée qui proteste « Déplacée, moi ? »).

### 4. Des images fixes animées, avant toute vidéo

Chaque expression d’un personnage est une image détourée. Le site l’anime
lui-même en CSS : respiration au repos, rebond quand c’est juste, tremblement
quand c’est faux, changement d’expression. C’est léger, instantané à charger,
et la cohérence du personnage est parfaite puisque ce sont des images validées.

Les animations respectent `prefers-reduced-motion` et n’animent que
`transform` et `opacity`.

### 5. L’aspect « jeu vidéo »

- **Carte de progression** du parcours : les parties sont des étapes reliées
  par une ligne qui se remplit, chaque partie a son personnage, l’étape en cours
  pulse, les suivantes sont grisées.
- **Réactions** des personnages à chaque réponse.
- **Fin de chapitre** marquée : coche animée, score des activités, confettis,
  personnages qui sautent de joie, chapitre suivant en un clic.
- **Simulateur** de consultation où le patient change d’expression selon les
  questions posées, avec un compteur de drapeaux rouges vérifiés.

### 6. L’exercice « Que dites-vous au patient ? »

Nouveau type d’activité, né du chapitre « Les fausses croyances ». Le patient
pose une question ou montre son IRM, l’apprenant choisit parmi trois
formulations, et le visage du patient réagit (effrayé, perplexe ou soulagé).
La bonne réponse est la formulation de remplacement du chapitre, les mauvaises
sont des phrases réellement entendues en cabinet. L’apprenant **voit** l’effet
nocebo ou rassurant de ses mots, ce que le texte seul ne fait pas ressentir.

### 7. Des scènes diversifiées

On ne répète pas la même mise en scène d’un chapitre à l’autre. Chaque
chapitre choisit ses scènes dans le catalogue ci-dessous, ou en crée une
nouvelle qui rejoint alors le catalogue.

### 8. Travail chapitre par chapitre

Pour chaque chapitre, dans l’ordre :

1. relire le contenu et appliquer les corrections de l’audit
   (`docs/AUDIT_PARCOURS_LOMBAIRE.md`) ;
2. choisir ensemble les scènes : une existante ou une nouvelle ;
3. lister les images manquantes et fournir les prompts ;
4. passer chaque section au crible des visuels interactifs (voir « Les
   visuels interactifs dans les sections ») ;
5. écrire la migration ;
6. relire en brouillon avant publication.

## Catalogue de scènes

Statut : **existe** (codée dans la maquette), **proposée** (à valider au
premier chapitre qui en a besoin).

| Scène | Statut | Principe | Chapitres pressentis |
|---|---|---|---|
| Ouverture narrative | existe | Dialogue en quelques temps entre patient, guide et personnage anatomique, bouton « Suite » | Tous |
| Le graphique qui s’anime | existe | Les barres d’une donnée clé se construisent sous les yeux, le personnage commente | Épidémiologie, imagerie |
| Trouvez le niveau | existe | Clic sur un disque ou une vertèbre de la colonne, la vertèbre réagit | Radiculopathie, examen neurologique |
| Simulateur à expressions | existe | Questions d’anamnèse, le patient répond et change d’expression | Anamnèse, triage, cas cliniques |
| Fin de chapitre | existe | Coche, score, confettis, chapitre suivant | Tous |
| Que dites-vous au patient ? | proposée | Trois formulations, le patient réagit à chacune | Fausses croyances, éducation, imagerie |
| Le procès | proposée | Un tissu est « accusé » (disque, facette, psoas, sacro-iliaque), on examine les preuves une à une, verdict : coupable, non prouvé ou innocent | Discogénique, facettaire, voisinage, tests à abandonner |
| La salle d’attente | proposée | Plusieurs patients attendent, on les trie : urgence, avis rapide, surveillance, je traite | Drapeaux rouges, réorienter |
| La carte des territoires | proposée | Silhouette où l’on colorie le trajet de la douleur, le personnage indique la racine | Radiculopathie, voisinage |
| Avant / après | proposée | Le même patient avec deux explications différentes, deux trajectoires à six mois | Fausses croyances, drapeaux jaunes |
| Le curseur de probabilité | proposée | Une jauge qui glisse de la probabilité pré-test à post-test à chaque test ajouté | Décider avec des probabilités, clusters |
| Cartes à retourner | proposée | Question au recto, réponse au verso | Tous (points clés) |

## Les personnages

### Disponibles (planches existantes)

- **L’ostéopathe guide** : face, trois quarts, profil, buste bras croisés.
- **M. Dupont**, patient : face, trois quarts, dos ; douleur (main sur les
  lombaires), raconte, réfléchit, soulagé.
- **Le disque** : face, trois quarts, profil ; effrayé, faussement accusé,
  soulagé, heureux en étirement. Porte l’étiquette « L4-L5 ».
- **La colonne L1-S1** : vertèbres à visage ; L3 heureux, stressé, perplexe,
  fier.
- **Le bassin** : face, trois quarts, dos ; fier, paniqué, zen, perplexe, joie.

### Règles pour toute nouvelle image

- une seule expression par image, jamais de planche ;
- **fond transparent** (PNG) si l’outil le permet, sinon fond blanc uni sans
  ombre au sol ;
- carré 1024 × 1024, personnage entier, centré, avec de la marge ;
- **aucun texte dans l’image** : ni étiquette de niveau, ni logo. Le site les
  ajoute par-dessus, ce qui permet de réutiliser le disque à tous les étages ;
- toujours générer à partir de la planche de référence du personnage, pour
  éviter qu’il dérive d’une image à l’autre ;
- **sans signes dessinés** (gouttes de sueur, points d’interrogation,
  étincelles, traits de mouvement) : le site les ajoute lui-même, animés. Les
  images tirées des premières planches en portent déjà, c’est pourquoi elles
  n’ont pas d’émotion par défaut ;
- **noter l’orientation du regard** (de face, vers la gauche ou vers la droite
  de l’écran) et la reporter dans `REGARDS` (`lib/personnages.ts`) : c’est ce
  qui permet à deux personnages en scène de se faire face ;
- pour la bouche qui bouge, une deuxième image identique, bouche ouverte.

### Prompt type

À envoyer avec la planche du personnage en image de référence. Il est rédigé
en anglais parce que les modèles d’image le suivent plus fidèlement.

```
Using the attached character sheet as the exact reference, create ONE image of this character: [POSE AND EXPRESSION].
Keep the same 3D animated-film style, proportions, colors and outfit as the reference.
Full body, centered, 3/4 front view, generous empty margin on all sides.
Transparent background (PNG). If transparency is not possible: plain pure white background (#FFFFFF), no floor shadow.
No text, no labels, no logo, no other characters. Soft studio lighting from the upper left. Square 1024x1024.
```

### Points à corriger sur les planches actuelles

- le logo du polo de l’ostéopathe est un texte généré, légèrement déformé : à
  remplacer par le vrai logo en retouche pour les gros plans ;
- la coiffure de l’ostéopathe varie entre la vue de face et les autres : fixer
  une version de référence ;
- le disque doit exister **sans** l’étiquette « L4-L5 ».

## Ce qui n’est pas retenu

| Idée | Décision | Raison |
|---|---|---|
| Personnages animés par IA pour montrer des tests ou des techniques | **Refusée** | Les modèles vidéo ne connaissent pas l’anatomie : un geste généré serait approximatif ou faux, ce qui ruine la crédibilité d’une formation. Les gestes restent sur les vidéos Vimeo réelles. |
| Personnage qui énonce seul une donnée scientifique | **Refusée** | Voir la règle des rôles : la donnée reste dans le texte, avec sa source. |
| Réécrire le contenu pour le rendre plus léger | **Refusée** | Le texte est la valeur de la formation. On le découpe et on le met en scène, on ne le dilue pas. |

## Ce qui est en attente

| Idée | Statut | Condition pour la reprendre |
|---|---|---|
| Clips vidéo Kling (ouvertures, mini-histoires, célébrations) | En attente | Une fois les images fixes en place et le style validé sur quelques chapitres. Les planches servent de référence. |
| 3D interactive (modèle `.glb`, `react-three-fiber`) | Plus tard | Après validation des personnages dans les cours. Le disque et les vertèbres, formes simples, seraient les premiers candidats (Meshy ou Tripo pour la conversion). |
| Animations vectorielles Rive ou Lottie | Non prévu | Demande de redessiner les personnages en vectoriel, donc un motion designer. |
| Bouche qui bouge pendant que le personnage parle | Proposée | Demande deux images par expression (bouche ouverte et fermée). |
| Voix des répliques | Plus tard | Enregistrée ou synthétique, avec sous-titres. |
| Silhouette cliquable sur l’index des parcours | Proposée | À reprendre quand un deuxième parcours régional existera. |
| Couleur propre à chaque région | Proposée | Idem. |
| Couvertures illustrées (`cover_image_url`, déjà en base mais non affiché) | Proposée | Facile, à faire avec l’index. |
| Certificat de parcours | Proposée | `components/certificates/` existe déjà. |
| Révisions espacées des points clés sur le tableau de bord | Proposée | Après la refonte des chapitres. |

## Côté technique

Le lecteur pas à pas est en place. Un chapitre l’utilise quand
`region_chapters.anime` vaut vrai ; les autres s’affichent exactement comme
avant.

| Élément | Emplacement |
|---|---|
| Schéma | `supabase/migrations/20261128_lombaire_18b_region_mode_anime.sql` |
| Registre des personnages et expressions | `lib/personnages.ts` |
| Images | `public/personnages/<personnage>/<expression>.webp` |
| Personnage, bulle, scène | `components/regions/anime/Personnage.tsx` |
| Lecteur pas à pas | `components/regions/anime/LecteurAnime.tsx` |
| Écran de fin | `components/regions/anime/FinChapitre.tsx` |
| Scène dialoguée | `components/regions/anime/SceneDialogue.tsx` |
| « Que dites-vous au patient ? » | `components/regions/anime/QueDire.tsx` |
| « Trouvez le niveau » | `components/regions/anime/TrouverNiveau.tsx` |
| Chapitre pilote | `supabase/migrations/20261128_lombaire_19_pilote_anime.sql` |

### Le contenu en base

- **Section** : `personnage`, `expression` et `replique`, tous facultatifs. Le
  personnage s’affiche à côté du texte, avec sa bulle.
- **Activité** : `after_section` vaut l’`order_index` de la section après
  laquelle elle s’affiche. `-1` la place en ouverture, avant la première
  section. `NULL` la laisse en fin de chapitre.
- **Nouveaux formats d’activité** (`kind`) :

| `kind` | Forme du `payload` | Noté |
|---|---|---|
| `scene` | `{repliques:[{personnage, expression, texte, emotion?, sortie?}]}`, ou une histoire à choix : `{debut, noeuds:{id:{repliques, choix?:[{label, vers}], fin?:{ton, titre, texte}}}}` | Non |
| `que_dire` | `{personnage, expression, question, options:[{label, correct, expression, reaction, feedback}]}` | Oui, à la première réponse |
| `trouver_niveau` | `{cibles:[{label, y, correct, feedback}]}`, `y` en % de la hauteur de l’image de la colonne | Oui, à la première réponse |

Les positions des disques sur l’image de la colonne sont dans
`DISQUES_COLONNE` (`TrouverNiveau.tsx`). Elles sont à reprendre si l’image
change.

### Le parcours d’un chapitre animé

Intro (guide, objectifs), ouverture, puis chaque section suivie de ses
activités, les activités restantes, les points clés, et l’écran de fin. La
barre de progression distingue le cours (violet) des exercices (ambre). Les
flèches du clavier font avancer. La position est retenue dans le navigateur,
pour reprendre où l’on s’était arrêté. Arriver à l’écran de fin marque le
chapitre comme terminé.

Les ressources du chapitre (questionnaires, tests, techniques, sources)
restent affichées sous le lecteur, comme avant.

### L’Académie (page /regions)

Les « Parcours régionaux » s’appellent désormais **l’Académie** (navigation,
tableau de bord, administration ; icône chapeau de diplômé). La page
`/regions` montre un patient vu de dos et un repère par région du corps
(`ZONES` dans `lib/academie.ts`) : anneau de progression si la région a un
parcours, repère verrouillé « Bientôt » sinon. Le panneau de droite détaille
la région choisie (progression, heures, badges, bouton d’entrée). En dessous,
les trophées : premiers pas, séries de 3, 7 et 30 jours (sur le record, pas
seulement la série en cours), un trophée par partie de chaque parcours et un
trophée « région maîtrisée ».

L’illustration (M. Dupont de dos, fond transparent) est dans
`public/academie/patient.webp`, déclarée dans `FIGURE` ; les positions des
zones ont été mesurées sur elle. Si l’image change, remesurer `x` et `y`. La
silhouette SVG de `CarteCorps.tsx` ne sert plus que si `FIGURE.image` est vide.

### La page du parcours

Commune à toutes les régions (`app/regions/[slug]/page.tsx`) :

- en-tête sombre : une loupe sur la région du corps (`Loupe.tsx`, qui agrandit
  l’illustration de l’Académie sur la zone du parcours), titre, durée,
  anneau de progression, bouton « Reprendre » vers le prochain chapitre,
  points et série ;
- les badges du parcours, un par partie ;
- « À propos du parcours » (introduction, objectifs, prérequis), replié dès
  qu’un chapitre est terminé ;
- une carte par partie, avec son personnage (`VISAGES_PARTIES`), sa
  progression et son badge. Seule la partie en cours est dépliée. Les
  chapitres sont numérotés sur tout le parcours : coche verte s’ils sont
  faits, bouton violet « À suivre » pour le prochain ;
- l’épreuve finale : le simulateur, verrouillé tant que tous les chapitres
  ne sont pas terminés. L’API (`demarrer()` dans
  `app/api/regions/simulateur/route.ts`) refuse aussi la consultation dans ce
  cas ; les administrateurs en sont exemptés pour tester. La publication d’un
  parcours se fait depuis `/admin/regions`.

## Ce qui rend le lecteur vivant

Décidé le 29 novembre 2026, tout est en place sauf mention contraire.

- **Texte qui s’écrit** lettre par lettre dans les bulles ; un clic affiche
  tout. Un lecteur d’écran reçoit la réplique entière.
- **Icônes d’émotion** animées au-dessus des personnages : exclamation,
  question, sueur, étoiles, éclair. Par défaut, celle de l’image
  (`EMOTIONS_PAR_DEFAUT`) ; une réplique ou une option de « Que dites-vous au
  patient ? » peut la remplacer par son champ `emotion`, ou la retirer avec
  `"aucune"`.
- **Entrées et sorties de scène** : un personnage n’apparaît qu’à sa première
  réplique, en glissant depuis son côté ; `"sortie": true` sur une réplique le
  fait quitter la scène après elle.
- **Personnages qui se font face** : celui de gauche regarde à droite, celui de
  droite à gauche. L’image est retournée en miroir si son regard, noté dans
  `REGARDS`, part dans l’autre sens.
- **Sons** synthétisés par le navigateur (`lib/sons.ts`) : clic, bonne et
  mauvaise réponse, fin de scène à choix, fin de chapitre, badge. Un bouton au
  dessus de la barre de progression les coupe ; le choix est retenu.
- **Flèches du clavier** : elles font avancer les étapes et les répliques des
  scènes, mais ne changent jamais d’étape pendant un exercice.
- **Scènes à choix** : le format `scene` accepte un graphe de nœuds. Chaque
  nœud joue ses répliques, puis propose des choix ou se termine par une fin
  dont le ton (`bien`, `moyen`, `mal`) donne la couleur. Exemple : « Le conseil
  du voisin » dans `20261129_lombaire_20_scene_a_choix.sql`.

## Progression

`lib/progression.ts`. Rien n’est stocké en double :

- **Points** : 50 par chapitre terminé, 10 par exercice réussi du premier coup.
- **Série** : jours consécutifs d’étude, à l’heure de Paris. Ouvrir un chapitre
  animé ou recevoir un patient au simulateur compte comme un jour d’étude
  (`region_study_days`, `20261129_region_jours_etude.sql`). La série tient
  jusqu’à la fin d’une journée sans étude.
- **Badges** : un par partie (`BADGES_PARTIES`), gagné quand tous ses chapitres
  sont terminés, annoncé sur l’écran de fin du chapitre qui la termine.

La page du parcours affiche points, série et badges. Le tableau de bord a son
propre système d’expérience et de niveaux (`user_gamification_stats`) : les
deux ne sont pas encore reliés.

## Le simulateur de consultation

Sans modèle de langage depuis le 6 décembre : il ne coûte rien à l’usage,
répond instantanément, et deux praticiens qui posent les mêmes questions
obtiennent les mêmes réponses.

- **Interroger** : 35 questions en cinq thèmes (histoire, douleur, drapeaux
  rouges, antécédents, vie et vécu), catalogue `QUESTIONS` de
  `lib/region-simulation.ts`. Chaque cas écrit ses réponses dans la colonne
  `reponses` ; à défaut, la
  réponse ordinaire du catalogue. Le patient change d’expression selon la
  question, une question déjà posée est simplement répétée, et « Ce que le
  patient vous a dit » range les réponses par thème.
- **Examiner** : inchangé, résultat du cas ou résultat normal du catalogue.
- **Conclure** : pas à pas sur les axes de l’arbre de décision, dont les
  options sont lues dans `payload.grille` (jamais recopiées). Une sortie à
  l’axe 1 clôt la conclusion ; la première intention (choix multiple) se
  pose avec le profil de modulation.
- **Corriger** : `lib/simulation-correction.ts`, fonctions pures. Chaque
  cas porte `expected.axes` (réponses acceptées par axe, la première fait
  référence ; pour la première intention `{requis, exclus}`),
  `expected.explications` (le pourquoi de chaque axe) et
  `expected.questions_cles`. Débriefing axe par axe avec lien vers le
  chapitre, questions clés et examens décisifs oubliés, ce qui signait le
  tableau, le piège. Trois étoiles : bonne décision à l’axe 1, tous les
  axes justes, rien de clé oublié.

Les anciens champs (`expected.issue`, colonne `secret`) ont été retirés le
9 décembre, après fusion.

Les patients simulés gardent leur prénom ; un personnage les incarne
(`acteurDuPatient`) : M. Dupont pour les hommes de 50 ans et plus, Thomas
pour les plus jeunes. Les patientes s’affichaient avec leur initiale tant
qu’elles n’avaient pas d’actrice. Désormais Mme Lefèvre (78 ans, `lefevre`)
joue les patientes de 50 ans et plus, Mme Martin (45 ans, `martin`) les plus
jeunes ; planches de référence dans `docs/planches/`.

## Entraînement au simulateur

Une carte du tableau de bord invite à pratiquer : elle apparaît quand un
parcours est entièrement terminé (le simulateur en est l’épreuve finale) et
affiche le nombre de patients que l’utilisateur n’a pas encore reçus
(`GET /api/regions/simulateur?module=…`). Le simulateur tire déjà en priorité
les cas jamais vus.

L’ancien « patient du jour » (le même cas pour tous dans la journée) a été
retiré le 7 décembre 2026 : il ne proposait rien de neuf par rapport au
simulateur, et la promesse d’un patient par jour ne se tenait qu’en recyclant
les 20 cas.

## Suivi d’utilisation

Page `/admin/regions/suivi` (lien depuis `/admin` et `/admin/regions`), route
`/api/admin/regions/suivi`. Administrateurs exclus par défaut.

- **En haut, sur la période choisie** : apprenants actifs et nouveaux,
  chapitres terminés et lus, réussite du premier coup aux exercices,
  consultations simulées et score moyen ; apprenants actifs par jour sur
  90 jours.
- **Sur tout l’historique** : chapitre par chapitre (lecteurs, terminés,
  achèvement, ceux qui sont en cours et l’étape médiane où ils se sont
  arrêtés, réussite aux exercices), les exercices qui bloquent, le simulateur
  cas par cas (score, premier axe juste), les apprenants.
- **Sources** : `region_chapter_lectures` (ouverture et étape la plus
  avancée, via `noter_lecture_chapitre`), `region_activity_attempts` (avec
  `essais` et `juste_premier_essai`, via `noter_tentative`), puis
  `region_chapter_progress`, `region_simulation_sessions` et
  `region_study_days`. Migration `20261207_academie_suivi_utilisation.sql`.
  Les lectures et les essais ne sont comptés que depuis le 7 décembre 2026 :
  avant, seul le dernier état d’un exercice était gardé.

## Reprendre sur tous les appareils

Le lecteur garde l’étape courante dans le navigateur, et lit au chargement
l’étape la plus avancée enregistrée en base (`ma_lecture_chapitre`, qui rend
à l’utilisateur connecté sa ligne de `region_chapter_lectures`). La plus
avancée des deux l’emporte : un chapitre commencé sur téléphone reprend au
même endroit sur l’ordinateur. Si le chapitre a changé de nombre d’étapes
depuis, l’étape en base est ignorée. Un bandeau signale la reprise et propose
de recommencer au début. Migration `20261207_academie_reprise_lecture.sql`.

## Révisions des points clés

Carte « Révisions du jour » sur le tableau de bord
(`components/regions/Revisions.tsx`, logique dans `lib/revisions.ts`, table
`region_revisions`, migration `20261207_academie_revisions.sql`). Chaque
point clé d’un chapitre terminé entre en révision le lendemain. Trois cartes
par jour au plus : d’abord les points en retard, puis les nouveaux. La carte
montre le début du point quand il a la forme « amorce : suite » (un peu plus
de la moitié des points), sinon le titre du chapitre ; l’apprenant se
rappelle la suite, retourne la carte et dit s’il s’en souvenait. Système de
Leitner : réussi, le point revient dans 3, 7, 14, 30 puis 60 jours ; à
revoir, le lendemain. La carte ne montre que le point clé tel qu’il est
écrit : rien n’est ajouté au contenu. Elle ne s’affiche pas tant qu’aucun
chapitre n’est terminé.

## Couvertures des parties

Sur la page du parcours, l’en-tête de chaque partie
(`components/regions/CartePartie.tsx`) porte le plan d’ouverture de son
premier chapitre (`COUVERTURES_PARTIES` dans `app/regions/[slug]/page.tsx`) :
à droite, fondu vers le texte, sur ordinateur ; en bandeau au-dessus sur
téléphone. En gris pour une partie pas encore commencée.

## Cas final de partie

Pas de mécanisme à part : un cas final est un chapitre animé ordinaire
(`kind = 'cas_clinique'`), placé en dernier dans sa partie, construit avec
les formats existants et sans rien ajouter au contenu des chapitres qu’il
reprend (migration `20261207_lombaire_108_cas_finaux.sql`).

Ils ne sont que quatre, là où le simulateur ne va pas. Le simulateur fait
travailler une consultation jusqu’à la décision (tri, anamnèse, examen,
quatre axes, tableaux) : des cas finaux pour « Trier », « Interroger et
examiner », « Classer » ou le « Répertoire » feraient doublon. Les cas finaux
travaillent ce qui vient avant ou après la décision :

| Partie | Cas | Ce qu’il fait travailler |
| --- | --- | --- |
| Comprendre | « On cherche enfin quel tissu ? » (Mme Martin) | la catégorie, un test isolé, l’évolution, ce qu’on dit des récidives |
| Traiter | Six semaines avec M. Dupont | le plan, le signe comparable, l’observance, arrêter sans dépendance au soin |
| Situations particulières | Une journée au cabinet (Sophie, Léa, Mme Lefèvre) | grossesse, adolescente sportive, sujet âgé ostéoporotique |
| Orienter | Neuf semaines, et un plateau (Thomas) | une croyance d’un autre praticien, l’IRM, le niveau, le courrier, l’annonce ; il reprend aussi « Déjouer les pièges » |

Ajouter un chapitre à une partie change son achèvement : les badges de
partie demandent désormais aussi le cas final.
Chaque ouverture se joue sur son plan illustré (`cas-final-*-ouverture`,
migration `20261207_lombaire_109_plans_cas_finaux.sql`).

## Fiches mémoire

Une page par parcours (`/regions/<slug>/fiches`), lien « Fiches mémoire » sur la page du parcours. Deux sortes de fiches : **pathologie** (une par tableau clinique) et **antisèche** (un geste d’examen, un tri). Lombaire : antisèches « Examen neurologique » (et sa fiche à remplir) et « Drapeaux rouges » ; fiches radiculopathie, queue de cheval, sténose (pilote, migration 112), puis lombalgie inflammatoire, discogénique, facettaire, instabilité, sacro-iliaque et fracture ostéoporotique (migration 121).

- **Table** `region_fiches` (migration `20261207_region_fiches.sql`) : `kind`, `title`, `subtitle`, `personnage` (`id/expression`, vignette), `chapitres` (slugs des chapitres « Vu dans »), `blocs` (JSON), `references_biblio`.
- **Accès** : lecture si `academie_brouillons_visibles()` (admins, testeurs) ou parcours publié et `a_acces_osteoupgrade()`. Un compte gratuit ne reçoit rien de la base ; la page affiche alors le message réservé aux abonnés.
- **Blocs** (`lib/fiches.ts`, rendu `components/regions/fiches/BlocsFiche.tsx`) : `essentiel` (bandeau violet), `liste` et `encart` avec un ton (`alerte` rouge, `piege` ambre, `cle` violet, `pratique` bleu, `rassurant` vert), `tableau` (colonnes, lignes, note), `colonnes` (deux blocs côte à côte). Gras en `**...**`, aucun HTML.
- **Format mémo** : une fiche se relit en deux minutes et s’imprime sur une feuille recto-verso au plus ; rien d’interactif. Blocs visuels : `schema` (SVG dessiné dans `components/regions/fiches/SchemasFiche.tsx` : `dermatomes`, `hernie-racine`, `queue-de-cheval`, `stenose-posture`, avec légende), `criteres` (liste à repérer puis règles colorées), `flux` (point de départ et branches d’étapes fléchées ; deux ou quatre branches en grille de deux, trois branches sur une ligne), `visuel` (`barres`, `frise`, `comparatif` des chapitres, affichés en entier et sans animation). Les racines L2 à S1 en première colonne d’un tableau prennent leur couleur, la même que dans les schémas. À l’impression, la fiche est réduite (`.fiche-compacte`, zoom sur la racine pour que la pagination en tienne compte) et les liens « Vu dans » sont masqués. Exemple : migration `20261207_lombaire_115_fiches_memo.sql`.
- **Illustrations** : la vignette d’en-tête peut montrer le mécanisme avec un personnage (`personnage` de la fiche). Premier essai validé : `disque/hernie`, le disque dont la hernie appuie sur la racine (ChatGPT, planche du disque jointe, puis une retouche pour mettre le disque de face et faire plier le câble). Détouré ici, fond et ombre au sol retirés. Le schéma dessiné reste la référence pour le mécanisme. Puis `dupont/caddie` (sténose : penché sur le caddie, soulagé en flexion) et `osteo/urgences` (queue de cheval : l’ostéo qui envoie aux urgences), livrés déjà détourés (migration 118). Les schémas restent en SVG : un essai de schéma anatomique par ChatGPT était juste sur la règle mais faux sur le sac dural et l’origine de S1, on a gardé le SVG.
- **Fiches à remplir** : un `tableau` avec `saisie: true` devient une grille quadrillée à lignes hautes (cases à cocher en `☐`), sans en-tête si toutes ses colonnes sont vides. Une fiche qui en contient s’imprime compacte et sans pied de page, pour tenir en recto-verso. Exemple : `examen-neurologique-a-remplir` (migration `20261207_lombaire_113_fiche_examen_neuro.sql`). La version remplissable à l’écran ira dans MyOsteoflow, où les données restent au cabinet.
- **Impression** : bouton « Imprimer », règles `@media print` dans `app/globals.css` (menu, neige et bulle d’aide masqués, couleurs conservées).
- **Rédaction** : une fiche n’est pas un résumé du chapitre. On revérifie chaque chiffre à la source, on corrige le chapitre si la fiche révèle une erreur, et on ne cite pas une valeur introuvable (Slump : « plus sensible que le Lasègue dans les études qui les comparent », sans chiffre).
- **Gras** : `**...**` est interprété dans les textes, listes et tableaux, pas dans les cellules d’un `comparatif`.
- **Antisèche « Examen vasculaire »** (migration 124) : pouls, peau, souffles et palpation de l’aorte, sensibilité de la palpation selon le tour de taille (Fink 2000), conduite en quatre branches, syndrome de Leriche, lecture de l’IPS (ACC/AHA 2024), dépistage HAS de l’anévrisme. Vignette provisoire `osteo/sourire`.
- **Périmètre arrêté** : fiches pathologie et antisèches importantes seulement. Pas de fiche pour les autres chapitres ni d’antisèche des tests de la hanche.
- Vignettes des six fiches de la migration 121 : `thomas/nuit`, `disque/extension`, `vertebre/extension`, `lea/cambre`, `sophie/fortin`, `lefevre/sac` (migration 123).

## Le casting et le circuit des images

Les planches de référence viennent de la Bible des vidéos OsteoUpgrade (dossier
« Osteoupgrade PUB » sur le Mac de l’équipe). Les parcours ont leur propre
dossier, pour ne pas toucher à celui des vidéos :
`Osteoupgrade PUB/Parcours animés/`.

| Dossier | Contenu |
|---|---|
| `1-references` | Copies renommées des planches : ostéopathes femme et homme, M. Dupont, scientifique, gourou, juge, gendarmes, disque, lombaires, bassin, décors cabinet et tribunal. |
| `2-a-generer` | Un fichier texte par image à créer : planche à joindre, regard, prompt ChatGPT. Les planches de nouveaux patients sont dans `casting/`. |
| `3-generees` | Les PNG produits, nommés `<personnage>-<expression>.png` ou `decor-<id>.png`. |
| `CASTING.txt` | Les personnages existants et les patients prévus. |

Une image livrée est rognée à son contenu, convertie en WebP et placée dans
`public/personnages/<personnage>/<expression>.webp` ou
`public/decors/<id>.webp`. Son expression est alors ajoutée à
`lib/personnages.ts`, avec son regard dans `REGARDS`.

### Les rôles du casting

| Personnage | Identifiant | Rôle |
|---|---|---|
| Ostéopathe femme | `osteo` | La guide principale |
| Ostéopathe homme | à créer : `confrere` | Second guide, ou le confrère en scène |
| M. Dupont, 67 ans | `dupont` (ancien `patient`, encore accepté) | Le patient du simulateur et des chapitres |
| Le scientifique | à créer : `scientifique` | Les chiffres et les études |
| Le gourou | à créer : `gourou` | Les fausses croyances, pour les démonter |
| Le juge, les gendarmes | à créer : `juge`, `gendarmes` | La scène « Le procès » |
| Disque, vertèbres, colonne, bassin | `disque`, `vertebre`, `colonne`, `bassin` | Les mécanismes, à la première personne |

Patients prévus, créés au fil des chapitres qui en ont besoin : Thomas
(29 ans, développeur, lombalgie inflammatoire), Mme Martin
(45 ans, secrétaire, drapeaux jaunes), Karim (38 ans, bâtiment, travail),
Léa (15 ans, gymnaste, fille de Mme Martin), Sophie (enceinte),
Mme Lefèvre (78 ans, ostéoporose), M. Garnier (69 ans, ancien fumeur,
sténose et anévrisme).

### Les décors

`lib/decors.ts` : `cabinet`, `salle-attente`, `tribunal`, puis `salle-sport`,
`irm` et `bureau` si besoin. Une scène ou un « Que dites-vous au patient ? »
désigne le sien par `"decor"` dans son payload ; un nœud de scène à choix peut
en changer. Un décor est en paysage (16:9), sans personnage, avec un sol
dégagé au premier plan. Tant que l’image n’est pas livrée, la scène garde son
fond violet.

### Les plans : des scènes entières illustrées

`lib/plans.ts`, images dans `public/plans/<id>.webp`. Un plan est une seule
image où décor et personnages sont déjà mis en scène : la lumière, les ombres
et les gestes y sont cohérents, ce qu’aucun personnage découpé ne permet. Il
ne réagit pas en revanche : pas d’expression qui change, pas d’icône
d’émotion. On le réserve donc aux moments forts (ouverture de chapitre, geste
au cabinet, scène finale), et l’on garde les personnages découpés pour tout ce
qui réagit (exercices, scènes à choix).

Dans une scène, `"plan"` sur le payload, un nœud ou une réplique affiche
l’image à la place des personnages, jusqu’au plan suivant (`null` revient aux
personnages découpés). `"cote"` sur la réplique (`gauche` ou `droite`) dit où
se trouve celui qui parle : la bulle se pose de son côté. L’image zoome
lentement ; sur mobile, la bulle passe sous l’image. Un plan est en paysage
(16:9), de préférence avec le tiers haut dégagé pour les bulles. Quand les
visages occupent le haut du plan, `"bulles": "dessous"` sur le payload
place les bulles sous l’image sur tous les écrans, la pointe tournée vers
celui qui parle.

Si un personnage découpé posé sur un décor ne rend pas bien dans une scène, on
la remplace par un plan par réplique.

### Les schémas : pas d’anatomie générée

Essai du 3 décembre 2026 : des illustrations anatomiques générées par ChatGPT
(territoires des racines, types de hernie). Résultat jugé insuffisant par
l’équipe : frontières des dermatomes trop nettes, plante mal attribuée,
structures nerveuses inventées dans le canal. **Décision : aucune
illustration anatomique générée par IA.** Les images générées restent
réservées aux personnages, aux décors et aux plans.

Si un schéma logique (étapes, arbre de décision, comparaison) peut aider, le
proposer à l’équipe : il serait dessiné par Claude en SVG, pour que chaque mot
et chaque chiffre soient justes.

### Premier chapitre

`20261129_lombaire_22_chapitre1_anime.sql` met en scène « La lombalgie en
chiffres » : plan d’ouverture `ch1-ouverture` (bulles sous l’image), le
scientifique pour les chiffres, « Combien de temps ? » sur le décor du
cabinet, vrai-faux sur les trois faits. Appliquée le 29 novembre 2026.


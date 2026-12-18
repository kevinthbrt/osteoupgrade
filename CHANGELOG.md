# Changelog

Toutes les modifications notables de ce projet sont documentées ici.
Format basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/).

---

## [Non publié]

### Retiré

- **Patient du jour** : le même cas pour tous dans la journée n’apportait rien de plus que le simulateur. Remplacé par la carte d’entraînement.
- **Chapitre « Cas cliniques intégratifs »** du parcours lombaire : ses six cas faisaient doublon avec le simulateur. L’arbre de décision devient le chapitre 40.
- **Ancien arbre de décision et anciens champs du simulateur** (conclusion attendue unique, dossier du patient destiné au modèle de langage) : remplacés par l’arbre en quatre axes et les réponses écrites de chaque cas, ils ne servaient plus.

### Ajouté

- **Suivi client : brouillons de Claude.** Dans « À traiter », le bouton « Écrire avec Claude » ouvre le composeur déjà rempli : Claude lit la fiche (signal, usage des deux produits, chronologie, mails déjà reçus et lus ou non, notes, réponses) et propose un message court et personnel, avec l'angle choisi. Une consigne peut orienter le brouillon. Rien ne part sans relecture. Le composeur dit en tête s'il propose un message ou une enquête et pourquoi, explique la différence entre les deux, et réécrit le brouillon si l'on change de format.
- **Mails automatiques mesurés.** Les ouvertures et clics des séquences sont enfin enregistrés (ils étaient perdus faute d'identifiant Resend). La page Automatisations affiche le taux de lecture par séquence et par étape, et l'historique est rattrapé seul chaque nuit depuis Resend.
- **Mails automatiques sur la fiche client**, à part des relances : ils renseignent sans éteindre aucun signal.
- **Signal « La séquence ne l'atteint pas »** : plusieurs mails automatiques d'affilée sans ouverture ni clic, à un moment utile. « Inscrit sans suite » attend désormais la fin de la séquence d'accueil.

### Modifié

- **Pas deux mails le même jour** : une étape de séquence différée attend 24 h après un email personnel envoyé depuis la fiche client. Les mails immédiats (paiement refusé, essai démarré, renouvellement) ne sont jamais retardés.

- **Antisèche « Examen vasculaire » lombaire** : pouls, peau et palpation de l’aorte, ce qu’elle vaut selon le tour de taille, quand envoyer aux urgences ou demander un avis, le piège de la claudication fessière (syndrome de Leriche), la lecture de l’IPS et le dépistage de l’anévrisme recommandé par la HAS.
- **Neuf fiches pathologie et trois antisèches lombaires** au format mémo. Nouvelles fiches : lombalgie inflammatoire, discogénique et non spécifique, facettaire, instabilité et spondylolisthésis, sacro-iliaque, fracture ostéoporotique. Nouvelle antisèche « Drapeaux rouges » (trois niveaux de conduite, ce qui pèse vraiment, les douleurs qui ne viennent pas du dos). L’antisèche « Examen neurologique » passe au même format, avec un schéma des territoires sensitifs. Les chiffres ont été revérifiés : la spécificité des critères ASAS tombe à 72 % en validation, la règle de Hicks repose sur 54 patients.

- **Fiches pathologie au format mémo** : courtes, statiques et pensées pour l’impression (une feuille recto-verso au plus). Chacune a un schéma dessiné (quelle hernie touche quelle racine, la queue de cheval écrasée par une hernie médiane, le canal qui s’ouvre en flexion), des racines en couleur, un arbre de conduite, des critères avec leur règle (« un seul signe suffit : urgences ») et des barres pour les chiffres. Rien à cliquer. La fiche radiculopathie s’ouvre sur le disque dont la hernie appuie sur la racine.
- **Fiche à remplir « Examen neurologique lombaire »**, parmi les antisèches : drapeaux rouges, force, réflexes, sensibilité, tests neurodynamiques et conclusion par les trois plans, avec une colonne pour le premier examen et une pour la réévaluation. Elle s’imprime en recto-verso A4.
- **Fiches mémoire** (pilote, parcours lombaire) : une page « Fiches mémoire » par parcours, avec des fiches pathologie (radiculopathie, queue de cheval, sténose) et des antisèches d’examen (examen neurologique lombaire). Chaque fiche résume ce qui oriente, ce qui inquiète et ce qu’on fait, en tableaux et encarts colorés, renvoie aux chapitres qui l’expliquent, cite ses sources et s’imprime proprement. Réservées aux abonnés OsteoUpgrade (contrôle en base). Les chiffres ont été revérifiés à la source.
- **Disque, vertèbre, bassin et colonne redessinés** : nouvelles images détourées, sans signe dessiné (le site anime lui-même gouttes, points d’interrogation et étoiles), et décor du tribunal.
- **Quatre cas finaux de partie** dans le parcours lombaire, en dernier chapitre de « Comprendre » (Mme Martin veut savoir quel tissu), « Traiter » (six semaines avec M. Dupont), « Situations particulières » (Sophie, Léa et Mme Lefèvre dans la même matinée) et « Orienter » (Thomas, neuf semaines et un plateau). Ils travaillent ce que le simulateur ne couvre pas : ce qu’on dit au patient, le suivi dans le temps, les situations particulières, la réorientation et le courrier. Chaque ouverture a son plan illustré.
- **Dix visuels interactifs de plus** dans les chapitres 1, 6, 8, 12, 13, 17 et 21 du parcours lombaire (frises, comparatifs, cartes), et le plan illustré de l’ouverture des « Fausses croyances ».
- **Révisions du jour sur le tableau de bord** : trois points clés des chapitres terminés, à se rappeler avant de retourner la carte ; ceux qu’on retrouve reviennent de plus en plus tard, les autres dès le lendemain.
- **Reprendre un chapitre sur n’importe quel appareil** : l’étape atteinte est relue en base, et un bandeau propose de recommencer au début.
- **Couvertures des parties** sur la page du parcours : le plan d’ouverture du premier chapitre de chaque partie, en fond de l’en-tête.
- **« Les fausses croyances »** rejoint les autres chapitres : visuels interactifs (les sept phrases à retourner, l’imagerie chez des sujets sans douleur, le gainage, les conseils de repos) et texte mis en évidence.
- **Espace équipe : rubrique « Chiffres »** (ex-« Comptes »), avec deux onglets : Comptes et Académie (`/equipe/academie`, le suivi d’utilisation des parcours). Le point du jour de l’Accueil affiche les apprenants actifs des 7 derniers jours.
- **Suivi d’utilisation de l’Académie** (`/admin/regions/suivi`) : apprenants actifs, chapitres lus et terminés, réussite du premier coup aux exercices, consultations simulées, activité par jour ; chapitre par chapitre, l’achèvement et l’étape où l’on s’arrête ; les exercices qui bloquent ; le simulateur cas par cas ; la liste des apprenants. Les ouvertures de chapitre et le nombre d’essais par exercice sont désormais enregistrés.
- **Carte « Entraînez-vous » sur le tableau de bord** : elle remplace le patient du jour et affiche les patients du simulateur pas encore reçus.
- **Chapitre « L’arbre de décision complet » animé** : ouverture « Le nom du tissu » avec M. Dupont, histoire à choix « Le filet » avec Thomas, tri « Ça décide ? », les deux usages de l’arbre comparés, les embranchements qu’on saute en cartes, texte mis en évidence. L’arbre reste l’exercice final. Le premier point clé reprend l’ordre des quatre axes de la grille. Plan illustré pour l’ouverture.
- **Simulateur : tout sur un écran** : sur ordinateur, la consultation tient dans la hauteur de l’écran (questions, examens et résultats défilent chacun dans leur panneau) et le bouton « Conclure la consultation », violet plein, reste toujours en vue dans l’en-tête. Sur mobile, il est fixé en bas de l’écran. Le dernier résultat d’examen s’affiche en tête.
- **Simulateur de consultation sans IA** : le patient répond aux questions choisies dans un catalogue de 35, en cinq thèmes, avec des réponses écrites pour chacun des 20 cas. La conclusion se pose pas à pas sur les quatre axes de l’arbre de décision et se corrige axe par axe, avec l’explication, le lien vers le chapitre, les questions et examens clés oubliés et le piège du cas. Plus aucun coût ni temps d’attente, et des réponses identiques d’une consultation à l’autre.
- **Arbre de décision en quatre axes** : sécurité, mécanisme, profil et première intention, risque, puis les tableaux qui affinent la conduite. Il se déroule pas à pas jusqu’à une conclusion en quatre lignes, ou se lit en carte complète.
- **Chapitre « Réorienter : qui, quand, comment » animé** : ouverture « Un plateau » avec Thomas, histoire à choix « Demain, sans faute ? » avec Mme Martin, tris « Quel niveau ? » et « Constat ou impression ? », « Que dites-vous ? » « Vous me laissez tomber ? » avec M. Dupont. Signes du jour même et des quelques jours à cocher, avis programmé et courrier en cartes, les trois modèles de courrier décortiqués, les deux façons de l’annoncer comparées. Texte mis en évidence. Plan illustré pour l’ouverture.
- **Plans illustrés des chapitres 35, 37, 38 et 39** : les ouvertures « Le bassin de travers », « Deux séances », « Je dors debout » et « Pour être sûr » se jouent sur leur scène illustrée.
- **Chapitres 35, 37, 38 et 39 animés** (lot 5), chacun avec ses visuels interactifs :
  - « Les tests qu’il faut cesser d’utiliser » : ouverture « Le bassin de travers » avec Thomas, vrai-faux « La même famille », tri « À garder, à abandonner », « Que dites-vous ? » « Remis en place » avec M. Dupont. Les trois obstacles et les autres tests en cartes, l’expérience de Tullberg et la boucle qui se confirme en frises, ce qui remplace ces tests comparé. La translation sacro-iliaque est corrigée : moins d’un millimètre en moyenne, et non un à deux.
  - « Pourquoi tout semble marcher » : ouverture « Deux séances » avec M. Dupont, tri « Quel biais ? », histoire à choix « Une séance de plus ? » avec Mme Martin, vrai-faux « Ce que ça ne dit pas ». Pourquoi le patient va mieux en frise, l’effet et le mécanisme comparés, les trois garde-fous en cartes.
  - « Ce que le médecin propose » : ouverture « Je dors debout » avec M. Dupont, vrai-faux « Ce que disent les essais », tri « Quelle intervention ? », QCM « Après l’infiltration », « Que dites-vous ? » « Ça va me soulager ? » avec Mme Martin. Médicaments et chirurgie en tableaux, infiltrations et prise en charge en cartes. L’essai du MRC est corrigé : l’arthrodèse n’a fait « guère mieux » que la réadaptation intensive.
  - « L’imagerie lombaire » : ouverture « Pour être sûr » avec Thomas, tris « Imagerie ou pas ? » et « Banal ou informatif ? », vrai-faux « L’IRM qui rassure ? », histoire à choix « Le compte rendu » avec Mme Martin. Indications à cocher, imagé tôt ou pas comparés, réponse en trois temps et reprise de l’IRM en frises.
  Texte mis en évidence dans les quatre chapitres.
- **Plans illustrés des chapitres 31 à 34** : les ouvertures « Le cartable » (Léa et sa mère), « L’usure », « Combien de semaines ? » et « Un mois d’arrêt » se jouent sur leur scène illustrée.
- **Chapitres 31 à 34 animés** (lot 4), chacun avec ses visuels interactifs :
  - « L’enfant et l’adolescent » : ouverture « Le cartable » avec Léa et sa mère, tris « Avis médical ? » et « Quel tableau ? », histoire à choix « Les consignes ». Adolescent et jeune enfant comparés, signes d’alerte à cocher, tableaux et conduite en cartes. Le texte sur la scoliose idiopathique est corrigé : une douleur modérée y est fréquente (près d’un adolescent sur quatre au diagnostic), c’est la douleur marquée, nocturne ou atypique qui fait chercher une lésion.
  - « Le sujet âgé » : ouverture « L’usure » avec Mme Lefèvre, vrai-faux « Ce que l’âge change », QCM « Avant de traiter », « Que dites-vous ? » « Quel exercice ? ». Causes plus probables, traitements à demander et adaptations en cartes, socle d’exercice à cocher, les deux discours comparés.
  - « Le sportif : reprendre et prévenir » : ouverture « Combien de semaines ? » avec Léa, QCM « Le lendemain », tri « Qu’est-ce qu’on cherche ? », vrai-faux « Prévenir », « Que dites-vous ? » « Le gainage à part » avec Thomas. Critères de reprise à cocher, étapes en frise, tableaux d’alerte et prévention en cartes.
  - « Le travail : maintenir et reprendre » : ouverture « Un mois d’arrêt » avec Mme Martin, « Que dites-vous ? » « Mon travail m’abîme » avec Thomas, tri « Quel dispositif ? », vrai-faux « Ce qui prévient ». Rester ou s’arrêter comparés, gestes du thérapeute, dispositifs et prévention en cartes.
  Texte mis en évidence dans les quatre chapitres.
- **Sophie, 32 ans, enceinte de sept mois**, rejoint les personnages avec six attitudes. Elle reprend le chapitre « Grossesse et post-partum » : c’est elle qui raconte l’ouverture « C’est normal » et qui tient deux sections ; Mme Martin garde l’après-accouchement.
- **Plans illustrés des chapitres 27 à 30** : les ouvertures « Lequel je choisis ? », « La fenêtre », « Le dos fragile » et « C’est normal » (avec Sophie) se jouent sur leur scène illustrée.
- **Chapitres 27 à 30 animés** (lot 3), chacun avec ses visuels interactifs :
  - « Exercice, McKenzie et contrôle moteur » : ouverture « Lequel je choisis ? » avec Thomas, histoire à choix « La bonne direction » avec Mme Martin, QCM « Pour qui le gainage ? », « Que dites-vous ? » « Douze exercices » avec M. Dupont, vrai-faux « La douleur autorisée ». Démarche McKenzie et progression du contrôle moteur en frises, extension et flexion comparées, prescription utilisable et douleur acceptable à cocher.
  - « Adjuvants » : ouverture « La fenêtre » avec M. Dupont, QCM « Par où commencer ? », histoire à choix « La ceinture » avec Mme Lefèvre, tri « Fenêtre ou traitement ? ». Sliders et tensioners comparés, adjuvants passifs et refus en cartes, règle des adjuvants en frise.
  - « Éducation et adaptation au profil » : ouverture « Le dos fragile » avec M. Dupont, tris « À dire ou à supprimer ? » et « Quoi faire ? », vrai-faux « RESTORE », « Que dites-vous ? » « Combien de séances ? » avec Mme Martin. Formulations de remplacement, tableau clinique et thérapie fonctionnelle cognitive en cartes, niveau de risque et cadrage des séances en frises. Le deuxième point clé ne cite plus de phrases absentes du texte.
  - « Grossesse et post-partum » : ouverture « C’est normal », où Mme Martin parle de sa belle-fille enceinte, tri « Sans attendre ? », vrai-faux « Ce qu’on fait », QCM « Après l’accouchement ». Signes d’alerte en frise, prise en charge en cartes.
  Texte mis en évidence dans les quatre chapitres.
- **Plans illustrés des chapitres 23 à 26** : les ouvertures « Le sac de courses », « Le mot sur le compte rendu », « Trois jours au lit » et « Ça a craqué » se jouent sur leur scène illustrée.
- **Questionnaires** : l’encart d’avertissement (traduction non officielle, licence) n’apparaît plus dans les chapitres ni dans l’aperçu partagé. Il reste visible dans l’administration.
- **Chapitres 23 à 26 animés** (lot 2), chacun avec ses visuels interactifs :
  - « La fracture vertébrale ostéoporotique » : ouverture « Le sac de courses » avec Mme Lefèvre, histoire à choix « En attendant le résultat », « Que dites-vous ? » « Je n’ose plus bouger », vrai-faux « Ce qui protège vraiment », tri « Quel niveau ? ». Conduite à tenir en frise, prise en charge en cartes.
  - « Le rachis lombaire opéré » : ouverture « Le mot sur le compte rendu » avec M. Dupont, vrai-faux « Ce qu’on cherche », histoire à choix « La cicatrice » avec Mme Martin, « Que dites-vous ? » « Plus jamais mal ? ». L’ancien et le nouveau nom comparés, l’examen en cartes, les situations qui imposent un avis à cocher.
  - « Ce que recommandent réellement les guidelines » : ouverture « Trois jours au lit » avec Mme Martin, tri « Recommandé ou non ? », « Que dites-vous ? » « La meilleure technique » avec Thomas, histoire à choix « Une bonne traction » avec M. Dupont. Socle commun en cartes, NICE et OMS comparés, trajectoire de la HAS en frise. Le point clé sur le repos au lit reprend le texte : il ralentit la récupération.
  - « Thérapie manuelle lombaire » : ouverture « Ça a craqué » avec Mme Martin, « Que dites-vous ? » « Remise en place », histoire à choix « À mon âge » avec Mme Lefèvre, QCM « Le SNAG fait mal », tri « Haute vélocité ? ». Règle de Flynn à cocher et placée dans sa section, haute et basse vélocité comparées, SNAG en frise.
  Texte mis en évidence dans les quatre chapitres. Le résumé de la revue de Rubinstein (BMJ 2019) a été vérifié sur le texte intégral et corrigé : douleur soulagée comme avec les autres traitements recommandés, petite amélioration supplémentaire de la fonction, effets indésirables légers à modérés.
- **Léa, 15 ans, gymnaste** (fille de Mme Martin) rejoint les personnages avec six attitudes. Au chapitre 19, c’est elle qui parle de sa douleur dans l’histoire à choix « Le test négatif ».
- **Plans illustrés des chapitres 19 à 22** : les ouvertures « Ça lâche », « Juste là », « Sur l’os » et « Ma sciatique » se jouent sur leur scène illustrée.
- **Visuels interactifs dans les chapitres 1 à 22** : chaque section a été passée au crible. 41 visuels au total : tableaux comparatifs (jusqu’à trois colonnes, lisibles sur mobile), frises étape par étape, cartes à retourner, critères à cocher avec leur verdict (ASAS, Hicks, Laslett, trois conditions d’un test neurodynamique, drapeaux rouges de fracture et de tumeur). Le texte d’origine reste derrière « Lire en texte ».
- **Visuels interactifs dans les sections** (pilote) : ce qui se voit mieux qu’il ne se lit devient manipulable dans l’encart. Chapitre 3 : pour un test (Lasègue, Lasègue croisé, Slump), la probabilité après le test s’il est positif (RV+) et s’il est négatif (RV−), côte à côte, et mille patients testés pour voir les faux positifs quand la maladie est rare. Chapitre 10 : silhouette où la douleur centralise ou périphérise au fil des répétitions, et l’ordre de l’examen en frise. Chapitre 16 : sténose et artérite comparées critère par critère. Le texte reste accessible derrière « Lire en texte ».
- **Tests et clusters dans leur section** (chapitres animés) : chaque test ou cluster du chapitre s’affiche dans l’encart de la section qui en parle, sous « À l’examen », avec ses valeurs, la note du chapitre, la réalisation, la vidéo lue sur place et l’intérêt. Les tests d’un cluster se déplient dans la fiche du cluster. Placés pour les chapitres 3 à 22 du parcours lombaire ; ils ne sont plus répétés en bas de page.
- **Chapitres 19 à 22 animés** (lot 1) :
  - « Instabilité clinique, spondylolyse et spondylolisthésis » : ouverture « Ça lâche » avec Thomas, QCM sur la règle de Hicks, histoire à choix « Le test négatif » (Léa, gymnaste de 15 ans au test unipodal négatif), « Que dites-vous ? » « Ma vertèbre a glissé » avec Mme Lefèvre, tri final. Les quatre critères de la règle de Hicks sont désormais nommés.
  - « Ceinture pelvienne et sacro-iliaque » : ouverture « Juste là » (signe de Fortin), QCM « Par où commencer ? », vrai-faux sur les tests de position, calculateur replacé après la grossesse, « Que dites-vous ? » « Mon bassin est décalé », histoire à choix « À bascule » avec Thomas (une sacro-iliite aux tests positifs). Cluster de Laslett corrigé : deux positifs sur quatre tests.
  - « Les diagnostics de voisinage » : ouverture « Sur l’os » avec M. Dupont, histoire à choix « Le traitement d’épreuve » (l’hypothèse de la charnière se mesure), tri « Quel voisin ? », « Que dites-vous ? » « Mon psoas ». Le syndrome de Maigne n’est plus présenté comme un fait dans les points clés.
  - « Hanche et fesse » : ouverture « Ma sciatique » (une tendinopathie des fessiers), « Que dites-vous ? » « Une piqûre ? » sur l’essai LEAP, vrai-faux sur le piriforme, tri « Dos ou hanche ? », histoire à choix « Après la chute » avec Mme Lefèvre (fracture du col).
  Texte mis en évidence dans les quatre chapitres.
- **Chapitre 18 animé** (« Douleur facettaire lombaire ») : ouverture « Le plan de travail » avec Mme Lefèvre (une « arthrose des facettes » sur le compte rendu ne dit pas d’où vient la douleur), vrai-faux « Ce qui a tenu » sur Revel, Kemp et le bloc de branche médiane, histoire à choix « L’extension interdite » avec Mme Lefèvre (regagner l’extension par paliers plutôt que l’interdire), tri « Facette, sténose ou spondylolyse ? », « Que dites-vous ? » « La radiofréquence » avec Mme Martin, texte mis en évidence. Points clés complétés : traitement, différentiel et radiofréquence. Plan illustré pour l’ouverture.
- **Chapitre 17 animé** (« Douleur discogénique et lombalgie non spécifique ») : ouverture « En barre » avec Thomas (le tissu ne se nomme pas, le sens qui soulage se trouve), vrai-faux « Ce qu’on peut affirmer », histoire à choix « Le bon sens » avec M. Dupont (l’extension n’est pas la bonne direction pour tout le monde), « Que dites-vous ? » « Dégénérescence » avec Mme Martin, tri final « Changer d’hypothèse ? », texte mis en évidence. L’essai d’O’Keeffe est présenté comme randomisé, et le point clé sur les mots employés parle de perception du patient plutôt que de pronostic. Plan illustré pour l’ouverture.
- **Chapitre 16 animé** (« Sténose lombaire dégénérative ») : ouverture « Le caddie » avec M. Dupont, QCM « Neurogène ou vasculaire » replacé après sa section, histoire à choix « Trois suspects » avec Mme Lefèvre (l’IRM dit sténose, l’examen dit hanche), « Que dites-vous ? » « En fauteuil ? », tri final « Sténose, artérite ou hanche ? », texte mis en évidence. Un paragraphe sur l’évolution naturelle appuie désormais le point clé correspondant. Plan illustré pour l’ouverture.
- **Chapitre 15 animé** (« Radiculopathie et conflit disco-radiculaire ») : ouverture « Jusqu’où ? » (Mme Martin croit avoir une sciatique, c’est une douleur référée), tri « Référée, radiculalgie ou radiculopathie ? », « Que dites-vous ? » « Une hernie pareille » avec M. Dupont, histoire à choix « Plus bas » avec Thomas (une douleur qui périphérise), vrai-faux sur les essais, cas guidé en clôture, texte mis en évidence. Signe de Léri accentué, deux points clés reformulés sur la régression des hernies. Plan illustré pour l’ouverture.
- **Chapitre 14 animé** (« La grille de décision ») : ouverture « Le verdict » (la conclusion en quatre lignes donnée à M. Dupont, sans nommer de tissu), tri « Quel axe ? », QCM « La ligne qui manque », vrai-faux sur l’EIFEL et l’Oswestry, cas pas à pas en clôture, texte mis en évidence. Plan illustré pour l’ouverture.
- **Chapitre 13 animé** (« Quel profil de réponse au traitement ? ») : ouverture « Six semaines » (Mme Martin traverse les trois approches), QCM « Avant le profil » avec Thomas (le premier niveau de tri d’abord), vrai-faux « Changer de cap », histoire à choix « On arrête ? » avec M. Dupont (l’optimisation fonctionnelle escamotée), « Que dites-vous ? » « Mais j’ai quoi, alors ? » avec Mme Lefèvre, tri final, texte mis en évidence. Placement en modulation corrigé : il dépend de la douleur, de l’incapacité et de l’irritabilité, pas de l’ancienneté de l’épisode. Plan illustré pour l’ouverture.
- **Chapitre 12 animé** (« Quel mécanisme de douleur domine ? ») : ouverture « Lequel fait mal ? » (le tissu ne se trouve pas, le mécanisme si), DN4 de M. Dupont à compter, « Que dites-vous ? » « C’est dans ma tête ? » avec Mme Lefèvre, histoire à choix « L’étiquette » avec Mme Martin (huit mois ne font pas une douleur nociplastique), tri final, texte mis en évidence. Critère « probable » de la douleur nociplastique complété (hypersensibilité rapportée), cas piège du tri réécrit, points clés précisés. Plan illustré pour l’ouverture.
- **Chapitre 11 animé** (« Examen neurologique et tests neurodynamiques ») : entrée de Mme Lefèvre, ouverture « Ça tire » (un Lasègue qui tire n'est pas un Lasègue positif), tri des racines L4, L5 et S1, vrai-faux sur la règle des trois conditions, histoire à choix « Le pied qui accroche » (déficit qui s'aggrave), QCM sur la façon de noter un déficit, texte mis en évidence. Signe de Léri accentué, point clé sur L4 reformulé.
- **Chapitre 10 animé** (« L'examen physique lombaire ») : entrée de Mme Martin, ouverture « Ça a quitté la cuisse » qui montre la centralisation en direct, tri « Que fait la douleur ? », « Que dites-vous ? » sur la vertèbre « déplacée », QCM sur le signe comparable, texte mis en évidence.
- **Nouveau personnage : Mme Martin**, 45 ans. Elle incarne dans le simulateur les patientes de moins de 50 ans (Léa, Camille, Aurélie, Sandrine, Nadia) : chaque patient simulé a désormais un visage.
- **Nouveau personnage : Mme Lefèvre**, 78 ans. Elle incarne dans le simulateur les patientes de 50 ans et plus (Colette, Simone, Jacqueline, Martine, Françoise) ; l'en-tête dit désormais « Votre patiente » pour une femme.
- **Simulateur de consultation refait dans le style animé** : accueil en écran de jeu, fiche du patient avec jauge de questions et étapes, consultation mise en scène dans le cabinet (le patient, incarné par M. Dupont ou Thomas, change d'expression et sa réponse s'écrit dans la bulle), examens en pastilles, conclusion en trois colonnes colorées, débriefing avec trois étoiles, confettis et sons.
- **Chapitre 9 animé** (« Drapeaux jaunes et stratification du risque ») : ouverture « Ne plus jamais se pencher », tri des phrases de patients par facteur, QCM sur ce que disent les essais du STarT Back, « Que dites-vous ? » face à une consigne qui fait peur, QCM final sur ce que change le repérage, texte mis en évidence.
- **Chapitre 8 animé** (« L'anamnèse lombaire structurée ») : ouverture « Ça descend dans la jambe », tri des questions dans la trame en six temps, « Que dites-vous ? » avec Thomas sur la relance du réveil nocturne, histoire à choix « Ce qu'il croit » sur la question des représentations, QCM final, texte mis en évidence. Les exercices de tri colorent maintenant six catégories distinctes.
- **Nouveau personnage : Thomas**, 29 ans, le patient jeune de la lombalgie inflammatoire. Il raconte ses nuits et sa fessalgie à bascule au chapitre 7, et demande si c'est grave quand on l'adresse au rhumatologue (nouveau « Que dites-vous ? »).
- **Chapitre 7 animé** (« Reconnaître une lombalgie inflammatoire ») : ouverture « Quatre heures du matin », tri « Mécanique ou inflammatoire ? », cas à compter « Combien de critères ? », QCM « Le bon courrier » sur la façon d'adresser au médecin, QCM ASAS replacé dans le fil, texte mis en évidence.
- **Chapitre 6 animé** (« Quand la douleur lombaire ne vient pas du dos ») : ouverture « Rien ne bouge », tri « Ça bouge ou pas ? » sur le comportement de la douleur, histoire à choix « Une masse qui bat » (anévrisme découvert à la palpation, trois fins), tri final des douleurs par organe, texte mis en évidence. Les exercices de tri savent maintenant colorer cinq catégories distinctes.
- **Chapitre 5 animé** (« Le syndrome de la queue de cheval ») : ouverture « Un sur cent mille », « Que dites-vous ? » sur la façon de poser la question des signes urinaires et périnéaux, histoire à choix « Depuis hier » (séance, médecin dans la semaine ou urgences organisées le jour même), vrai-faux en clôture, texte mis en évidence.
- **Chapitre 4 animé** (« Drapeaux rouges : ce qu'ils valent vraiment ») : ouverture « Trente cases » dans la salle d'attente, première histoire à choix du parcours (un antécédent de cancer « réglé » : traiter, demander un avis ou envoyer aux urgences, trois fins), vrai-faux « Drapeau ou pas ? », « Que dites-vous ? » sur les signes qui doivent faire revenir le patient, texte mis en évidence.
- **Page d'un parcours refaite** (toutes les régions) : en-tête avec une loupe sur la région du corps, anneau de progression et bouton « Reprendre », vitrine des badges, une carte par partie (personnage, progression, badge, chapitres numérotés avec le prochain mis en avant ; seule la partie en cours est dépliée), épreuve finale en carte dédiée.
- **Académie** : les parcours régionaux deviennent l'Académie (nouveau nom et nouvelle icône dans la navigation). La page `/regions` est refaite : un patient vu de dos avec un repère cliquable par région du corps et son anneau de progression, un panneau de détail pour la région choisie, des statistiques (chapitres, points, série) et une vitrine de trophées (séries, parties, régions maîtrisées).
- **Chapitre 3 animé** (« Décider avec des probabilités ») : scène d'ouverture « Lasègue positif » avec le scientifique, « Que dites-vous ? » sur un test positif, tri de cinq tests selon leurs rapports de vraisemblance, calculateur et QCM replacés dans le fil du chapitre, texte mis en évidence.
- **Chapitre 2 animé** (« Trois catégories, pas cinquante ») : scène d'ouverture « Trois bacs », « Que dites-vous ? » sur la lombalgie non spécifique, tri de six patients dans les trois catégories, QCM sur la grille HAS, texte mis en évidence.
- **Simulateur en épreuve finale** : sur la page d'un parcours, le simulateur de consultation apparaît en fin de sommaire et reste verrouillé tant que tous les chapitres ne sont pas terminés (vérifié aussi côté serveur ; les administrateurs gardent un accès de test). Le patient du jour du tableau de bord suit la même règle. L'encart « Administration du parcours » disparaît de la page : la publication se fait depuis `/admin/regions`.
- **Parcours plus vivants** : texte qui s'écrit dans les bulles, icônes d'émotion animées, personnages qui entrent en scène et se font face, sons (avec bouton pour les couper), scènes à choix où l'histoire dépend de la réponse. Points, série de jours d'étude et un badge par partie sur la page du parcours. « Patient du jour » sur le tableau de bord, le même pour tous dans la journée. Voir `docs/PARCOURS_ANIMES.md`.
- **Lecteur de chapitre animé** : un chapitre marqué `anime` se lit pas à pas, une étape par écran, avec les personnages, une scène d'ouverture, les exercices placés juste après la notion qu'ils vérifient, les points clés et un écran de fin qui marque le chapitre terminé. Deux nouveaux exercices : « Que dites-vous au patient ? », où le patient réagit à la formulation choisie, et « Trouvez le niveau » sur la colonne. Les autres chapitres ne changent pas. Le sommaire d'un parcours devient une carte de progression. Voir `docs/PARCOURS_ANIMES.md`.
- **Parcours lombaire, huit chapitres et des parties traitement** (`20261128_lombaire_17_*` et `_18_*`) : le parcours passe à 42 chapitres. « Ce que le médecin propose » (médicaments, infiltrations, chirurgie, et ce que chaque option change à la prise en charge), « Hanche et fesse » (grand trochanter, syndrome fessier profond, coxarthrose), « La fracture vertébrale ostéoporotique », et une partie « Situations particulières » : grossesse, enfant et adolescent, sujet âgé, sportif, travail. La radiculopathie, la douleur facettaire, la sacro-iliaque hors grossesse et trois diagnostics de voisinage reçoivent la partie « Ce qu'on fait » qui leur manquait.

### Modifié

- **Parcours lombaire, littérature à jour** : RESTORE (thérapie fonctionnelle cognitive), TARGET et STarT MSK (limites de la stratification), Bailey 2020 (sciatique qui dure), infiltrations épidurales (Cochrane 2020), MINT (radiofréquence), PACE (paracétamol). Chaque essai a été vérifié à la source.
- **Académie remontée sous le Dashboard dans la navigation, verrouillée** : tant qu'aucun parcours n'est publié, l'entrée reste visible mais grisée avec un badge « Bientôt », non cliquable, et les pages `/regions` affichent un écran « Bientôt disponible ». Les administrateurs et les testeurs (nouvelle table `academie_testeurs`, gérée par les seuls admins) voient les parcours en brouillon : les politiques de lecture des tables `region_*` passent par `academie_brouillons_visibles()`. Premier testeur : Guillaume Olivier.
- **Contenu de l'Académie réservé aux formules OsteoUpgrade et Bundle, dans la base** : les politiques de lecture des tables de contenu des chapitres (sections, activités, tests, clusters, techniques, exercices, pathologies, questionnaires, références) exigent désormais `a_acces_osteoupgrade()`, sauf parcours ou chapitre en accès libre. Avant, seule l'interface posait des cadenas : un compte gratuit pouvait lire le texte d'un parcours publié par l'API. La carte, les titres, résumés et points clés des chapitres restent visibles de tous, en vitrine.
- **Révisions du tableau de bord alignées sur la formule** : sans accès OsteoUpgrade (abonnement résilié, par exemple), seules les cartes des chapitres en accès libre sont proposées, plutôt que des liens vers des chapitres fermés.
- **Durées du parcours lombaire recalées sur le contenu réel** (migration `lombaire_111`) : 12 h au lieu de 30 h, et de 10 à 25 min par chapitre au lieu de 15 à 60. Calcul par chapitre : lecture à 170 mots par minute, plus un temps fixe par exercice, scène, test présenté et questionnaire. Le simulateur, entraînement à volonté, n'est pas compté.
- **Exercices du parcours lombaire, réponses rééquilibrées** : la bonne réponse était la plus longue dans 69 questions sur 84, et en position B dans presque toutes les questions à trois choix. L’ordre des réponses est désormais mélangé de façon stable par question (`lib/melange.ts`), et la longueur des réponses est équilibrée (migration `lombaire_110`) : mauvaises réponses rendues plausibles en gardant l’erreur que corrige le retour, bonnes réponses resserrées sans toucher aux formulations reprises du chapitre.
- **Nouvelle partie « Situations particulières »** dans `PART_ORDER` (`lib/region-modules.ts`), affichée après « Traiter ».

### Corrigé

- **Chapitre « Douleur discogénique »** : l’étude d’O’Keeffe testait « bombement discal », pas « hernie discale », sur des scénarios en ligne, et son effet se retrouve avec ou sans mal de dos.
- **Chapitre « Syndrome de la queue de cheval »** : le délai opératoire n’est plus présenté comme déterminant de la récupération. La plus grande cohorte prospective (621 patients, 2023) ne trouve pas de lien entre délai et résultat à un an ; la forme incomplète reste celle de meilleur pronostic, et la conduite ne change pas (urgences le jour même). Point clé et section 3 réécrits.
- **Lecteur animé, score du premier coup** : revenir sur un exercice avec « Précédent » et y répondre de nouveau remplaçait la première réponse dans le compteur de fin de chapitre et les points. Seule la première réponse compte désormais (la base gardait déjà le premier essai à part).
- **Migration du schéma animé renommée** `20261128_lombaire_18b_region_mode_anime.sql` : rejouées dans l'ordre des noms, les migrations appliquaient le pilote animé avant la création de la colonne `anime`.
- Parcours lombaire : dernières apostrophes droites remplacées par l'apostrophe typographique.
- Parcours lombaire : traits d'union manquants (au-delà, c'est-à-dire, au-dessus, lui-même…) dans les sections et les exercices.
- **Parcours lombaire, relecture complète** : le parcours a été relu chapitre par chapitre (`docs/AUDIT_PARCOURS_LOMBAIRE.md`) et onze points corrigés (`20261128_lombaire_16_corrections_audit.sql`). Trois contredisaient l'axe du parcours lui-même : « Trois catégories » annonçait encore l'ancienne organisation par tissu, le cas 1 concluait « probablement discogénique », et le syndrome de la charnière thoraco-lombaire était présenté comme établi alors que le même chapitre exige du psoas qu'il soit démontré. Il devient une hypothèse à tester par un traitement d'épreuve. Les six cas cliniques concluent désormais par la grille en quatre lignes qu'ils étaient censés intégrer. L'histoire naturelle annonçait un tiers de douleurs résiduelles à un an, quand la revue citée en rapporte 65 %. Une référence non identifiable du chapitre discogénique est remplacée par l'essai d'O'Keeffe (2022), et la phrase proposée au patient ne nomme plus le disque.

### Documentation

- **Parcours animés** (`docs/PARCOURS_ANIMES.md`) : méthode retenue pour animer les parcours avec les personnages, catalogue de scènes, règles des images, et idées refusées ou en attente.

---

## [1.16.1] : 2026-12-07

### Corrigé

- **Espace équipe, notifications** : les heures de silence ne s'appliquaient jamais (l'heure de Paris était mal lue) ; les notifications partent désormais en urgence haute, sans quoi Android et iOS pouvaient les retarder ou les abandonner ; un journal des notifications (Réglages, « Dernières notifications ») montre pour chaque alerte et chaque appareil si elle est partie, a été refusée ou retenue par un réglage.
- **Espace équipe, priorités** : une tâche étoilée reste prioritaire jusqu'à ce qu'elle soit faite, au lieu de disparaître des priorités le lundi suivant. Plus de navigation par semaine ; au-delà de trois priorités ouvertes, un avertissement invite à faire le tri.
- **Espace équipe, « Planifier »** : le plan de diffusion d'un contenu à annoncer échouait à cause de la même lecture de l'heure.

---

## [1.16.0] : 2026-12-02

### Outils internes

- **Espace équipe** (`equipe.osteo-upgrade.fr`, pages `/equipe`) : application installable sur téléphone et ordinateur pour les deux administrateurs. Tableau de bord du matin, tâches du mois par personne avec tâches récurrentes, trois priorités par semaine, boîte à idées (votes, demandes clients, transformation en tâche), fiches de sortie (chaque contenu livré reçoit un kit com, un plan de diffusion et des brouillons écrits par Claude), calendrier éditorial Instagram, TikTok, LinkedIn et newsletter, médiathèque (envoi direct jusqu'à 2 Go), comptes Stripe par produit avec dépenses et export CSV, rôles et objectifs du mois. Notifications push (emails, ventes, alertes, relances, tâches, publications) et récap du lundi par email. (`docs/EQUIPE.md`)
- **Boîte mail** : chaque conversation a un responsable (« Qui répond », la personne est prévenue), des notes internes, et un bouton « En faire une idée », aussi présent sur les tickets de support.
- **Espace équipe, suite** : la boîte mail, le suivi client et le support s'ouvrent dans l'espace équipe (`/equipe/emails`, `/equipe/clients`, `/equipe/support`) avec sa navigation, au lieu de l'administration classique. Le service worker, le manifeste et les icônes de l'application se chargent sans session (icône de l'écran d'accueil sur iPhone).
- **Fiches de sortie à la main** : l'import automatique (journal des versions, chapitres) est retiré, il noyait les vraies sorties sous les correctifs. On crée la fiche quand un contenu mérite d'être annoncé. Bouton « Pas à communiquer » sur chaque ligne.
- **Espace équipe plus simple** : six rubriques au lieu de treize entrées (Accueil, Clients, Tâches, Communication, Comptes, Réglages), chacune avec ses onglets. Les priorités de la semaine et les objectifs du mois passent sur l'Accueil ; les fiches de sortie deviennent « À annoncer », dans Communication avec le calendrier et les médias.
- **Installer l'application** : un encart sur l'Accueil et dans les Réglages explique, selon l'appareil, comment mettre l'espace équipe sur l'écran d'accueil (bouton direct sur Android et ordinateur, gestes illustrés sur iPhone).
- **Tâches à cocher, avec avancement** : une liste par personne, celle de l'autre visible ; un compteur « 13 / 43 chapitres » qui avance d'un clic ; une étoile pour mettre une tâche dans les priorités de la semaine. Les priorités sont désormais des tâches : cochées d'un côté, cochées de l'autre.
- **Attribution des ventes** : la campagne d'un lien (`utm_*`) est retenue sur tout le site, plus seulement sur les funnels, et remonte jusqu'à l'abonnement Stripe.

---

## [1.15.0] : 2026-12-01

### Ajouté

- **Thème de Noël** : neige, guirlande lumineuse sous le logo, bonnet sur le logo et bannière de fêtes en tête du tableau de bord (compte à rebours jusqu’à Noël, puis vœux de bonne année). S’allume seul du 1er décembre au 6 janvier, s’éteint seul ensuite. Le flocon en haut de la barre latérale masque ou réaffiche les décorations, choix mémorisé par navigateur ; la neige ne tombe pas si l’utilisateur a demandé à réduire les animations. Aperçu hors saison avec `?noel=1`. Illustrations facultatives dans `public/noel/` (`noel.webp`, `nouvel-an.webp`), remplacées par un sapin dessiné tant qu’elles manquent. (`lib/noel.ts`, `components/noel/Noel.tsx`)

---

## [1.14.0] : 2026-11-20

### Ajouté

- **Black Friday 2026** : -30 % sur la première année des trois offres annuelles (Premium 349,99 €, MyOsteoFlow et OsteoUpgrade 209,99 €), du 23 au 30 novembre. Bandeau en tête de la landing et grille ouverte sur l'annuel pendant la période. Remise posée d'office au paiement, sans essai gratuit ni cumul avec le tarif étudiant, jamais sur les tarifs Fondateur. Les adhérents mensuels passent à l'annuel au même tarif depuis « Mon abonnement », avec un email de lancement et une relance le dernier jour. Tout s'arrête seul le 30 à minuit. (`lib/black-friday.ts`, `docs/BLACK_FRIDAY_2026.md`)

---

## [1.13.1] : 2026-10-15

### Ajouté

- **Offre étudiant** : -50 % la première année sur les trois offres annuelles (Premium 249,99 €, MyOsteoFlow et OsteoUpgrade 149,99 €), débloquée dès le dépôt d'un justificatif sur « Mon abonnement ». Vérification manuelle dans `/admin/etudiants` : un refus retire la remise, facture la différence si la première année est déjà payée, et envoie un email avec le motif. Justificatifs dans un stockage privé, supprimés dès la décision. (`lib/student-offer.ts`, `docs/OFFRE_ETUDIANT.md`)
- **Codes partenaires ciblés** : à la génération d'un lot (`/admin/partners`), on coche les tarifs visés, offre par offre et rythme par rythme (Premium, MyOsteoFlow, OsteoUpgrade × mensuel, annuel). Sur l'annuel, une durée de 12 mois couvre la première année : Stripe arrête la remise seul. La cible s'affiche dans la liste des codes.
- **Un produit Stripe par rythme** : les prix annuels vivent sur un produit « … (annuel) » distinct du mensuel. C'est la condition pour qu'un code vise l'un sans l'autre, Stripe ne restreignant un coupon que par produit. Le passage mensuel ↔ annuel reste possible depuis le portail.

### Modifié

- **Codes promo ouverts sur l'annuel** : le champ de saisie au paiement n'est plus masqué. C'est le coupon de chaque code qui dit à quels tarifs il s'applique ; les lots existants restent limités au mensuel.

### Retiré

- **Programme école** (code d'accès partagé, tarifs annuels dédiés à -30 %, saisie sur « Mon abonnement ») : il faisait doublon avec les lots de codes, et n'aurait pas su limiter la remise à la première année. Les tables seront supprimées après déploiement (`20261015_drop_partner_programs.sql`).

---

## [1.13.0] : 2026-10-13

### Ajouté

- **Facturation annuelle, deux mois offerts** : Premium 499,99 €/an (au lieu de 599,88 €), MyOsteoFlow et OsteoUpgrade 299,99 €/an (au lieu de 359,88 €). Bascule mensuel/annuel sur la page d'accueil, la page d'inscription et « Mon abonnement ». Les prix annuels sont rattachés aux produits des offres mensuelles, ce qui permet de passer de l'un à l'autre depuis le portail client. (`lib/stripe.ts`, `lib/offers.ts`)
- **Tarif écoles partenaires** (retiré en 1.13.1) : -30 % sur l'annuel pour les stagiaires d'une école partenaire, soit Premium 349,99 €/an, MyOsteoFlow et OsteoUpgrade 209,99 €/an. Chaque école reçoit un code d'accès, géré depuis `/admin/partners` ; le stagiaire le saisit sur « Mon abonnement » ou suit le lien `/settings/subscription?ecole=CODE`. Le rattachement vit dans une table que le navigateur ne peut pas écrire, et le checkout le revérifie. (`supabase/migrations/20261013_annual_and_partner_pricing.sql`, `lib/partner-programs.ts`)
- **Rythme de facturation sur le profil** (`profiles.billing_interval`), écrit par le webhook : l'essai, le tableau de bord et le MRR annoncent désormais le vrai montant d'un abonné annuel au lieu du tarif mensuel.
- **Routes de mise en place** : `POST /api/admin/stripe-annual-prices-setup` crée les six prix annuels dans Stripe (idempotent), `POST /api/admin/stripe-portal-setup` ajoute les tarifs annuels au portail et crée la grille partenaire.

### Modifié

- **Pas de cumul sur les tarifs annuels** : ni code promo, ni remise de funnel sur un tarif annuel standard ou partenaire. Les coupons étant restreints par produit, et les prix annuels partageant les produits des mensuels, un code partenaire s'y serait appliqué sans que Stripe ne l'empêche. Le parrainage reste ouvert à l'annuel standard, pas au tarif école.
- **CGU** : facturation annuelle et tarif écoles partenaires (articles 5.1 et 5.2).

## [1.12.0] : 2026-09-28

### Ajouté

- **Entonnoir de funnel compté en personnes** : visiteurs, formulaire vu, inscrits, départs au paiement, chaque étape rapportée à la précédente. Les anciens compteurs additionnaient des événements : un même visiteur qui renvoyait le formulaire trois fois comptait pour trois leads, et un test de paiement pour un client. (`supabase/migrations/20260928_funnel_stats_v2.sql`)
- **Formulaire vu** : un visiteur est compté quand le bloc d'inscription apparaît à moitié à l'écran. Sans cette étape, impossible de distinguer une page qu'on quitte avant d'arriver au formulaire d'un formulaire qu'on voit sans le remplir.
- **Échecs d'inscription mesurés** : chaque envoi refusé ou perdu est enregistré avec sa raison et le navigateur d'origine, et affiché dans l'éditeur. Jusqu'ici un formulaire qui cassait dans le navigateur d'Instagram ne laissait aucune trace.
- **Part des visiteurs venus d'Instagram ou Facebook**, déduite du user-agent sans le conserver.

### Corrigé

- **Les tests ne faussent plus les statistiques** : les événements émis par un administrateur connecté sont marqués internes et exclus des compteurs, et le trafic de test antérieur au 27 septembre a été marqué rétroactivement. Leur nombre reste affiché, pour savoir ce qui a été écarté.

## [1.11.0] : 2026-09-24

### Ajouté

- **Remise personnelle sur les funnels** : chaque inscription crée son propre code promotionnel Stripe, à usage unique, valable sept jours à compter de cette inscription. Trente pour cent sur les trois premières mensualités, restreint aux trois offres mensuelles publiques. Un code de campagne unique porte une date de fin absolue, identique pour tout le monde, alors que les inscriptions arrivent en continu : annoncer « il vous reste sept jours » dans une séquence permanente n'était donc possible qu'à ce prix. (`lib/funnel-promo.ts`, `supabase/migrations/20260924_funnel_promo.sql`)
- **La remise s'applique sans être recopiée** : le code n'est jamais accepté depuis la requête, il est relu sur le lead à partir du funnel et de l'adresse, puis posé d'office sur la session Stripe. Demander de recopier un code qu'on connaît déjà est une friction gratuite au moment le plus coûteux du parcours. Le champ de saisie reste affiché quand aucune remise ne s'applique, les deux étant exclusifs chez Stripe.
- **La remise suit la personne, pas le lien** : le code est cherché sur l'adresse du compte et non sur le funnel d'arrivée. Quelqu'un qui ferme l'onglet, revient deux jours plus tard et s'abonne depuis la page des tarifs a perdu le paramètre de campagne en route ; lui refuser sa remise pour cette raison aurait été incompréhensible de son côté. Reste la condition qu'on ne peut pas lever : le compte doit porter l'adresse laissée sur la page, ce que l'écran de confirmation et les emails rappellent désormais.
- **Un code refusé ne fait plus échouer le paiement** : un code déjà consommé ou supprimé depuis Stripe faisait échouer la session entière, donc interdisait de s'abonner à quelqu'un qui le voulait et qui payait. La création est réessayée une fois sans remise. Les tarifs Fondateur n'en reçoivent jamais, le coupon étant restreint aux prix mensuels.
- **Le code survit au renvoi du formulaire** : un lead qui en possède déjà un le retrouve tel quel, avec sa date d'origine, même expiré. Un lead qui n'en a pas, parce que Stripe était indisponible, en obtient un à la tentative suivante. Il est visible dans la liste des leads de l'administration, barré une fois périmé, pour répondre à un « j'ai perdu mon code » sans ouvrir Stripe.
- **Séquence email du funnel effet placebo** : six messages sur huit jours, articulés autour du code. Accès et code, un conseil sur la lumière applicable tout de suite, le mécanisme puis OsteoUpgrade, Premium, le rappel de la veille, et un dernier message après expiration qui ne propose plus de remise mais rappelle l'essai. Aucun message ne présume de ce que la personne a regardé ou non, puisque rien ne le mesure. Les variables `{{promo_code}}` et `{{promo_expires}}` passent par `mail_automation_enrollments.metadata` : le moteur d'envoi n'a pas eu à changer. Créée inactive. (`supabase/migrations/20260924_funnel_placebo_sequence.sql`)
- **Le chapitre offert en entier sur `/f/effet-placebo`** : neuf vidéos, toutes promises et débloquées dès l'inscription, là où la page n'en annonçait et n'en ouvrait que sept alors que le chapitre en compte neuf. Vignettes floutées, compteur, durée (31 minutes) et FAQ suivent. La FAQ annonçait aussi « six autres chapitres » en n'en citant que cinq : le premier, « Comprendre l'effet placebo en thérapie manuelle », manquait.
- **Les segments Resend se vident aussi** : la synchronisation avant campagne n'ajoutait que des contacts, jamais n'en retirait, et la campagne partait au segment entier plutôt qu'à la liste qui venait d'être calculée. Quelqu'un qui décochait la lettre d'information dans l'application restait donc dans le segment et continuait de la recevoir : un désabonnement sans effet. La synchronisation aligne désormais le segment sur l'audience dans les deux sens, et le nombre de retraits est renvoyé à l'envoi. (`lib/resend-marketing.ts`)
- **Moins d'appels à Resend avant chaque campagne** : seuls les contacts absents du segment ou dont le nom a changé y sont réécrits, au lieu des centaines d'autres à chaque fois. Un contact que Resend marque désinscrit n'est jamais réécrit, un nouvel envoi risquant de remettre ce drapeau à zéro.
- **Échéance d'affichage** : une échéance de funnel ferme la vente ou se contente de l'annoncer, au choix (`deadline_blocks_checkout`). Une offre limitée doit vraiment se fermer, sinon le décompte est un décor ; une remise limitée, non : passé le délai, le prospect doit pouvoir s'abonner au plein tarif plutôt que de se heurter à une porte fermée.

- **Choix de l'offre sur la page d'inscription** : arrivé depuis une page de vente avec une offre choisie, le visiteur voit les trois abonnements sur la page de création de compte, peut en changer d'un clic, et part au paiement dès son compte créé, sans les deux secondes d'attente d'avant. Le formulaire s'ouvre directement sur l'inscription plutôt que sur la connexion, et quelqu'un de déjà connecté part au paiement sans rien remplir.

- **La remise se voit sur la page** : un encart annonce le bonus avant l'inscription, là où il sert à la décider. Une fois le code obtenu, les blocs tarifs affichent le prix barré, le prix remisé, et un compte à rebours jusqu'à l'échéance du code ; la page d'inscription fait de même sur les trois abonnements. Le tout s'appuie sur un cookie posé à l'inscription, qui expire avec le code : passé la date, la page repasse d'elle-même au prix plein au lieu d'annoncer une remise qui n'existe plus. Ce cookie ne sert qu'à l'affichage, la remise étant relue sur le lead au paiement.
- **Remise activable funnel par funnel** (`promo_enabled`) : toute inscription sur n'importe quel funnel publié créait un code. Une page qui offre du contenu sans rien vendre en distribuait donc aussi, et n'aurait pas pu annoncer honnêtement une remise qu'elle ne maîtrisait pas. Désactivée par défaut, activée sur effet-placebo, réglable dans l'éditeur. (`supabase/migrations/20260924_funnel_promo_enabled.sql`)
- **Compte à rebours de remise** : à échéance, il annonce que la remise a expiré et que l'abonnement reste disponible, plutôt que « cette offre est terminée », qui aurait laissé croire qu'on ne pouvait plus s'abonner.

### Corrigé

- **Boutons invisibles dans Outlook et Hotmail** : les boutons et le bandeau des emails avaient un fond en dégradé sans couleur de secours. Outlook, Hotmail et Outlook.com suppriment les dégradés, le fond devenait transparent, et le texte blanc disparaissait sur fond blanc : bouton cliquable mais invisible, titre du bandeau effacé. Les 33 gabarits étaient concernés, gabarit de référence compris, ainsi que l'email de suivi client (`lib/customer-tracking.ts`). Chaque dégradé est désormais doublé de sa couleur d'arrivée en fond uni ; rien ne change dans les clients qui affichent les dégradés. (`supabase/migrations/20260925_email_gradient_fallback.sql`)
- **Aucun code de remise n'était créé** : le coupon était restreint aux trois offres mensuelles par `applies_to.prices`, paramètre que Stripe ne connaît pas. Il refusait donc la création du coupon, l'inscription était enregistrée sans code, et le paiement se faisait au plein tarif. La restriction passe par les produits (`applies_to.products`), les seuls que Stripe accepte. Le générateur de codes promo et celui des codes partenaires de l'administration portaient le même défaut depuis juin et juillet : aucun code partenaire n'a pu être généré, et aucun compte n'en a jamais utilisé.
- **La seconde offre d'une page était refusée au paiement** : le serveur vérifiait que l'offre demandée était celle de la page, et ne connaissait que l'offre par défaut. Sur la page effet placebo, réglée sur OsteoUpgrade, choisir Premium faisait refuser le paiement juste après la création du compte, en silence, avec un renvoi au tableau de bord. Le visiteur devait alors retrouver seul la page des abonnements. Toute offre mensuelle publique passe désormais ; seule une offre non publique doit figurer sur la page pour être acceptée.

---

## [1.10.0] : 2026-09-22

### Ajouté

- **Newsletter rédigée par blocs (`/admin/mailing`)** : la page ne demande plus d'écrire du HTML. On fait glisser des blocs depuis une palette (titre, texte, image, bouton, encart, citation, séparateur, espace), on écrit directement dedans, et le gabarit maison est appliqué tout seul à l'envoi. Chaque geste au glisser a son équivalent au clic, parce qu'un glisser-déposer ne fonctionne ni au clavier ni sur un écran tactile. Voir `docs/NEWSLETTER.md`.
- **Le gabarit n'est plus un choix** : bandeau dégradé violet, corps blanc, encarts lavande, bouton dégradé, pied de page gris et signature « L'équipe OsteoUpgrade × MyOsteoflow » sont produits par `lib/newsletter.ts`. C'est ce qui garantit qu'une newsletter reste indistinguable des emails de séquence, quel que soit celui qui l'écrit.
- **Le choix de la liste et du mode de diffusion, expliqués sur place** : quatre listes (tous les inscrits, une offre, les contacts pré-lancement, des adresses saisies à la main) avec le nombre de destinataires affiché avant l'envoi, et deux modes décrits en français. La campagne marketing passe par les Broadcasts de Resend et son quota propre ; l'envoi direct passe par le canal transactionnel, celui des factures, et s'arrête à 200 destinataires.
- **Les balises de personnalisation qui fonctionnent réellement** : les étiquettes Prénom, Nom et Email insèrent la syntaxe Resend à trois accolades (`{{{contact.first_name|cher confrère}}}`), avec sa valeur de repli. Les anciennes variables `{{nom}}` et `{{prix}}` appartiennent au moteur de séquences et n'étaient jamais résolues dans une newsletter : elles ne sont plus proposées ici. En envoi direct et pour les tests, la substitution est faite avant l'envoi, sinon le destinataire lirait la balise en toutes lettres.
- **Brouillons et historique (table `newsletters`)** : le contenu est enregistré une seconde et demie après la dernière frappe, donc on peut fermer l'onglet et reprendre d'une autre machine. Une newsletter envoyée devient non modifiable, puisqu'elle est la trace de ce que les abonnés ont reçu ; la dupliquer reprend son contenu, sa liste et son mode. C'est `blocks` qui fait foi et non un HTML stocké : corriger le gabarit corrige aussi les brouillons déjà écrits.
- **Envoi de test avant l'envoi réel** : la newsletter part telle quelle à une ou deux adresses, sans toucher à la liste ni créer de segment chez Resend.

### Modifié

- **La page Newsletter ne fait plus que la newsletter** : la bibliothèque de gabarits et le panneau des automatisations en ont été retirés. Les tables `mail_templates` et `mail_automations` sont intactes et continuent d'alimenter les séquences déclenchées par les événements.
- **L'interrupteur des séquences a suivi les séquences** : il ne vivait que sur la page Newsletter, il est désormais sur `/admin/automations`, à côté des statistiques de la séquence qu'il commande.
- **Les illustrations passent par une URL publique** (`/api/admin/newsletter-image-upload`, Vercel Blob) plutôt que par une pièce jointe `cid:` ou du base64 : une campagne Resend n'accepte pas les premières, et les secondes font grossir le message au point que Gmail le tronque.

### Sécurité

- **Le HTML envoyé est reconstruit sur le serveur** à partir des blocs stockés : ce que façonne le navigateur ne part jamais tel quel. Le texte enrichi est en outre réécrit à chaque frappe dans un format volontairement pauvre, puis réassaini au rendu : ni `<script>`, ni attribut d'événement, ni adresse `javascript:` ne survivent aux deux passes.

## [1.9.0] : 2026-09-18

### Ajouté

- **Simulateur de consultation (`/regions/<slug>/simulateur`)** : un patient est tiré au sort parmi les tableaux du parcours, le praticien mène l'anamnèse en langage libre, le modèle répond dans le rôle du patient, puis le praticien décide des examens et conclut. Vingt cas pour le parcours lombaire, couvrant les dix-sept conduites possibles, de la queue de cheval à l'optimisation fonctionnelle.
- **Un modèle joue le patient, il ne décide de rien d'autre** : les résultats d'examen sont lus dans le cas, jamais produits par le modèle, et le résultat normal par défaut appartient au catalogue d'examens. Un test donne donc le même résultat à chaque fois qu'on le demande, ce qui est la condition pour que la conclusion soit corrigeable. La correction elle-même est un test d'égalité avec la conduite attendue : le modèle n'écrit que le débriefing.
- **La correction s'appuie sur l'arbre de décision** : les conclusions proposées au praticien sont lues dans le `payload` de l'activité `arbre_decision` du parcours, et la migration des cas vérifie dans sa propre transaction qu'aucune conclusion attendue n'est absente de l'arbre. Il n'y a donc pas deux vérités à tenir à jour.
- **Arbre de décision, en schéma complet** : les vingt-neuf nœuds sont dessinés d'un seul tenant, toutes les branches visibles sans rien déplier, la couleur de chaque carte terminale et de sa flèche donnant l'issue avant même la lecture. La mise en page est calculée sans bibliothèque de graphes. Un second mode déroule l'arbre question par question, pour l'appliquer à un patient précis. Il n'est noté dans aucun des deux : ce qu'il enseigne est le chemin, pas le score.
- **Cas et solutions hors de portée du navigateur** : `region_simulation_cases` contient la réponse, sa lecture est donc réservée à la clé service-role et aux administrateurs. Les sessions se lisent mais ne s'écrivent pas côté client, sinon le verdict serait modifiable par celui qu'il évalue.

- **Questionnaires cliniques, dans les chapitres qui les enseignent** : STarT Back et FABQ sous « drapeaux jaunes », DN4 sous « mécanismes de la douleur », EIFEL et Oswestry sous « la grille de décision ». Items, calcul du score et conduite qui en découle, remplissables sur place sans quitter le cours. Le module recommandait le STarT Back dès la première consultation, le simulateur en renvoyait un score et la règle de Flynn exige un FABQ-Travail : la formation demandait des outils qu'elle ne donnait pas. Le rattachement passe par `region_chapter_questionnaires`, comme un chapitre cite un test. Voir `docs/QUESTIONNAIRES.md`.
- **Section « Mesurer, pour pouvoir comparer »** dans la grille de décision : l'EIFEL et l'Oswestry avaient été ajoutés au catalogue alors qu'aucun chapitre n'en parlait. Plutôt que de les laisser orphelins, le passage qui manquait sur la mesure de l'incapacité et sur son suivi a été écrit, avec le piège qui va avec : ces scores mesurent ce que le patient dit de sa vie quotidienne, pas l'état de son dos.
- **Le calcul ne vit pas en base** : aucune de ces règles n'est une somme. Dès que le total du STarT Back atteint 4, c'est le sous-score psychosocial qui tranche et non le total ; une section d'Oswestry laissée vide sort du dénominateur au lieu de compter zéro ; le FABQ ne score que onze de ses seize items. Ces règles sont dans `lib/questionnaires.ts` et `npm run verifier:questionnaires` les vérifie, la base ne portant que les seuils.
- **Aucune réponse enregistrée** : pas de table de passation, le score s'affiche, se copie sans donnée identifiante, et disparaît. Une plateforme de formation n'a pas à devenir un dossier patient.
- **Licences suivies plutôt que supposées (`/admin/questionnaires`)** : le STarT Back demande un accord à Keele pour un usage commercial, l'Oswestry passe par le Mapi Research Trust, les trois autres sont à vérifier. L'état de chaque démarche est une colonne, l'administration alerte tant qu'elle n'est pas réglée, et la page de passation le signale au praticien.
- **Formulations remplaçables sans migration** : sauf le DN4, dont le français est la langue d'origine, les libellés sont fidèles mais ne sont pas les traductions officiellement validées. Ils se remplacent depuis l'administration le jour où la licence apporte la version officielle. Les échelles de réponse, elles, n'y sont pas modifiables : changer une valeur changerait le score sans que personne s'en aperçoive.

### Corrigé

- **Le psoas n'est plus présenté comme un diagnostic lombaire** : le chapitre « diagnostics de voisinage » écrivait que le psoas « douloureux ou raccourci » donne une douleur lombaire basse, reproduite au test de Thomas. Le modèle du muscle raccourci qui tire sur le rachis n'est pas établi, la fiabilité du test de Thomas est moyenne, et aucun test ne désigne le psoas comme source d'une douleur lombaire. Le parcours se contredisait donc lui-même, puisque trois de ses chapitres démontrent qu'on ne nomme pas un tissu à partir d'un examen qui ne peut pas le nommer. Ce qui reste établi est gardé et nommé correctement : la douleur inguinale liée à l'ilio-psoas, selon la terminologie de l'accord de Doha, et l'abcès du psoas, qui est le véritable enjeu de ce muscle en consultation. Les notes des deux tests liés et la bibliographie du chapitre suivent.

- **Entrée « Parcours régionaux » dans la navigation** : elle n'apparaît qu'une fois un parcours publié, ou pour un administrateur. Sans cette condition, une mise en production aurait envoyé tous les abonnés vers une page vide, le parcours lombaire étant encore en brouillon.
- **Parité entre le dépôt et la base** : deux migrations appliquées sans fichier dans `supabase/migrations/` ont été ajoutées, la correction des sources officielles de juillet 2026 et l'arbre de décision. Une base reconstruite depuis les migrations produit de nouveau le même contenu que la production.

---

## [1.8.0] : 2026-09-16

### Ajouté

- **Parcours régionaux (`/regions`)** : environnements d'apprentissage par région anatomique, découpés en chapitres. Les briques existaient déjà et étaient bonnes (pathologies, tests orthopédiques, clusters, vidéos de pratique, exercices) ; ce qui manquait, c'était le fil. Un praticien qui voulait devenir compétent sur la lombalgie devait ouvrir quatre modules distincts et deviner l'ordre dans lequel les parcourir. Voir `docs/PARCOURS_REGIONAUX.md`.
- **Aucune donnée clinique dupliquée** : un chapitre cite les briques, il ne les recopie pas. Un test reste dans `orthopedic_tests`, une vidéo dans `practice_videos`. Corriger une sensibilité à un seul endroit continue de corriger tout le site, la fiche du test comme les chapitres qui la citent. C'est la raison pour laquelle le module est une couche de liaison et non un nouveau référentiel.
- **Module « Région lombaire »** : 26 chapitres, 133 sections, 98 références, de l'épidémiologie aux cas cliniques intégratifs, en passant par les drapeaux rouges, la queue de cheval, les douleurs viscérales, la lombalgie inflammatoire, l'examen neurologique et neurodynamique, les sept tableaux diagnostiques (radiculopathie, sténose, discogénique, facettaire, instabilité, ceinture pelvienne, diagnostics de voisinage), le traitement fondé sur les preuves et la réorientation.
- **Une technique existe avant sa vidéo** : `region_chapter_techniques` porte le catalogue des gestes recommandés indépendamment de ce qui est filmé. Refuser d'écrire une technique tant que la vidéo n'existe pas aurait amputé le contenu de tout ce qui est recommandé mais pas encore tourné, SNAG de Mulligan, protocole McKenzie complet, puncture sèche, neuromobilisation. `to_film` marque ce qui reste à produire, `film_brief` dit ce que la vidéo doit montrer. Sur les 21 techniques du parcours lombaire, 10 sont reliées à une démonstration existante et 11 attendent d'être tournées.
- **Liste de tournage (`/admin/regions`)** : les techniques en attente, avec leur brief, et l'association en un clic à une vidéo de la bibliothèque. Associer remplit `practice_video_id` et repasse `to_film` à faux : la liste se vide d'elle-même.
- **Publication contrôlée** : un module en `draft` n'est lisible que des administrateurs, la policy de lecture laissant passer `is_admin()`. Le contenu clinique est relu avant d'être servi aux abonnés. Le parcours lombaire est livré en brouillon.
- **Compléments au référentiel de tests** : items des règles de prédiction clinique de Flynn et de Hicks, Active Straight Leg Raise, mouvements aberrants lombaires, Schober modifié, test du tapis roulant en deux temps, hyperextension unipodale, palper-rouler de la charnière thoraco-lombaire, hypomobilité segmentaire, signe de la sonnette. Plus trois clusters : règle de Flynn, règle de Hicks, faisceau d'arguments de radiculopathie. Ces fiches profitent aussi au module `/tests`.
- **Sensibilité et spécificité renseignées seulement quand elles existent** : les colonnes restent vides lorsque la littérature ne donne pas de chiffre stable sur une population définie, et l'explication passe dans `interest`. Un chiffre inventé serait pire que pas de chiffre, il serait utilisé pour décider. Le chapitre « Décider avec des probabilités » dit explicitement au lecteur qu'une case vide est un choix.
- **Progression par chapitre** : `region_chapter_progress`, une ligne par chapitre terminé, reprise dans le sommaire et sur la carte du parcours.
- **Partie « Déjouer les pièges »** : trois chapitres sur ce qu'il faut désapprendre. Les tests de position et de mobilité à abandonner, en partant du test des pouces : la sacro-iliaque bouge d'environ deux degrés et un à deux millimètres, la fiabilité inter-examinateurs est faible, et l'asymétrie des repères pelviens est banale chez des sujets sans douleur. Les fausses croyances transmises aux patients, avec une formulation de remplacement pour chacune. Et les biais de raisonnement qui font que tout semble marcher, régression vers la moyenne en tête.
- **Activités interactives** : QCM, vrai-faux, tri de situations par degré d'urgence, cas cliniques guidés étape par étape avec correction à chaque choix, et un calculateur de probabilité post-test. Quatorze activités sur le parcours lombaire. Le score n'est pas une note, il sert à savoir ce qui reste à revoir : les réponses sont enregistrées en dernier état, sans historique, et une activité se refait autant de fois qu'on veut.
- **Les rapports de vraisemblance ne sont jamais saisis à la main** : le calculateur ne stocke que la sensibilité et la spécificité lues sur les fiches de tests, et recalcule les rapports à l'affichage. Un chiffre corrigé sur une fiche corrige l'exercice, et l'exercice ne peut pas contredire la fiche qu'il cite.
- **Vidéo sur les fiches de tests** : la vignette YouTube du test s'affiche dans le chapitre, à côté de sa sensibilité et de sa spécificité, et se lance au clic. Les fiches sans vidéo s'affichent sans, et la vignette apparaît d'elle-même le jour où l'URL est renseignée.
- **Sources primaires vérifiées et liées** : la fiche mémo de la HAS de 2019, jusque-là absente alors qu'elle est la référence opposable en France, la NG59 du NICE et le guide 2023 de l'OMS. Les références des chapitres portent désormais l'URL de l'émetteur.
- **L'axe du parcours change** : la partie diagnostique était organisée par tissu parce que la table `pathologies` l'est, alors que trois de ses chapitres expliquent qu'aucun test ne permet d'identifier le tissu source de façon fiable. Le parcours enseignait une chose et s'organisait selon son contraire. La colonne vertébrale devient ce qui décide réellement du traitement : est-ce que cela relève de moi, quel mécanisme de douleur domine, quel profil de réponse au traitement, quel risque de chronicisation.
- **Nouvelle partie « Classer pour décider »** : trois chapitres placés avant les tableaux cliniques. Les mécanismes de douleur (nociceptif, neuropathique, nociplastique) avec les critères IASP et ceux de Kosek 2021, dont l'hypersensibilité évoquée obligatoire. Le profil de réponse au traitement selon la classification de Delitto révisée par Alrwaily en 2016. Et la grille de décision qui croise les quatre axes, avec la conclusion de consultation en quatre lignes.
- **Les chapitres tissulaires deviennent un répertoire** : ils ne sont pas supprimés, leur contenu est bon et il faut savoir reconnaître ces tableaux. La partie s'appelle « Répertoire des tableaux cliniques » et le chapitre « croiser les axes » dit à quoi elle sert : reconnaître ce qui se distingue vraiment, savoir ce qu'on ne peut pas affirmer, et affiner une première intention après que les axes sont posés.
- **Chapitre « Le rachis lombaire opéré »** : il manquait. Terminologie actuelle (« syndrome douloureux rachidien persistant de type 2 » remplace « syndrome d'échec de la chirurgie du dos », qui nomme un échec et désigne un coupable), recherche systématique des composantes neuropathique et nociplastique, travail des segments adjacents et des hanches, et objectif annoncé en gain de fonction plutôt qu'en disparition de la douleur.
- **Quatre activités pour les nouveaux chapitres**, dont un tri de six patients par mécanisme dominant, un tri par profil de traitement, et un cas guidé qui déroule les quatre axes sur une lombalgie de trois ans. Le tri bascule sur une palette neutre quand ses catégories ne sont pas des degrés de gravité : un dégradé rouge vers vert suggérerait une hiérarchie qui n'existe pas entre trois mécanismes de douleur.
- **Grille HAS par durée et par risque** : poussée aiguë, lombalgie à risque de chronicité, lombalgie chronique. La catégorie intermédiaire est celle sur laquelle on peut encore agir, et c'est celle qui disparaît quand on raisonne seulement en aigu contre chronique.

### Corrigé

- **Mise à jour du NICE du 29 juillet 2026** : le module présentait comme actuelles deux recommandations que le NICE a retirées, sur les thérapies psychologiques (1.2.13) et les programmes combinés physiques et psychologiques (1.2.14), en partie parce que des travaux qui les fondaient ont été rétractés. Les chapitres concernés ont été repris, et une section explique la divergence qui subsiste avec l'OMS, qui maintient l'option en recommandation conditionnelle. Dire qu'une recommandation a changé, et pourquoi, vaut mieux qu'une liste tranchée.
- **Thérapie manuelle** : la recommandation 1.2.7 amendée est désormais citée dans sa forme actuelle, « uniquement dans le cadre d'un programme de traitement qui comprend de l'exercice », sans la mention « avec ou sans thérapie psychologique » qu'elle portait.
- **Imagerie** : la position de la HAS manquait. Une IRM est recommandée au delà de trois mois d'évolution, ce que le chapitre ne disait pas, avec l'explication à donner au patient sur l'absence de corrélation systématique entre signes radiologiques et symptômes.

- **« Tight thrust test »** devient **« Thigh thrust test »** dans le référentiel des tests sacro-iliaques. La coquille était visible des abonnés sur une fiche clinique ; le nom n'est qu'un libellé d'affichage, aucune requête ne s'y appuyait.

---

## [1.7.0] : 2026-09-08

### Ajouté

- **Suivi des clients (`/admin/clients`)** : nouveau module d'administration qui répond à ce que `profiles` seul ne permettait pas de savoir : ce compte a-t-il pris l'essai, l'a-t-il annulé et pourquoi, quelle offre a-t-il prise, et que lui a-t-on déjà écrit. Tableau triable sur toutes les colonnes, filtres par étape du cycle de vie, offre et étiquette, sélection multiple, export CSV de la liste affichée. Voir `docs/SUIVI_CLIENTS.md`.
- **Chronologie client (`customer_events`)** : `profiles` ne porte que l'état courant, un compte résilié y est indiscernable d'un compte jamais converti. Les inscriptions (trigger SQL), les essais, abonnements, changements d'offre, renouvellements, impayés et résiliations (webhook Stripe) laissent désormais une trace datée. Les comptes existants ont été rattrapés depuis leurs dates connues, marqués `source = 'backfill'`.
- **Motif de résiliation conservé** : le motif et le commentaire saisis dans le portail client Stripe étaient lus dans la notification à l'administrateur puis perdus. Ils sont stockés sur l'événement `canceled`, affichés sur la fiche et agrégés en tête du module.
- **Envoi d'emails depuis la fiche client** : message libre au gabarit maison avec champs de fusion (`{{prenom}}`, `{{nom}}`, `{{offre}}`) et bouton facultatif, à un compte ou à une sélection. Chaque envoi laisse une ligne dans `customer_emails`, échecs compris : un email refusé par Resend reste visible, plutôt que de faire croire à une relance jamais reçue.
- **Enquêtes « pourquoi ? »** : quatre questions prédéfinies selon l'étape du parcours (pourquoi ne pas s'être abonné, pourquoi l'essai a été annulé, pourquoi la résiliation, satisfaction notée de 1 à 5). Chaque destinataire reçoit un lien personnel ouvrant `/avis/<token>`, sans connexion : exiger un compte pour répondre à « pourquoi êtes-vous parti ? » écarterait précisément les personnes interrogées. Les réponses sont regroupées dans un onglet dédié, avec le classement des motifs les plus cités.
- **Suivi des ouvertures et des clics** : nouveau webhook `POST /api/emails/events` (signature Svix, secret propre dans `RESEND_EVENTS_WEBHOOK_SECRET`, Resend en attribuant un par point de terminaison). Demande aussi d'activer *Open Tracking* et *Click Tracking* sur le domaine, sans quoi les événements d'ouverture n'existent pas. Faute de ces réglages un email reste au statut « envoyé » : on saurait qu'il est parti, jamais s'il a été lu.
- **Onglet « À traiter » et voyants d'action** : le module ouvre désormais sur ce qu'il y a à faire, pas sur un annuaire. Huit signaux calculés (essai qui se termine, impayé, départ récent jamais interrogé, abonné sans connexion depuis 45 jours, réponse d'enquête laissée sans suite, essai ou inscription sans la moindre relance, adresse en échec), triés par urgence, avec la raison écrite en clair et le bouton correspondant. Un point de couleur reprend le signal le plus urgent dans la liste complète.
- **L'usage de MyOsteoFlow compte enfin** : `last_login_date` ne mesurait que les visites du site, alors qu'un abonné MyOsteoFlow travaille dans le logiciel sans jamais l'ouvrir. Le module désignait donc comme dormant le client le plus assidu : vérification faite sur la base, le seul signal « abonné dormant » qui s'allumait était ce faux positif. La vue lit désormais `osteoflow_sessions.last_active_at`, rafraîchi à chaque vérification de licence.
- **Les deux usages restent distincts** : site et logiciel sont mesurés séparément dans la vue comme dans la fiche, les fusionner perdrait ce qu'ils ont d'intéressant. Deux signaux en découlent : « payé, jamais ouvert » pour un abonné qui n'a jamais lancé un produit qu'il paie, et « moitié de son offre inutilisée » pour une offre Premium dont un seul des deux produits sert. `last_activity_at` n'agrège les deux que pour repérer un silence complet.
- **Des voyants qui s'éteignent seuls** : chaque signal porte une fenêtre qui se referme et s'éteint dès qu'un contact lui est postérieur, email envoyé d'ici ou action consignée à la main, sans rien à cocher. Sans ces deux règles la moitié des comptes brilleraient en permanence, on cesserait de les regarder, et les voyants deviendraient du papier peint. La vue expose `last_contact_at`, qui agrège les emails partis et les contacts consignés sur un autre canal : ne regarder que les emails éteindrait un signal sur un appel jamais passé, et le maintiendrait allumé après un appel passé.
- **Consigner ce qui s'est passé hors du module** : bouton *Consigner*, sur une fiche ou sur une sélection. Inscrit dans la chronologie, à une date passée choisie, une relance partie de votre boîte, un appel, un message, une réponse reçue ailleurs, ou le motif de départ d'une résiliation antérieure. Sans cette saisie, la fiche d'une personne relancée trois fois affirmait « jamais relancé » et le filtre du même nom la remontait en tête des comptes à contacter : une fiche fausse est pire qu'une fiche vide, elle fait agir à tort. Les entrées consignées sont les seules supprimables, un événement Stripe étant un fait et non une saisie.
- **`emails_tracked` distinct de `emails_sent`** : un email consigné n'aura jamais de statut d'ouverture, rien ne pouvant être mesuré d'un message parti d'ailleurs. Le filtre « sans réaction » ne compte que les envois réellement suivis, faute de quoi il affirmerait « relancé, aucun signe de vie » là où la vérité est « nous n'en savons rien ».
- **Un essai annulé n'est pas une résiliation** : la vue distingue `trial_canceled` de `canceled`. Sans cette séparation, un compte ayant abandonné son essai était classé « résilié » et se voyait proposer l'enquête « pourquoi avez-vous résilié votre abonnement ? », sur un abonnement qu'il n'a jamais eu, tandis que l'enquête portant sur l'essai devenait inatteignable.
- **Un envoi refusé n'est pas une relance** : `emails_sent` excluait déjà les statuts `failed`, exposés à part dans `emails_failed` et remontés en indicateur. Les compter comme des envois sortait la personne de « jamais relancé », donc on cessait de la relancer, et la faisait entrer dans « sans réaction » comme si elle avait ignoré un message jamais reçu.
- **Notification à chaque réponse d'enquête** : la cloche admin porte désormais la réponse elle-même (motif, note, début du texte libre), et pas seulement le fait qu'il y en ait une. Une réponse qui n'arrive nulle part défait l'intérêt d'avoir posé la question : personne ne consulte un onglet « Réponses » au hasard, et un client qui vient d'expliquer son départ est celui qu'on peut encore rappeler.
- **Notes internes et étiquettes** : annotations libres par compte et étiquettes de segmentation (`profiles.admin_tags`), filtrables depuis la liste.
- **Listes de travail** : filtres rapides « jamais relancé », « n'ouvre jamais », « inactif 30 jours » et « enquête sans réponse », plus le taux de conversion des essais, que rien ne mesurait jusqu'ici.

---

## [1.6.0] : 2026-09-03

### Ajouté

- **`/api/osteoflow/live-anamnesis`** : extraction incrémentale d'une anamnèse dictée, pour le mode consultation de MyOsteoFlow. Reçoit un passage qui vient d'être prononcé et l'état des lignes déjà relevées avec leur identifiant ; renvoie des opérations (`add`, `update`, `remove`) sur ces lignes plutôt qu'une nouvelle synthèse. C'est ce qui permet à « c'est à gauche, ah non pardon à droite » de corriger la ligne existante au lieu d'en empiler une seconde qui la contredirait : deux lignes contradictoires sont pires que pas de ligne du tout.
- **Texte libre, axes fermés** : le texte des lignes n'est soumis à aucun vocabulaire, imposer un lexique abîmerait la formulation et n'est pas nécessaire pour afficher. Seul l'AXE de chaque ligne est pris dans une liste fermée de quinze valeurs, parce qu'il sert ensuite à dire ce qui manque et qu'on ne détecte pas une absence sans référence. Cette liste est générique et non régionale : une liste par pathologie demanderait un développement par région et se périmerait.
- **Dépistage des drapeaux rouges en direct** : seule exception à la règle de non-déduction, reprise du prompt de structuration. Le passage est passé en revue pour les dix familles de signaux d'alerte, y compris par recoupement, et mieux vaut signaler par excès que manquer un signe.
- **Confiance et verbatim par ligne** : une transcription douteuse est marquée et accompagnée des mots du patient, sans reformulation, pour que le praticien tranche sans redemander.
- **Modèle et cache** : Haiku par défaut, réglable par `LIVE_ANAMNESIS_MODEL`. La route étant appelée toutes les dix à quinze secondes pendant une consultation, le prompt système est mis en cache pour ne pas être repayé à chaque passage, et une réponse illisible renvoie une liste d'opérations vide plutôt que d'interrompre la dictée.

---

## [1.5.0] : 2026-09-03

### Ajouté

- **Structuration d'anamnèse : phrase de synthèse** : `/api/osteoflow/ai` renvoie désormais un champ `summary` en plus du motif et des cartes. Une phrase de vingt-cinq mots au plus, au style télégraphique, écrite pour être relue à voix haute au patient en fin d'interrogatoire : il confirme ou corrige lui-même, ce qui vérifie à la source au lieu de faire relire trente items au praticien. L'ordre est imposé (motif, ancienneté, circonstance, localisation et côté, intensité, irradiation, drapeaux rouges) et la phrase ne peut contenir aucun fait absent des cartes. (`app/api/osteoflow/ai/route.ts`)
- **`/api/osteoflow/summarize-anamnesis`** : nouvelle route, protégée par le même secret de proxy, qui produit cette phrase à partir de cartes DÉJÀ structurées. Elle sert la reprise des consultations antérieures de MyOsteoFlow, dont les cartes sont en base mais qui ont été traitées avant l'existence du champ `summary`. Résumer des faits déjà relevés n'est pas une tâche de raisonnement : le modèle est Haiku, réglable par `SUMMARY_MODEL`. Les items valant « — » (sujet non abordé) ne sont pas transmis, les transmettre ferait passer une absence pour un fait. Tailles bornées à l'entrée (20 rubriques, 40 items, 500 caractères).

### Amélioré

- **Marge de sortie de la structuration** : `max_tokens` passe de 3000 à 3200. La réponse porte maintenant le texte markdown, le tableau des sections ET la phrase de synthèse ; une anamnèse longue tronquait sinon le JSON, ce qui faisait retomber le client sur un affichage sans cartes.

---

## [1.4.0] : 2026-09-02

### Ajouté

- **Bloc « Aperçu verrouillé »** : grille de cartes cadenassées et numérotées, avec des repères de format, pour montrer qu'il y a du contenu derrière le formulaire sans le dévoiler.
- **Vraies vignettes, floutées** : le bloc accepte une liste d'URL d'images, affichées floutées à 8 px derrière le cadenas. Les vignettes des vidéos sont des diapositives entières : en dessous de 8 px le titre de la leçon redevient déchiffrable, ce qui reviendrait à publier le programme que la page est censée réserver. Sans URL, la carte reste une silhouette neutre.
- **Contenu réservé aux inscrits** : chaque bloc peut être marqué comme réservé. Il n'est alors pas envoyé au navigateur tant que le visiteur n'a pas laissé son email, le tri étant fait côté serveur. Déverrouillage par le cookie `ou_optin_<slug>` posé à l'inscription, puis nouveau rendu serveur.
- **Nom et prénom** au formulaire de capture, en deux champs distincts.
- **Liens Vimeo de partage acceptés** : `vimeo.com/123?share=copy` est converti en lien d'intégration à l'enregistrement, en réutilisant `extractVimeoId` du module e-learning. Idem pour `youtu.be` et `youtube.com/watch`.
- **Deux offres sur une même page** : un bloc tarifs peut porter sa propre offre et sa mise en avant, pour présenter OsteoUpgrade et Premium côte à côte.
- **Funnel « effet placebo »** : page en brouillon offrant les 7 vidéos du chapitre « Optimiser le Cabinet » contre un email, puis les deux offres.

- **Funnels : pages de vente éditables** : nouveau module `/f/<slug>`, créé et modifié depuis **Administration → Funnels** sans redéploiement. Onze types de blocs (accroche, vidéo, bénéfices, témoignages, programme, tarifs, garantie, FAQ, appel à l'action, capture email, texte), réordonnables. Contenu stocké en JSONB, validé par `funnelInputSchema`. (`app/f/[slug]/`, `app/admin/funnels/`, `components/funnel/`, `lib/funnels.ts`)
- **Capture de leads sans compte** : bloc formulaire alimentant `mail_contacts` via `triggerAutomations`, donc la même liste de diffusion que l'inscription. Chaque opt-in déclenche les automatisations dont le déclencheur vaut `funnel:<slug>` : une séquence par campagne, créée dans Automatisations sans écrire de code. (`app/api/funnels/lead/`)
- **Échéance d'offre** : aucune, date fixe commune, ou J+N propre à chaque lead (offre permanente à fenêtre individuelle). Compte à rebours dans les blocs accroche, tarifs et appel à l'action. Un renvoi du formulaire ne repousse pas l'échéance.
- **Attribution des campagnes (UTM)** : les paramètres UTM sont captés à l'arrivée dans le cookie premier-partie `ou_attrib` (90 jours, premier contact conservé) et réinjectés dans les metadata de la session et de l'abonnement Stripe. Une vente est désormais rattachable à la campagne qui l'a produite. (`lib/utm.ts`)
- **Mesure par funnel** : vues, clics CTA, opt-ins et départs au paiement, avec la liste des derniers leads et leur campagne. (`app/api/funnels/track/`)
- **Tables `funnels`, `funnel_leads`, `funnel_events`** : RLS admin uniquement, aucune politique `anon` : le rendu public passe par la clé service-role, qui filtre sur `status = 'published'`. (`supabase/migrations/20260902_funnels.sql`)
- **Funnel d'exemple « épaule »** : page `/f/examen-clinique-epaule` (créée en brouillon) et sa séquence de 5 emails sur 9 jours, fournie en migration non appliquée (`20260902_funnel_epaule_sequence.sql`), inactive à la création. S'appuie sur la formation « Examen clinique de l'épaule basé sur les preuves » déjà offerte aux comptes gratuits.
- **Filigrane de marque** en fond d'accroche : la sphère du logo en débord à droite (`public/logo-mark.png`, extraite du lockup existant), activable par case à cocher.
- **Fond clair ou sombre** pour l'accroche et le rappel final, au choix dans l'éditeur. Le clair devient le défaut : dégradé bleu très pâle vers blanc, halos de marque atténués, texte ardoise.
- **Bloc « Photo »** : envoi d'image vers Vercel Blob depuis l'éditeur (`/api/funnels/image-upload`, admin uniquement, SVG exclu), avec texte alternatif, légende et affichage pleine largeur ou dans la colonne de lecture. Le champ image de l'accroche, déclaré mais jamais rendu ni saisissable, est branché du même coup.
- **Aperçu des brouillons** : `/f/<slug>?preview=1`, réservé aux admins connectés, pour relire une page avant de la publier. (`lib/supabase-server-helpers.ts` : ajout de `createServerComponentClient`)
- **Documentation** : `docs/FUNNELS.md`.

### Corrigé

- **Funnels : compteurs plafonnés en silence** : vues et leads étaient comptés à partir des lignes ramenées par PostgREST, dont le nombre est plafonné par requête. Au-delà de ce plafond les chiffres se seraient figés sans erreur, sur des données servant à décider. L'agrégation passe dans la fonction SQL `funnel_stats`, vérifiée à 2 500 vues et 1 400 leads. (`supabase/migrations/20260902_funnel_stats.sql`)
- **Funnels : brouillon en 404 sans explication** : l'éditeur présentait l'URL d'un funnel non publié comme un lien ordinaire, qui renvoyait une 404 sans dire pourquoi. L'URL pointe désormais vers `/f/<slug>?preview=1` tant que la page n'est pas en ligne, le statut est explicite (« Brouillon (404 pour les visiteurs) ») et un rappel invite à publier. L'aperçu est réservé aux admins connectés et affiche un bandeau d'avertissement.
- **Funnels : l'email capté n'entrait pas dans la liste de diffusion** : `triggerAutomations` sort dès qu'aucune séquence active ne correspond à l'événement, donc avant sa propre création de contact. Un formulaire dont la séquence n'était pas encore écrite : l'état normal juste après la publication d'une page : enregistrait le lead sans jamais créer le contact. La résolution du contact est extraite dans `ensureMailContact()` et appelée avant toute recherche de séquence. (`lib/automation-triggers.ts`, `app/api/funnels/lead/route.ts`)
- **Funnels : offre datée encore achetable après la fin** : `/api/stripe/checkout` ne vérifiait aucune échéance ; le compte à rebours n'engageait que le navigateur. La route résout désormais le funnel côté serveur et refuse une offre expirée (date fixe ou échéance individuelle du lead), ainsi qu'une offre ne correspondant pas à celle annoncée par la page.
- **Funnels : URL de CTA non filtrée** : `ctaUrl` n'était validé que comme texte court et était assigné à `window.location.href`. Une URL `javascript:` enregistrée en base s'exécutait donc dans l'origine de l'application au premier clic. Les liens sont restreints à `http(s)` à l'enregistrement et au clic (`safeLinkUrl`).
- **Funnels : attribution contradictoire** : lorsqu'un visiteur déjà attribué à une campagne rouvrait la page avec d'autres paramètres UTM, le cookie conservait bien la première campagne mais les leads et événements enregistraient la seconde. Le cookie fait désormais foi partout.
- **Funnels : séquence impossible à créer depuis l'interface** : l'éditeur renvoyait vers Administration → Automatisations, qui ne sait que lister et activer des séquences existantes (aucun écran n'appelle `POST /api/automations`). L'éditeur crée maintenant la séquence et son déclencheur, et signale explicitement qu'une séquence sans étape n'envoie rien.

### Amélioré

- **Parcours d'achat depuis un funnel** : `/auth` accepte `?plan=` et `?funnel=` et enchaîne sur le paiement Stripe dès le compte créé, au lieu de renvoyer au tableau de bord : le visiteur n'a plus à retrouver l'offre qu'il venait d'accepter.
- **Middleware** : les pages `/f/` sont exclues du contrôle de session, qui ajoutait une lecture Supabase à chaque visite sur les pages où la vitesse d'affichage se paie en conversions.

---

## [1.3.0] — 2026-05-25

### Ajouté

- **Notifications admin temps réel** : cloche dans la sidebar (section Administration uniquement) avec badge de non-lus. Panel slide-over droit listant les notifications par type (bug report, nouvel abonnement, parrainage). Marquage lu / tout lire. Alimentation automatique via Supabase Realtime (INSERT sur `admin_notifications`). (`components/AdminNotificationBell.tsx`, `lib/admin-notify.ts`)
- **Table `admin_notifications`** : migration Supabase avec RLS admin-only et publication realtime. (`apply_migration: create_admin_notifications`)
- **Bannière bêta** : bandeau visible sur toutes les pages avec bouton "Signaler un problème". Modal avec champ email optionnel et description. Envoi vers `ADMIN_EMAIL` via Resend + notification interne temps réel. (`components/BetaBanner.tsx`, `app/api/bug-report/route.ts`)
- **Notif admin nouvel abonnement** : le webhook Stripe insère automatiquement une notification interne à chaque `checkout.session.completed`. (`app/api/stripe/webhook/route.ts`)

### Amélioré

- **Landing page — OsteoFlow** : repositionné de "Bonus #1" à "Inclus avec Premium" avec 6 fonctionnalités détaillées (dossiers patients, consultations, prise de note par IA, objectifs cabinet, comptabilité, statistiques).
- **Landing page — Tarifs** : section comparatif et section tarifs fusionnées en un seul bloc. Calcul transparent affiché : 300 + 200 + 250 = 750€/an vs 240€/an OsteoUpgrade.
- **Landing page — Philosophie** : section preuve sociale remplacée par "Notre philosophie" (3 piliers : EBP, pratique cabinet, évolution mensuelle).
- **Footer public** : "Séminaires" supprimé des Ressources, lien "Modules" → "OsteoFlow" (`/#osteoflow`), accents corrigés dans la description.
- **Navigation utilisateur** : module Exercices retiré du menu (sera intégré à OsteoFlow à terme).

### Corrigé

- **Landing page** : tous les accents manquants corrigés (`référence`, `Développée`, `orthopédiques`, `détaillées`, etc.), tirets cadratins supprimés, lien nav "Modules" → "OsteoFlow" corrigé.
- **Landing page** : "Diagnostics & Pathologies" retiré de la liste des fonctionnalités (module non encore disponible aux utilisateurs).
- **Landing page — Outils professionnels** : description nettoyée des références aux fiches exercices patients.

---

## [1.2.0] — 2026-02-28

### Ajouté

- **Comptes free — navigation débloquée** : E-Learning, Pratique et Outils accessibles depuis la sidebar ; le contenu premium reste flouté page par page via `FreeContentGate`.
- **Comptes free — "Passer Premium"** : bouton doré animé dans la sidebar et bandeau d'upgrade sur le dashboard.
- **Revue de littérature** : articles non-épaule floutés pour les comptes free (cohérence avec Pratique et Tests).

### Corrigé

- **Quiz — verrouillage inter-chapitres** : `isSubpartAccessible` ne propageait pas le verrou entre chapitres. Remplacé par `computeAccessibleSubparts` (Set propagé). (`app/elearning/cours/page.tsx`)
- **Quiz — données vides pour les free** : politiques RLS trop restrictives empêchaient les comptes free de lire les quizzes. Nouvelle migration `20260228_free_user_quiz_access.sql` : les free peuvent lire les quizzes des formations `is_free_access = true`.
- **Pratique — `isVideoLocked` manquant** : variable perdue lors du merge avec conflit, corrigée dans la foulée.

---

## [1.1.0] — 2026-02-28

### Ajouté

- **Parrainage** : page `/parrainage` dédiée accessible à tous, contenu adapté au rôle (Gold : code + gains + cagnotte ; Silver : teasing Gold ; Free : CTA offres). Lien dans la navigation pour tous.
- **Admin — Codes promo** : page `/admin/promo` pour générer des codes Stripe -100€ sur Gold (personnalisable, nb d'utilisations, barre de progression, désactivation).
- **Checkout Stripe** : champ code promo visible lors du paiement (`allow_promotion_codes`).
- **Parrainage avant paiement** : rappel de code affiché avant redirection Stripe, passage sans code possible.
- **Miniatures Vimeo** : récupération serveur via oEmbed (`vimeo_id`, `thumbnail_url`, `duration_seconds`) pour éviter les cartes noires.
- **Module Pratique** : lecteur vidéo en modal, formulaire admin en modal, gestion catégories en modal, onglets régions avec retour à la ligne, pagination (12/page), région "Bassin", fusion "Pied & Cheville".
- **Footer** : présent sur toutes les pages avec liens légaux (Mentions légales, CGU/CGV, Confidentialité).
- **Bandeau cookies RGPD** : consentement à la première visite, mémorisé en localStorage.
- **Liens légaux** dans la sidebar sous le bouton déconnexion.
- **Mot de passe oublié** : lien sur l'écran de connexion + page dédiée.
- **Fenêtre changelog admin** : popup automatique à chaque mise à jour pour les administrateurs.
- **Tests orthopédiques** ajouté dans la navigation E-Learning.

### Amélioré

- **CGU** : tarifs corrects (Silver 29€/mois ou 240€/an, Gold 499€/an), suppression engagement 12 mois, section Programme Ambassadeur Gold.
- **Emails** : tarifs et conditions alignés avec les CGU.
- **Module Pratique** : ordre d'affichage automatique si champ laissé vide.
- **Page abonnement** : section parrainage enrichie selon le rôle.
- **Parrainage Silver mensuel** : codes non proposés sur l'offre mensuelle.

### Corrigé

- Sécurité — trigger gamification passé en `SECURITY DEFINER` (erreur 403 progression vidéo).
- CSP — autorisation du widget Vercel Live.
- Programme ambassadeur — virement bancaire dès 50€ cumulés (pas un crédit plateforme).
- Revue de littérature — retours à la ligne respectés dans l'affichage des articles.
- Module Pratique — bug qui chargeait toujours la première vidéo au lieu de celle cliquée.
- Module Pratique — fallback visuel si miniature échoue au chargement.

-- Vingt et unième chapitre mis en scène : « Les diagnostics de voisinage »
-- (slug voisinage), partie « Répertoire des tableaux cliniques ». Voir
-- docs/PARCOURS_ANIMES.md.
--
-- Le chapitre n'avait aucune activité. Un personnage par section ;
-- ouverture « Sur l'os » avec M. Dupont ; histoire à choix « Le traitement
-- d'épreuve » (l'hypothèse de la charnière) ; tri « Quel voisin ? » ;
-- « Que dites-vous ? » « Mon psoas » avec Mme Martin.
--
-- Correction : le premier point clé présentait le syndrome de Maigne comme
-- un fait (« produite à la charnière »), alors que le texte le dit non
-- validé. Point clé ajouté sur le psoas. Mise en évidence du texte, avec
-- vérification que le texte lu ne change pas. Rejouable.

DO $do$
DECLARE
  v_ch UUID;
  v_n INTEGER;
  v_avant TEXT;
  v_apres TEXT;
BEGIN
  SELECT c.id INTO v_ch
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE m.slug = 'lombaire' AND c.slug = 'voisinage';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre voisinage absent';
  END IF;

  UPDATE public.region_chapters
     SET anime = true,
         key_points = to_jsonb(ARRAY[
           'Syndrome de Maigne : douleur de crête iliaque ou de fesse haute attribuée à la charnière thoraco-lombaire. Modèle non validé : une hypothèse à tester par un traitement d’épreuve, pas un diagnostic à annoncer.',
           'Névralgie clunéale : point exquis sur la crête iliaque, à environ 7 cm de la ligne médiane, avec reproduction de la douleur à la pression.',
           'Méralgie paresthésique : brûlure et hypoesthésie de la face antéro-latérale de cuisse, sans déficit moteur, sans douleur lombaire.',
           'Tendinopathie proximale des ischio-jambiers : douleur d’ischion en position assise prolongée et en course, reproduite en charge et en étirement.',
           'Psoas : la douleur inguinale liée à l’ilio-psoas est reconnue, le psoas « raccourci » qui causerait la lombalgie ne l’est pas. Une douleur de psoas récente avec fièvre fait penser à un abcès.'
         ])
   WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Le syndrome de la charnière thoraco-lombaire', 'dupont', 'douleur',
       'Ça me fait mal là, sur l’os du bassin. On m’a soigné le bas du dos, et rien n’a bougé.'),
      ('La névralgie des nerfs clunéaux', 'lefevre', 'douleur',
       'Aïe ! C’est exactement ça, ma douleur. Même celle qui descend.'),
      ('La méralgie paresthésique', 'thomas', 'raconte',
       'Ça brûle sur le côté de la cuisse depuis que je porte ma ceinture à outils.'),
      ('La tendinopathie proximale des ischio-jambiers', 'martin', 'raconte',
       'Sur une chaise dure, je ne tiens pas vingt minutes. Et courir, n’en parlons pas.'),
      ('Ce qu’on fait pour ces trois tableaux', 'osteo', 'debout',
       'Un nerf qu’on libère, un point qu’on soulage, un tendon qu’on recharge : trois traitements différents.'),
      ('Le psoas : ce qui est établi, et ce qui ne l’est pas', 'scientifique', 'presente',
       'Le psoas qui tire sur le rachis, aucune étude ne l’établit. L’abcès du psoas, lui, existe.'),
      ('L’anomalie de transition lombo-sacrée', 'osteo', 'attention',
       'Une vertèbre de plus ou de moins, et toute la numérotation change.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 7 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 7', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Sur l’os', 'Le traitement d’épreuve', 'Quel voisin ?', 'Mon psoas');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Sur l’os', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "dupont", "expression": "douleur", "texte": "Ça me fait mal là, sur l’os du bassin, d’un seul côté."},
     {"personnage": "osteo", "expression": "attention", "texte": "Montrez-moi du doigt. Juste sur la crête, donc."},
     {"personnage": "dupont", "expression": "raconte", "texte": "On m’a soigné le bas du dos pendant des semaines. Rien n’a bougé."},
     {"personnage": "osteo", "expression": "debout", "texte": "Alors la douleur vient peut-être d’à côté : d’un nerf qui passe sur cet os, ou d’un étage plus haut dans le dos."},
     {"personnage": "dupont", "expression": "reflechit", "texte": "Et comment on sait lequel ?"},
     {"personnage": "osteo", "expression": "sourire", "texte": "On cherche un point précis, on teste une piste à la fois, et on mesure ce qui change. Si rien ne change, on change de piste."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'scene', 'Le traitement d’épreuve',
   'M. Dupont, douleur de crête iliaque gauche, rien au traitement de L4-L5 et L5-S1. Pression douloureuse en T12-L1, palper-rouler positif du même côté.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "dupont", "expression": "reflechit", "texte": "Vous avez trouvé quelque chose plus haut dans le dos ?"}
       ],
       "choix": [
         {"label": "C’est votre charnière dorso-lombaire qui envoie la douleur sur le bassin. On va la traiter jusqu’à ce que ça passe.", "vers": "annoncer"},
         {"label": "C’est une piste. Je mesure la pression du point de crête et votre mouvement douloureux, je traite cet étage, et je remesure tout de suite. Sans changement en deux ou trois séances, on l’abandonne.", "vers": "tester"},
         {"label": "Je traite tout : le haut, le bas, le bassin. Quelque chose finira par marcher.", "vers": "tout"}
       ]
     },
     "annoncer": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "C’est votre charnière, c’est sûr. On va la débloquer."},
         {"personnage": "dupont", "expression": "inquiet", "texte": "Et si dans un mois ça n’a toujours pas bougé ?"}
       ],
       "fin": {"ton": "mal", "titre": "Un diagnostic qu’on ne peut pas poser",
               "texte": "Le syndrome n’a pas été validé contre un critère de référence, et une douleur provoquée en T12-L1 ne prouve pas que ce segment produit la douleur de la fesse. On ne l’annonce pas, on le teste."}
     },
     "tester": {
       "repliques": [
         {"personnage": "osteo", "expression": "attention", "texte": "Avant : la pression du point de crête fait 7 sur 10. Je travaille l’étage… Et maintenant ?"},
         {"personnage": "dupont", "expression": "soulage", "texte": "Trois, peut-être. Nettement moins."},
         {"personnage": "osteo", "expression": "sourire", "texte": "La piste tient. On continue, et on remesure à chaque séance."}
       ],
       "fin": {"ton": "bien", "titre": "Une hypothèse qui se mesure",
               "texte": "Un signe comparable choisi avant la technique, remesuré juste après : c’est ce qui rend le traitement d’épreuve défendable. S’il ne change pas en deux ou trois séances, l’hypothèse est abandonnée, et on pense aux nerfs clunéaux."}
     },
     "tout": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "On prend tout, on verra bien ce qui marche."},
         {"personnage": "dupont", "expression": "reflechit", "texte": "Et si ça marche, on saura ce que c’était ?"}
       ],
       "fin": {"ton": "moyen", "titre": "Plus rien à apprendre",
               "texte": "Tout traiter à la fois empêche de savoir ce qui agit. Une hypothèse à la fois, un signe comparable remesuré : c’est ainsi qu’on garde ou qu’on abandonne une piste."}
     }
   }}$j$::jsonb,
   NULL, 1, 0),

  (v_ch, 'tri_drapeaux', 'Quel voisin ?',
   'Six patients consultent pour une « lombalgie » ou une « sciatique ». Quel voisin évoquez-vous ?',
   $j${"niveaux": ["Charnière thoraco-lombaire", "Nerfs clunéaux", "Méralgie paresthésique", "Ischio-jambiers"], "items": [
     {"label": "Point exquis sur la crête iliaque, à sept centimètres de la ligne médiane : le patient sursaute, c’est sa douleur, irradiation comprise.", "niveau": "Nerfs clunéaux",
      "feedback": "La précision du point, et la douleur habituelle reproduite : la névralgie clunéale."},
     {"label": "Brûlure de la face antéro-latérale de cuisse, réflexe rotulien normal, quadriceps fort, aucune douleur lombaire.", "niveau": "Méralgie paresthésique",
      "feedback": "Territoire purement latéral, sans déficit ni douleur lombaire : la méralgie, pas une cruralgie L3."},
     {"label": "Douleur de l’ischion sur une chaise dure et en course, Slump négatif.", "niveau": "Ischio-jambiers",
      "feedback": "Une douleur d’ischion réveillée par l’appui assis, tests neurodynamiques négatifs : le tendon proximal des ischio-jambiers."},
     {"label": "Douleur de crête iliaque résistant au traitement de L4-L5, pression T12-L1 douloureuse, palper-rouler positif du même côté.", "niveau": "Charnière thoraco-lombaire",
      "feedback": "Le tableau décrit par Maigne : une hypothèse à tester par un traitement d’épreuve, pas un diagnostic."},
     {"label": "Ouvrier qui porte une ceinture à outils, picotements et engourdissement sur le côté de la cuisse.", "niveau": "Méralgie paresthésique",
      "feedback": "Une ceinture serrée est un facteur favorisant classique : on supprime d’abord la compression."},
     {"label": "Coureuse, douleur profonde de fesse basse aux foulées longues, reproduite par le test de Puranen-Orava.", "niveau": "Ischio-jambiers",
      "feedback": "Foulées longues et test en étirement positif : un traitement de tendon, par la charge progressive."}
   ]}$j$::jsonb,
   'Un voisin se reconnaît à un point, un territoire ou un geste précis. Ce que le rachis ne reproduit pas, on va le chercher à côté.',
   2, 3),

  (v_ch, 'que_dire', 'Mon psoas',
   'Mme Martin, lombalgie commune depuis six semaines. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "martin", "expression": "inquiet",
     "question": "On m’a dit que mon psoas était raccourci, et que c’est lui qui tire sur mon dos. Il faut l’étirer tous les jours ?",
     "options": [
       {"label": "Oui, le psoas tire sur les lombaires : il faut le relâcher et l’étirer.", "correct": false, "expression": "reflechit",
        "reaction": "Tous les jours, pendant combien de temps ?",
        "feedback": "Aucune étude n’établit de lien entre l’extensibilité des fléchisseurs de hanche et la lombalgie commune, et aucun test ne désigne le psoas comme source d’une douleur lombaire."},
       {"label": "On ne peut pas savoir si votre psoas est en cause, aucun examen ne le permet. Si un geste de hanche vous gêne, on le travaillera. Mais votre dos, on va le traiter à partir de ce qui le soulage et de ce qui l’aggrave.", "correct": true, "expression": "soulage",
        "reaction": "Donc ce n’est pas ce muscle qui me démolit le dos. Tant mieux.",
        "feedback": "Vous gardez ce qui est utile (l’extensibilité de hanche si elle gêne un geste) sans faire d’un muscle la cause de la lombalgie."},
       {"label": "Le psoas, c’est profond : seul un massage interne peut le libérer.", "correct": false, "expression": "inquiet",
        "reaction": "Un massage interne ? Ça a l’air douloureux…",
        "feedback": "Un traitement construit sur une explication invérifiable, plus invasif encore : c’est exactement ce que le chapitre écarte."}
     ]}$j$::jsonb,
   NULL, 3, 5);

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'Le syndrome repose sur des descriptions cliniques et n’a pas été validé contre un critère de référence.', '<mark>Le syndrome repose sur des descriptions cliniques et n’a pas été validé contre un critère de référence.</mark>'), 'Une hypothèse à tester, pas un diagnostic à annoncer.', '<mark>Une hypothèse à tester, pas un diagnostic à annoncer.</mark>'), 'S’il ne change pas en deux ou trois séances, l’hypothèse est abandonnée.', '<mark>S’il ne change pas en deux ou trois séances, l’hypothèse est abandonnée.</mark>')
   WHERE chapter_id = v_ch AND title = 'Le syndrome de la charnière thoraco-lombaire' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'à environ 7 cm de la ligne médiane', 'à environ <span class="chiffre">7 cm</span> de la ligne médiane'), 'le patient sursaute, et la douleur reproduite est sa douleur, pas une simple sensibilité locale', '<mark>le patient sursaute, et la douleur reproduite est sa douleur, pas une simple sensibilité locale</mark>')
   WHERE chapter_id = v_ch AND title = 'La névralgie des nerfs clunéaux' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'sans aucun déficit moteur et sans douleur lombaire', '<mark>sans aucun déficit moteur et sans douleur lombaire</mark>')
   WHERE chapter_id = v_ch AND title = 'La méralgie paresthésique' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'la douleur se montre du doigt sur l’ischion', '<mark>la douleur se montre du doigt sur l’ischion</mark>'), 'les tests neurodynamiques restent négatifs', '<mark>les tests neurodynamiques restent négatifs</mark>')
   WHERE chapter_id = v_ch AND title = 'La tendinopathie proximale des ischio-jambiers' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'si une faiblesse apparaît (ce n’est alors plus une méralgie)', '<span class="alerte">si une faiblesse apparaît (ce n’est alors plus une méralgie)</span>'), 'C’est un traitement de tendon, pas de nerf ni de rachis.', '<mark>C’est un traitement de tendon, pas de nerf ni de rachis.</mark>'), 'Les étirements des ischio-jambiers, souvent prescrits, aggravent en général la douleur', '<mark>Les étirements des ischio-jambiers, souvent prescrits, aggravent en général la douleur</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qu’on fait pour ces trois tableaux' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'aucun test clinique ne permet de désigner le psoas comme la source d’une douleur lombaire', '<mark>aucun test clinique ne permet de désigner le psoas comme la source d’une douleur lombaire</mark>'), 'doit faire penser à un abcès du psoas ou à une pathologie rétropéritonéale', '<span class="alerte">doit faire penser à un abcès du psoas ou à une pathologie rétropéritonéale</span>')
   WHERE chapter_id = v_ch AND title = 'Le psoas : ce qui est établi, et ce qui ne l’est pas' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'Le plus souvent asymptomatique', '<mark>Le plus souvent asymptomatique</mark>'), 'des traitements portés au mauvais niveau', '<mark>des traitements portés au mauvais niveau</mark>')
   WHERE chapter_id = v_ch AND title = 'L’anomalie de transition lombo-sacrée' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

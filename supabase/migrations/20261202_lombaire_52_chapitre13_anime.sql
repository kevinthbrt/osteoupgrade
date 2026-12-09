-- Treizième chapitre mis en scène : « Quel profil de réponse au traitement ? »
-- (slug profil-reponse), partie « Classer pour décider ».
-- Voir docs/PARCOURS_ANIMES.md.
--
-- Un personnage par section ; ouverture « Six semaines » (Mme Martin passe
-- par les trois approches : c'est le traitement qui change, pas le
-- diagnostic) ; un QCM « Avant le profil » avec Thomas (le premier niveau de
-- tri passe avant tout profil) ; un vrai-faux « Changer de cap » ; une
-- histoire à choix « On arrête ? » avec M. Dupont (l'optimisation
-- fonctionnelle escamotée) ; un « Que dites-vous ? » « Mais j'ai quoi,
-- alors ? » avec Mme Lefèvre ; le tri existant passe en clôture.
--
-- Corrections : la révision de 2016 place le patient sur la douleur,
-- l'incapacité et l'irritabilité, pas sur l'ancienneté de l'épisode (une
-- poussée de lombalgie chronique peut relever de la modulation) : section
-- « Modulation des symptômes » et point clé corrigés. Mise en évidence du
-- texte, avec vérification que le texte lu ne change pas.
-- L'ouverture passera sur le plan ch13-ouverture quand il sera livré.
-- Rejouable.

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
   WHERE m.slug = 'lombaire' AND c.slug = 'profil-reponse';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre profil-reponse absent';
  END IF;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html,
       'Un épisode récent, nouveau ou récidivant, avec des symptômes marqués.',
       'Un épisode aigu, ou la poussée d’une lombalgie récidivante ou chronique, avec des symptômes marqués : douleur et incapacité élevées, symptômes irritables.')
   WHERE chapter_id = v_ch AND title = 'Modulation des symptômes';

  UPDATE public.region_chapters
     SET anime = true,
         key_points = to_jsonb(ARRAY[
           'Trois approches : modulation des symptômes, contrôle du mouvement, optimisation fonctionnelle.',
           'Le placement se fait sur le niveau de douleur et d’incapacité et sur l’irritabilité des symptômes, pas sur l’ancienneté de l’épisode ni sur une hypothèse tissulaire.',
           'Un patient change d’approche au cours de sa prise en charge : c’est prévu, et c’est le critère de progression.',
           'Le modèle organise la décision. Il n’a pas la validation d’un test diagnostique, et il ne le prétend pas.'
         ])
   WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Le renversement', 'osteo', 'attention',
       'On ne range plus les patients selon ce qu’ils ont, mais selon ce qu’on va leur proposer.'),
      ('Deux niveaux de tri avant le profil', 'thomas', 'inquiet',
       'Je me réveille toutes les nuits vers quatre heures, raide comme un piquet.'),
      ('Modulation des symptômes', 'martin', 'douleur',
       'Je ne peux même pas me pencher pour mettre mes chaussures.'),
      ('Contrôle du mouvement', 'martin', 'reflechit',
       'Je n’ai presque plus mal, mais je me sens raide, pas sûre de moi.'),
      ('Optimisation fonctionnelle', 'dupont', 'raconte',
       'Plus mal du tout ! Mais porter mon petit-fils, je n’ose pas encore.'),
      ('Les limites, dites franchement', 'scientifique', 'presente',
       'Ce modèle organise la décision. Il ne prétend pas être un test diagnostique.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 6 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 6', v_n;
  END IF;

  -- Le tri existant passe en clôture.
  UPDATE public.region_chapter_activities
     SET order_index = 5, after_section = NULL
   WHERE chapter_id = v_ch AND title = 'Dans quelle approche placez-vous ce patient ?';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Tri des approches : % trouvé(s) sur 1', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Six semaines', 'Avant le profil', 'Changer de cap', 'On arrête ?', 'Mais j’ai quoi, alors ?');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Six semaines', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "martin", "expression": "douleur", "texte": "Semaine 1. Je ne peux même pas me pencher pour mettre mes chaussures."},
     {"personnage": "osteo", "expression": "attention", "texte": "Alors on commence par calmer : les mouvements qui vous soulagent, un peu de travail manuel, des positions adaptées."},
     {"personnage": "martin", "expression": "reflechit", "texte": "Semaine 3. Je n’ai presque plus mal, mais je me sens raide, pas sûre de moi."},
     {"personnage": "osteo", "expression": "debout", "texte": "La douleur ne vous bloque plus. On passe à la qualité du mouvement."},
     {"personnage": "martin", "expression": "raconte", "texte": "Semaine 6. Je voudrais reprendre la randonnée, avec mon sac sur le dos."},
     {"personnage": "osteo", "expression": "sourire", "texte": "Alors on prépare la randonnée. Même patiente, trois approches : c’est le traitement qui change, pas le diagnostic."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'qcm', 'Avant le profil',
   'Thomas, 29 ans : douleur lombaire depuis cinq mois, réveils vers quatre heures du matin, raideur matinale d’une heure, mieux en bougeant. Dans quelle approche le placez-vous ?',
   $j${"options": [
     {"label": "Modulation des symptômes : il a mal la nuit, il faut d’abord calmer.", "correct": false,
      "feedback": "C’est sauter le premier niveau de tri. Une douleur nocturne de seconde partie de nuit, une raideur matinale prolongée et une amélioration à l’activité chez un adulte jeune évoquent une lombalgie inflammatoire."},
     {"label": "Aucune pour l’instant : le premier niveau de tri l’oriente vers un avis médical, pour une lombalgie inflammatoire possible.", "correct": true,
      "feedback": "On ne place personne dans un profil de traitement avant d’avoir écarté ce qui ne relève pas de nous. Le mouvement reste utile, mais le diagnostic et le traitement de fond passent par le médecin."},
     {"label": "Contrôle du mouvement : la raideur traduit un défaut de qualité du mouvement.", "correct": false,
      "feedback": "La raideur matinale d’une heure n’est pas un défaut de contrôle moteur. Elle fait partie d’un tableau à orienter avant tout profil."}
   ], "multiple": false}$j$::jsonb,
   'L’ordre compte : premier niveau (relève-t-il de nous ?), puis second niveau (quelle approche aujourd’hui ?).',
   1, 1),

  (v_ch, 'vrai_faux', 'Changer de cap',
   'Vrai ou faux ? Placer un patient, et le faire changer d’approche.',
   $j${"statements": [
     {"label": "Un patient placé en modulation des symptômes y reste jusqu’à la fin de sa prise en charge.", "correct": false,
      "feedback": "Faux : chaque approche a son critère de sortie. Passer à la suivante est le signe que la prise en charge progresse."},
     {"label": "Une lombalgie chronique relève d’emblée de l’optimisation fonctionnelle.", "correct": false,
      "feedback": "Faux : le placement dépend de la douleur, de l’incapacité et de l’irritabilité, pas de l’ancienneté. Une poussée douloureuse sur une lombalgie chronique peut relever de la modulation."},
     {"label": "On quitte la modulation des symptômes quand la douleur n’est plus le principal obstacle au mouvement.", "correct": true,
      "feedback": "Vrai : c’est le critère de sortie de la modulation, et le signal pour travailler la qualité du mouvement."},
     {"label": "On peut arrêter la prise en charge dès que la douleur a cédé.", "correct": false,
      "feedback": "Faux : c’est le moment où commence l’optimisation fonctionnelle, le travail qui réduit les récidives. Le critère de sortie, c’est une capacité qui dépasse la demande, avec une marge."}
   ]}$j$::jsonb,
   NULL, 2, 4),

  (v_ch, 'scene', 'On arrête ?',
   'Quatrième séance. M. Dupont n’a presque plus mal.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "dupont", "expression": "soulage", "texte": "Plus mal du tout, ou presque ! On peut s’arrêter là, non ?"},
         {"personnage": "osteo", "expression": "attention", "texte": "Bonne nouvelle. Et qu’est-ce que vous ne faites pas encore, que vous aimeriez refaire ?"},
         {"personnage": "dupont", "expression": "reflechit", "texte": "Porter mon petit-fils. Et mes sacs de terreau, au jardin. Je n’ose pas encore."}
       ],
       "choix": [
         {"label": "Vous n’avez plus mal : on s’arrête là, et vous revenez si ça recommence.", "vers": "arreter"},
         {"label": "On garde une séance par mois pour entretenir le dos.", "vers": "entretien"},
         {"label": "On prépare ces deux gestes : un programme de charge progressive, jusqu’à porter un peu plus lourd que votre petit-fils.", "vers": "preparer"}
       ]
     },
     "arreter": {
       "repliques": [
         {"personnage": "osteo", "expression": "sourire", "texte": "Parfait, alors on s’arrête là. Revenez si besoin."},
         {"personnage": "dupont", "expression": "inquiet", "texte": "Et le jour où je soulève mon petit-fils, je fais comment ?"}
       ],
       "fin": {"ton": "mal", "titre": "Arrêté au mauvais moment",
               "texte": "La douleur a cédé, mais la capacité n’a pas rejoint la demande. Arrêter maintenant, c’est escamoter l’optimisation fonctionnelle, précisément le travail qui réduit les récidives."}
     },
     "entretien": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "On se revoit tous les mois, pour garder le dos en forme."},
         {"personnage": "dupont", "expression": "reflechit", "texte": "Donc mon dos a besoin de vous pour tenir ?"}
       ],
       "fin": {"ton": "moyen", "titre": "Du soin, pas de la capacité",
               "texte": "Des séances passives d’entretien installent l’idée d’un dos qui ne tient pas seul, sans combler l’écart entre ce qu’il tolère et ce que sa vie exige. Le travail utile, c’est une charge qui progresse, faite par lui."}
     },
     "preparer": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "On commence avec un sac de cinq kilos, on monte chaque semaine. Le jour où vous portez quinze kilos sans y penser, votre petit-fils sera facile."},
         {"personnage": "dupont", "expression": "soulage", "texte": "Quinze kilos ! Ma femme ne va pas me croire."}
       ],
       "fin": {"ton": "bien", "titre": "La capacité au-dessus de la demande",
               "texte": "La demande est identifiée (porter, jardiner), la charge progresse de façon planifiée, et le critère de sortie est explicite : une capacité qui dépasse la demande, avec une marge."}
     }
   }}$j$::jsonb,
   NULL, 3, 4),

  (v_ch, 'que_dire', 'Mais j’ai quoi, alors ?',
   'Vous venez d’expliquer à Mme Lefèvre par où vous commencez. Elle vous arrête. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "lefevre", "expression": "reflechit",
     "question": "Vous me dites ce qu’on va faire, mais pas ce que j’ai. Vous ne savez pas ce que j’ai ?",
     "options": [
       {"label": "C’est votre disque L4-L5 qui est usé, c’est lui qu’on va soulager.", "correct": false, "expression": "inquiet",
        "reaction": "Usé ? Alors ça ne va faire que s’aggraver…",
        "feedback": "Vous affirmez ce que l’examen ne permet pas de dire, et le mot « usé » inquiète. C’est exactement l’affirmation tissulaire dont le modèle permet de se passer."},
       {"label": "Je sais l’essentiel : rien de grave, et une douleur qui réagit au mouvement. Quel tissu exactement, personne ne peut le dire de façon fiable. Ce que je peux vous dire, c’est par où on commence, et à quoi on verra qu’on avance.", "correct": true, "expression": "soulage",
        "reaction": "Rien de grave, et on saura quand ça avance… Ça me va.",
        "feedback": "Vous dites ce que vous savez vraiment, vous reconnaissez la limite sans inquiéter, et vous rendez la prise en charge lisible : un point de départ, un critère de progression."},
       {"label": "Ce n’est pas important de savoir ce que vous avez. Faites-moi confiance.", "correct": false, "expression": "douleur",
        "reaction": "Pas important ? C’est mon dos, quand même…",
        "feedback": "La patiente a besoin de comprendre. Refuser d’expliquer abîme la confiance et la laisse seule avec ses hypothèses, souvent plus inquiétantes que la réalité."}
     ]}$j$::jsonb,
   NULL, 4, 5);

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'il ne fait dépendre la décision d’aucune affirmation que l’examen ne permet pas', '<mark>il ne fait dépendre la décision d’aucune affirmation que l’examen ne permet pas</mark>'), 'publié en 1995', 'publié en <span class="chiffre">1995</span>'), 'révisé en 2016', 'révisé en <span class="chiffre">2016</span>')
   WHERE chapter_id = v_ch AND title = 'Le renversement' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'on ne place personne dans un profil de traitement avant d’avoir écarté ce qui ne relève pas de nous', '<mark>on ne place personne dans un profil de traitement avant d’avoir écarté ce qui ne relève pas de nous</mark>')
   WHERE chapter_id = v_ch AND title = 'Deux niveaux de tri avant le profil' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'C’est la phase où la thérapie manuelle a le plus sa place', '<mark>C’est la phase où la thérapie manuelle a le plus sa place</mark>'), 'La douleur n’est plus le principal obstacle au mouvement.', '<mark>La douleur n’est plus le principal obstacle au mouvement.</mark>')
   WHERE chapter_id = v_ch AND title = 'Modulation des symptômes' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'Ce qui gêne n’est plus tant la douleur que la qualité du mouvement', '<mark>Ce qui gêne n’est plus tant la douleur que la qualité du mouvement</mark>'), 'la limite devient l’endurance', '<mark>la limite devient l’endurance</mark>')
   WHERE chapter_id = v_ch AND title = 'Contrôle du mouvement' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'La capacité dépasse la demande, avec une marge.', '<mark>La capacité dépasse la demande, avec une marge.</mark>'), 'C’est l’étape la plus souvent escamotée', '<span class="alerte">C’est l’étape la plus souvent escamotée</span>')
   WHERE chapter_id = v_ch AND title = 'Optimisation fonctionnelle' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'Ce modèle organise la décision, il ne la valide pas.', '<mark>Ce modèle organise la décision, il ne la valide pas.</mark>'), 'le point de départ et le critère de progression', '<mark>le point de départ et le critère de progression</mark>')
   WHERE chapter_id = v_ch AND title = 'Les limites, dites franchement' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

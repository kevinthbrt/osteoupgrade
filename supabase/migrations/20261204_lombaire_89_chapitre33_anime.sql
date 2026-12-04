-- « Le sportif : reprendre et prévenir » passe en mode animé (lot 4).
--
-- Léa, gymnaste, et Thomas, coureur : ouverture « Combien de semaines ? »,
-- QCM « Le lendemain », tri « Qu’est-ce qu’on cherche ? », vrai-faux
-- « Prévenir », « Que dites-vous ? » « Le gainage à part ». Visuels : les
-- critères de reprise à cocher, les étapes en frise, les deux tableaux
-- d’alerte et la prévention en cartes.
--
-- Vérifié à la source : la méta-analyse de Steffens (JAMA Intern Med 2016)
-- trouve un effet de l’exercice, surtout associé à l’éducation, et aucun
-- effet de l’éducation seule, des ceintures ni des semelles ; l’effet de
-- l’exercice seul n’est plus significatif au-delà d’un an. Rejouable.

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
   WHERE m.slug = 'lombaire' AND c.slug = 'sportif';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre sportif absent';
  END IF;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Reprendre : des critères plutôt qu’un délai', 'lea', 'raconte',
       'Dans combien de temps je peux refaire des compétitions ?'),
      ('Ce qui doit alerter chez le sportif', 'osteo', 'attention',
       'Une gymnaste qui a mal en se cambrant depuis trois semaines : on cherche une spondylolyse.'),
      ('Prévenir les récidives', 'thomas', 'reflechit',
       'Le gainage à part, je ne tiens jamais plus d’un mois.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 3 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 3', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Combien de semaines ?', 'Le lendemain', 'Qu’est-ce qu’on cherche ?', 'Prévenir', 'Le gainage à part');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Combien de semaines ?', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "lea", "expression": "raconte", "texte": "La compétition régionale, c’est dans six semaines. Je serai prête ?"},
     {"personnage": "osteo", "expression": "attention", "texte": "Je ne peux pas te promettre un nombre de semaines. Je peux te donner des étapes, et on valide chacune ensemble."},
     {"personnage": "lea", "expression": "reflechit", "texte": "Et comment on sait qu’on peut passer à la suivante ?"},
     {"personnage": "osteo", "expression": "sourire", "texte": "Pas de douleur, ou une douleur stable, pendant et dans les vingt-quatre heures. Un bon contrôle, assez de force. Et tes éléments réintroduits petit à petit."},
     {"personnage": "lea", "expression": "inquiet", "texte": "Et si ça refait mal ?"},
     {"personnage": "osteo", "expression": "debout", "texte": "Alors on revient d’un cran. Ce n’est pas un échec : c’est ce qui nous dit comment doser la suite."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'qcm', 'Le lendemain',
   'Léa a repris l’entraînement adapté. Le lendemain de la deuxième séance, sa douleur a augmenté et dure toute la journée. Que faites-vous ?',
   $j${"multiple": false, "options": [
     {"label": "Elle passe à l’entraînement complet : la séance elle-même s’est bien passée.", "correct": false,
      "feedback": "Non : le critère porte aussi sur les vingt-quatre heures qui suivent."},
     {"label": "On reste à cette étape, voire on revient d’un cran, et on dose la suite.", "correct": true,
      "feedback": "Oui : un retour en arrière n’est pas un échec, c’est l’information qui permet de doser l’étape suivante."},
     {"label": "Elle arrête tout jusqu’à ne plus rien sentir.", "correct": false,
      "feedback": "Non : la reprise est une progression validée étape par étape, on ajuste la dose sans repartir de zéro."}
   ]}$j$::jsonb,
   NULL, 1, 0),

  (v_ch, 'tri_drapeaux', 'Qu’est-ce qu’on cherche ?',
   'Cinq sportifs, une douleur du bas du dos. Qu’est-ce qu’on cherche ?',
   $j${"niveaux": ["Une spondylolyse", "Une fracture de fatigue du sacrum", "Une lombalgie commune"], "items": [
     {"label": "Gymnaste de 15 ans, douleur en extension d’un seul côté, depuis un mois.", "niveau": "Une spondylolyse",
      "feedback": "Sport en extension, lombalgie d’extension qui dure plus de deux à trois semaines : spondylolyse jusqu’à preuve du contraire."},
     {"label": "Danseuse de 14 ans, douleur en se cambrant depuis trois semaines, test d’hyperextension unipodale négatif.", "niveau": "Une spondylolyse",
      "feedback": "Le test d’hyperextension unipodale ne suffit pas à l’écarter."},
     {"label": "Coureuse de marathon, douleur fessière apparue progressivement, aggravée par l’appui, qui a maigri et dont les cycles sont irréguliers.", "niveau": "Une fracture de fatigue du sacrum",
      "feedback": "Douleur d’appui progressive, déficit énergétique, troubles du cycle : on y pense."},
     {"label": "Coureuse de trail, douleur sacrée progressive, aggravée en courant, en pleine préparation avec un régime très strict.", "niveau": "Une fracture de fatigue du sacrum",
      "feedback": "Le déficit énergétique rend la fracture de fatigue plus probable."},
     {"label": "Rugbyman de 25 ans, lombalgie après une séance de musculation bien plus chargée que d’habitude, aucun autre signe.", "niveau": "Une lombalgie commune",
      "feedback": "Les épisodes surviennent volontiers après une augmentation brutale du volume ou de l’intensité."}
   ]}$j$::jsonb,
   'Et les drapeaux rouges habituels, que l’âge jeune et la bonne forme apparente font trop souvent oublier.',
   2, 1),

  (v_ch, 'vrai_faux', 'Prévenir',
   'Vrai ou faux ? Prévenir les récidives.',
   $j${"statements": [
     {"label": "L’exercice, surtout associé à l’éducation, réduit le risque d’un nouvel épisode.", "correct": true,
      "feedback": "Vrai : c’est le résultat de la méta-analyse de Steffens."},
     {"label": "L’éducation seule suffit à prévenir les récidives.", "correct": false,
      "feedback": "Faux : seule, elle n’a pas d’effet."},
     {"label": "Une ceinture ou des semelles préviennent les récidives.", "correct": false,
      "feedback": "Faux : pas d’effet."},
     {"label": "Une fois le programme fait, l’effet préventif dure des années.", "correct": false,
      "feedback": "Faux : l’effet s’atténue au-delà d’un an. La prévention qui marche est celle qu’on continue."}
   ]}$j$::jsonb,
   NULL, 3, 2),

  (v_ch, 'que_dire', 'Le gainage à part',
   'Thomas court trois fois par semaine. Que lui proposez-vous ?',
   $j${"decor": "cabinet", "personnage": "thomas", "expression": "reflechit",
     "question": "Pour éviter que ça revienne, il faut que je fasse du gainage ? Les programmes à part, je ne tiens jamais plus d’un mois.",
     "options": [
       {"label": "Oui, un programme de gainage à part, trois fois par semaine, en plus de la course.", "correct": false, "expression": "inquiet",
        "reaction": "Trois séances de plus… Je sais déjà que j’arrêterai.",
        "feedback": "Un programme à part est celui qu’on abandonne. Or l’effet s’atténue quand on arrête."},
       {"label": "On intègre quelques exercices de tronc et de hanches à vos séances de course, avant ou après. Et on fait monter le volume progressivement.", "correct": true, "expression": "soulage",
        "reaction": "Dans mes séances, ça, je peux le tenir.",
        "feedback": "Intégrer le renforcement à l’entraînement habituel, et progresser régulièrement en charge : les deux mesures de prévention du chapitre."},
       {"label": "Pas besoin : la course suffit.", "correct": false, "expression": "reflechit",
        "reaction": "Même si je double mes kilomètres le mois prochain ?",
        "feedback": "Le renforcement du tronc et des hanches s’intègre à l’entraînement, et une augmentation brutale de la charge expose à un nouvel épisode."}
     ]}$j$::jsonb,
   NULL, 4, 2);

  -- Visuels interactifs.
  UPDATE public.region_chapter_sections
     SET visuels = $j$[
       {"type":"compteur","paragraphe":1,"remplace":true,"titre":"Les critères pour passer à l’étape suivante",
        "intro":"Cochez ce qui est acquis.",
        "items":[
          {"label":"Une douleur absente ou stable pendant l’activité et dans les vingt-quatre heures qui suivent"},
          {"label":"Des amplitudes et un contrôle du mouvement suffisants pour le geste du sport"},
          {"label":"Une force et une endurance du tronc et des hanches proches de l’objectif"},
          {"label":"La tolérance au geste lui-même, introduit progressivement : le volume, puis l’intensité, puis la vitesse et l’imprévu"}
        ],
        "paliers":[
          {"min":0,"ton":"attention","texte":"Pas encore : on reste à cette étape, et on dose."},
          {"min":4,"ton":"calme","texte":"Les critères sont réunis : l’étape suivante peut commencer."}
        ]},
       {"type":"frise","paragraphe":2,"remplace":true,"titre":"Les étapes, chacune validée sur les critères","etapes":[
         {"titre":"Entraînement adapté"},
         {"titre":"Entraînement complet"},
         {"titre":"Compétition","accent":true}
       ]}
     ]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Reprendre : des critères plutôt qu’un délai';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Reprendre » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"jusqua":1,"remplace":true,"titre":"Deux tableaux à ne pas manquer",
       "cartes":[
         {"emoji":"🤸","titre":"L’adolescent en extension","texte":"Gymnastique, danse, lancers, tennis : une lombalgie d’extension qui dure plus de deux à trois semaines est une spondylolyse jusqu’à preuve du contraire. Le test d’hyperextension unipodale ne suffit pas à l’écarter."},
         {"emoji":"🏃‍♀️","titre":"La coureuse d’endurance","texte":"Une douleur sacrée ou fessière d’apparition progressive, aggravée par l’appui : penser à une fracture de fatigue du sacrum, d’autant plus en cas de déficit énergétique, d’amaigrissement ou de troubles du cycle."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Ce qui doit alerter chez le sportif';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Alerte » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"remplace":true,"titre":"Ce qui prévient, ce qui ne prévient pas",
       "cartes":[
         {"emoji":"✅","titre":"L’exercice","texte":"Il réduit le risque d’un nouvel épisode, surtout associé à l’éducation."},
         {"emoji":"❌","titre":"L’éducation seule, les ceintures, les semelles","texte":"Pas d’effet."},
         {"emoji":"⏳","titre":"Au-delà d’un an","texte":"L’effet s’atténue : la prévention qui marche est celle qu’on continue."},
         {"emoji":"🏋️","titre":"Pour le sportif","texte":"Intégrer le renforcement du tronc et des hanches à l’entraînement habituel, plutôt qu’un programme à part qu’il abandonnera."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Prévenir les récidives';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Prévenir » : % section(s)', v_n; END IF;

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'La réponse honnête n’est pas un nombre de semaines, c’est une progression', '<mark>La réponse honnête n’est pas un nombre de semaines, c’est une progression</mark>'), 'dans les vingt-quatre heures qui suivent', 'dans les <span class="chiffre">vingt-quatre heures</span> qui suivent'), 'un retour en arrière n’est pas un échec', '<mark>un retour en arrière n’est pas un échec</mark>')
   WHERE chapter_id = v_ch AND title = 'Reprendre : des critères plutôt qu’un délai' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'plus de deux à trois semaines', 'plus de <span class="chiffre">deux à trois semaines</span>'), 'spondylolyse jusqu’à preuve du contraire', '<span class="alerte">spondylolyse jusqu’à preuve du contraire</span>'), 'une fracture de fatigue du sacrum', '<span class="alerte">une fracture de fatigue du sacrum</span>')
   WHERE chapter_id = v_ch AND title = 'Ce qui doit alerter chez le sportif' AND body_html NOT LIKE '%class="alerte"%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'la prévention qui marche est celle qu’on continue', '<mark>la prévention qui marche est celle qu’on continue</mark>'), 'Une progression régulière de l’entraînement est une mesure de prévention à part entière.', '<mark>Une progression régulière de l’entraînement est une mesure de prévention à part entière.</mark>')
   WHERE chapter_id = v_ch AND title = 'Prévenir les récidives' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

-- « Les tests qu’il faut cesser d’utiliser » passe en mode animé (lot 5).
--
-- Thomas et M. Dupont : ouverture « Le bassin de travers », le QCM existant
-- « Le test des pouces », vrai-faux « La même famille », tri « À garder, à
-- abandonner », « Que dites-vous ? » « Remis en place ». Visuels : les trois
-- obstacles, l’expérience de Tullberg en frise, les autres tests en cartes,
-- les deux gestes qu’on confond, ce qui remplace, ce que la boucle ne montre
-- pas.
--
-- Correction vérifiée à la source (Sturesson 1989, stéréophotogrammétrie) :
-- la rotation sacro-iliaque est en moyenne de 2,5 degrés, mais la translation
-- de 0,7 mm en moyenne (0,1 à 1,6 mm), et non d’un à deux millimètres. Le
-- texte et le premier point clé sont corrigés. Tullberg 1998 vérifié : les
-- tests de position redevenaient normaux, la position ne changeait pas.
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
   WHERE m.slug = 'lombaire' AND c.slug = 'tests-a-abandonner';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre tests-a-abandonner absent';
  END IF;

  -- Correction : la translation sacro-iliaque.
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'une translation d’un à deux millimètres', 'une translation de moins d’un millimètre en moyenne')
   WHERE chapter_id = v_ch AND title = 'Le test des pouces, en détail'
     AND body_html LIKE '%une translation d’un à deux millimètres%';
  IF NOT EXISTS (SELECT 1 FROM public.region_chapter_sections
                  WHERE chapter_id = v_ch AND title = 'Le test des pouces, en détail'
                    AND body_html LIKE '%une translation de moins d’un millimètre en moyenne%') THEN
    RAISE EXCEPTION 'Correction de la translation : texte introuvable';
  END IF;

  UPDATE public.region_chapters
     SET anime = true,
         key_points = jsonb_set(key_points, '{0}', to_jsonb('La mobilité réelle de la sacro-iliaque est d’environ deux degrés de rotation et de moins d’un millimètre de translation en moyenne : c’est sous le seuil de ce qu’une pulpe de pouce peut détecter à travers les tissus.'::text))
   WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Le test des pouces, en détail', 'osteo', 'attention',
       'Le pouce qui monte le premier ? Trois obstacles, et chacun suffirait.'),
      ('L’expérience qui tranche', 'scientifique', 'presente',
       'Après la manipulation, le sacrum n’avait pas bougé. Le patient, lui, allait mieux.'),
      ('Les autres tests de la même famille', 'osteo', 'debout',
       'Assis, sur un pied, à la palpation : les mêmes obstacles.'),
      ('Et la palpation du segment lombaire fautif', 'dupont', 'reflechit',
       'On m’a toujours dit que j’avais une vertèbre bloquée.'),
      ('Ce qui les remplace', 'osteo', 'sourire',
       'On n’examine pas moins. On examine avec des outils qui tiennent.'),
      ('Pourquoi ces tests survivent malgré tout', 'scientifique', 'presente',
       'La boucle se referme et se confirme, plusieurs fois par jour.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 6 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 6', v_n;
  END IF;

  -- Le QCM existant passe après la section sur le test des pouces.
  UPDATE public.region_chapter_activities
     SET order_index = 1, after_section = 0
   WHERE chapter_id = v_ch AND title = 'Le test des pouces';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'QCM existant : % trouvé(s) sur 1', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Le bassin de travers', 'La même famille', 'À garder, à abandonner', 'Remis en place');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Le bassin de travers', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "thomas", "expression": "inquiet", "texte": "On m’a dit que j’avais le bassin de travers. Le praticien le sentait sous ses pouces."},
     {"personnage": "osteo", "expression": "attention", "texte": "Des repères du bassin asymétriques, on en trouve chez beaucoup de gens qui n’ont aucune douleur. Le plus souvent, c’est simplement la forme de l’os."},
     {"personnage": "thomas", "expression": "reflechit", "texte": "Mais après sa manipulation, il m’a dit que c’était remis droit."},
     {"personnage": "osteo", "expression": "sourire", "texte": "Quand on l’a mesuré, une manipulation ne change pas la position du sacrum. Ce qui change, c’est la douleur."},
     {"personnage": "thomas", "expression": "soulage", "texte": "Alors mon bassin n’est pas tordu ?"},
     {"personnage": "osteo", "expression": "debout", "texte": "Non. On va plutôt chercher le mouvement qui reproduit votre douleur, et le refaire juste après la séance."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'vrai_faux', 'La même famille',
   'Vrai ou faux ? Les autres tests de position et de mobilité.',
   $j${"statements": [
     {"label": "Comparer le test de flexion assise au test debout affine la localisation du problème.", "correct": false,
      "feedback": "Faux : c’est ajouter une mesure peu fiable à une autre. La décision se dégrade au lieu de s’affiner."},
     {"label": "Au test de Gillet, le mouvement recherché est noyé dans le déplacement du bassin entier.", "correct": true,
      "feedback": "Vrai : la mise en appui sur un pied déplace tout le bassin."},
     {"label": "Une épine iliaque plus haute que l’autre signe une dysfonction.", "correct": false,
      "feedback": "Faux : cette asymétrie est fréquente chez des gens qui n’ont pas mal."},
     {"label": "Une différence de longueur des membres inférieurs de huit millimètres explique une lombalgie.", "correct": false,
      "feedback": "Faux : les inégalités inférieures à environ vingt millimètres ne sont pas associées à la lombalgie dans les études de population. Et l’évaluation manuelle surestime les différences réelles."}
   ]}$j$::jsonb,
   NULL, 2, 2),

  (v_ch, 'tri_drapeaux', 'À garder, à abandonner',
   'Sept gestes d’examen. Lesquels gardez-vous ?',
   $j${"niveaux": ["À garder", "À abandonner"], "items": [
     {"label": "Chercher le segment où la pression postéro-antérieure reproduit la douleur.", "niveau": "À garder",
      "feedback": "La douleur segmentaire provoquée est nettement plus reproductible que le jugement de mobilité."},
     {"label": "Déclarer L4 bloquée parce qu’elle paraît moins mobile sous les doigts.", "niveau": "À abandonner",
      "feedback": "L’accord entre examinateurs est faible, et l’hypomobilité perçue correspond mal à la mobilité mesurée."},
     {"label": "Noter le côté où le pouce monte le premier en flexion debout.", "niveau": "À abandonner",
      "feedback": "Amplitude sous le seuil de la main, fiabilité faible, asymétrie de départ chez tout le monde."},
     {"label": "Écarter une origine lombaire par les mouvements répétés, puis faire les tests de provocation sacro-iliaque.", "niveau": "À garder",
      "feedback": "La séquence de Laslett : le seul ensemble lombo-pelvien validé contre bloc anesthésique."},
     {"label": "Rechercher une préférence directionnelle.", "niveau": "À garder",
      "feedback": "Reproductible, avec une valeur pronostique établie. Elle donne le traitement du jour et l’auto-traitement du soir."},
     {"label": "Palper après la technique pour vérifier que la correction a pris.", "niveau": "À abandonner",
      "feedback": "La perception de l’après est faite par quelqu’un qui sait ce qu’il vient de faire."},
     {"label": "Remesurer juste après la technique le mouvement qui reproduisait la douleur.", "niveau": "À garder",
      "feedback": "Le signe comparable : une réponse immédiate, que le patient vérifie lui-même."}
   ]}$j$::jsonb,
   'Le but n’est pas d’examiner moins, c’est d’examiner avec des outils qui tiennent.',
   3, 4),

  (v_ch, 'que_dire', 'Remis en place',
   'M. Dupont se relève de la table après la séance. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "dupont", "expression": "soulage",
     "question": "Ça va mieux ! Alors, vous l’avez remis en place, mon bassin ?",
     "options": [
       {"label": "Oui, il est bien repositionné maintenant.", "correct": false, "expression": "reflechit",
        "reaction": "Il faudra revenir le faire remettre, alors, s’il ressort ?",
        "feedback": "Quand on l’a mesurée, la position du sacrum ne change pas après une manipulation. Cette explication fausse est transmise au patient, et il la garde."},
       {"label": "Votre bassin n’était pas déplacé. Ce qui compte, c’est que le mouvement qui vous faisait mal passe mieux : refaites-le, vous allez voir.", "correct": true, "expression": "soulage",
        "reaction": "C’est vrai, je me penche beaucoup mieux.",
        "feedback": "Le signe comparable : le patient constate lui-même le changement, sans explication fausse à emporter."},
       {"label": "On ne peut pas savoir tout de suite, il faudra revenir pour que je vérifie.", "correct": false, "expression": "inquiet",
        "reaction": "Ah… Je ne saurai pas avant la prochaine fois ?",
        "feedback": "Le signe comparable donne la réponse dans la minute, et c’est le patient qui la constate, pas la main du praticien."}
     ]}$j$::jsonb,
   NULL, 4, 5);

  -- Visuels interactifs.
  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":2,"jusqua":4,"remplace":true,"titre":"Trois obstacles qui se cumulent",
       "cartes":[
         {"emoji":"📏","titre":"Une amplitude hors de portée de la main","texte":"Mesurée par stéréophotogrammétrie, avec des billes de tantale implantées dans l’os : une rotation de l’ordre de deux degrés, une translation de moins d’un millimètre en moyenne. Le test demande d’en percevoir une fraction, entre deux côtés, à travers la peau, le tissu adipeux et l’aponévrose thoraco-lombaire, pendant que le patient bouge."},
         {"emoji":"👥","titre":"Une fiabilité faible","texte":"Deux praticiens qui examinent le même patient ne s’accordent pas beaucoup plus que ne le prédirait le hasard, même formés au même protocole et calibrés avant l’étude."},
         {"emoji":"🦴","titre":"Un départ asymétrique chez tout le monde","texte":"La position des épines iliaques postéro-supérieures varie d’un côté à l’autre chez une grande part des sujets sans douleur. Le test mesure de façon reproductible une forme d’os, pas une dysfonction."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Le test des pouces, en détail';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Test des pouces » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"frise","paragraphe":0,"jusqua":1,"remplace":true,"titre":"L’expérience de Tullberg, étape par étape","etapes":[
         {"titre":"Examen","texte":"Les praticiens identifient une dysfonction sacro-iliaque."},
         {"titre":"Manipulation"},
         {"titre":"Réexamen","texte":"Ils jugent la dysfonction corrigée."},
         {"titre":"Mesure par stéréophotogrammétrie","texte":"Aucune modification de la position du sacrum par rapport à l’iliaque. La correction perçue n’en était pas une.","accent":true,"ton":"alerte"}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'L’expérience qui tranche';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Tullberg » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"jusqua":3,"remplace":true,"titre":"Les autres tests de la même famille",
       "cartes":[
         {"emoji":"🪑","titre":"La flexion assise (Piedallu)","texte":"Elle neutralise les membres inférieurs, mais se heurte aux mêmes obstacles. La comparer au test debout, c’est ajouter une mesure peu fiable à une autre : la décision se dégrade au lieu de s’affiner."},
         {"emoji":"🦩","titre":"Le test de Gillet","texte":"Ou test de la cigogne : le mouvement recherché est noyé dans le déplacement du bassin entier que provoque l’appui sur un pied."},
         {"emoji":"👆","titre":"La palpation de position","texte":"Épines iliaques, crêtes, base sacrée : elle nomme une antériorisation, une postériorisation, une torsion. Elle décrit une asymétrie fréquente chez des gens qui n’ont pas mal."},
         {"emoji":"📐","titre":"La longueur des membres inférieurs","texte":"Évaluée à la main, elle est peu reproductible et surestime les différences réelles. Et les inégalités inférieures à environ vingt millimètres ne sont pas associées à la lombalgie dans les études de population."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Les autres tests de la même famille';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Autres tests » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"comparatif","paragraphe":1,"remplace":true,"titre":"Deux gestes qu’on confond",
       "colonnes":["La douleur segmentaire provoquée","Le jugement de mobilité"],
       "lignes":[
         {"critere":"Le geste","a":"Chercher où la pression postéro-antérieure fait mal","b":"Juger qu’un segment bouge moins"},
         {"critere":"La reproductibilité","a":"Nettement meilleure","b":"Accord faible, et correspondance médiocre avec la mobilité réellement mesurée"},
         {"critere":"Ce qu’on en fait","a":"Reste utile","b":"Affirmer qu’un segment est bloqué ne l’est pas"}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Et la palpation du segment lombaire fautif';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Palpation segmentaire » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"comparatif","paragraphe":1,"jusqua":3,"remplace":true,"titre":"Ce qu’on abandonne, ce qui le remplace",
       "colonnes":["On abandonne","On le remplace par"],
       "lignes":[
         {"critere":"Pour la sacro-iliaque","a":"Les tests de mobilité","b":"La séquence de Laslett : écarter une origine lombaire par les mouvements répétés, puis les tests de provocation, trois positifs sur cinq. Le seul ensemble lombo-pelvien validé contre bloc anesthésique."},
         {"critere":"Pour le segment lombaire","a":"La recherche du segment bloqué","b":"Les mouvements répétés et la préférence directionnelle : reproductibles, avec une valeur pronostique établie. Ils donnent le traitement du jour et l’auto-traitement du soir."},
         {"critere":"Après la technique","a":"La vérification par palpation","b":"Le signe comparable, choisi avant et remesuré juste après : une réponse immédiate, vérifiable par le patient, qui ne dépend d’aucune finesse de perception."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Ce qui les remplace';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Ce qui remplace » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[
       {"type":"frise","paragraphe":0,"titre":"La boucle qui se confirme","etapes":[
         {"titre":"On examine","texte":"On trouve une asymétrie."},
         {"titre":"On traite"},
         {"titre":"On réexamine","texte":"L’asymétrie a changé, le patient va mieux."},
         {"titre":"La boucle se referme","texte":"Plusieurs fois par jour, pendant des années.","accent":true,"ton":"attention"}
       ]},
       {"type":"cartes","paragraphe":1,"remplace":true,"titre":"Ce que la boucle ne montre pas",
        "cartes":[
          {"emoji":"🦴","titre":"L’asymétrie de départ","texte":"Elle existait déjà avant la douleur, et elle existe chez le voisin qui n’a pas mal."},
          {"emoji":"🧠","titre":"La perception de l’après","texte":"Elle est faite par quelqu’un qui sait ce qu’il vient de faire."},
          {"emoji":"📉","titre":"L’amélioration","texte":"Elle serait survenue, pour une bonne part, de toute façon. Le chapitre suivant détaille ces trois mécanismes."}
        ]}
     ]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Pourquoi ces tests survivent malgré tout';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Pourquoi ils survivent » : % section(s)', v_n; END IF;

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Trois obstacles se cumulent, et chacun suffirait.', '<mark>Trois obstacles se cumulent, et chacun suffirait.</mark>')
   WHERE chapter_id = v_ch AND title = 'Le test des pouces, en détail' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'l’explication que nous en donnions était fausse', '<mark>l’explication que nous en donnions était fausse</mark>')
   WHERE chapter_id = v_ch AND title = 'L’expérience qui tranche' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'non comme un constat autonome', '<mark>non comme un constat autonome</mark>')
   WHERE chapter_id = v_ch AND title = 'Et la palpation du segment lombaire fautif' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'c’est d’examiner avec des outils qui tiennent', '<mark>c’est d’examiner avec des outils qui tiennent</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qui les remplace' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Cela retire une explication fausse, ce qui est un gain', '<mark>Cela retire une explication fausse, ce qui est un gain</mark>')
   WHERE chapter_id = v_ch AND title = 'Pourquoi ces tests survivent malgré tout' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

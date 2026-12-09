-- Quatorzième chapitre mis en scène : « La grille de décision » (slug
-- croiser-les-axes), fin de la partie « Classer pour décider ».
-- Voir docs/PARCOURS_ANIMES.md.
--
-- Un personnage par section ; ouverture « Le verdict » (la guide donne à
-- M. Dupont sa conclusion en quatre lignes, sans jamais nommer de tissu) ;
-- un tri « Quel axe ? » (à quelle question de la grille répond chaque
-- élément) ; un QCM « La ligne qui manque » ; un vrai-faux « Comparer ce
-- qui se compare » sur l'EIFEL et l'Oswestry ; le cas pas à pas existant
-- passe en clôture. Correction : « ces chapitres-là ». Mise en évidence du
-- texte, avec vérification que le texte lu ne change pas.
-- L'ouverture passera sur le plan ch14-ouverture quand il sera livré.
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
   WHERE m.slug = 'lombaire' AND c.slug = 'croiser-les-axes';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre croiser-les-axes absent';
  END IF;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Ces chapitres là sont', 'Ces chapitres-là sont')
   WHERE chapter_id = v_ch AND title = 'Ce que devient le répertoire des tableaux cliniques';

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Les quatre questions, dans l’ordre', 'osteo', 'attention',
       'Quatre questions, toujours dans le même ordre. Si l’une saute, tout le reste vacille.'),
      ('La grille remplie, sur trois patients', 'osteo', 'debout',
       'Trois patients, la même grille, et trois plans de traitement différents.'),
      ('Ce que devient le répertoire des tableaux cliniques', 'scientifique', 'presente',
       'Discogénique, facettaire : des tableaux réels, une origine qu’on ne sait pas prouver.'),
      ('La conclusion de consultation en quatre lignes', 'lefevre', 'reflechit',
       'Et à la prochaine séance, vous saurez ce qui a changé ?'),
      ('Ce que la grille ne fait pas', 'martin', 'reflechit',
       'Donc votre grille ne promet pas que je guérisse ?'),
      ('Mesurer, pour pouvoir comparer', 'dupont', 'raconte',
       'Je coche les phrases qui décrivent ma journée : douze aujourd’hui, quinze la dernière fois.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 6 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 6', v_n;
  END IF;

  -- Le cas pas à pas existant passe en clôture.
  UPDATE public.region_chapter_activities
     SET order_index = 4, after_section = NULL
   WHERE chapter_id = v_ch AND title = 'Dérouler la grille sur un patient';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Cas « Dérouler la grille » : % trouvé(s) sur 1', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Le verdict', 'Quel axe ?', 'La ligne qui manque', 'Comparer ce qui se compare');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Le verdict', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "dupont", "expression": "inquiet", "texte": "Alors ? C’est quoi, le verdict ?"},
     {"personnage": "osteo", "expression": "debout", "texte": "Quatre lignes. Un : ça relève de moi, rien de grave à l’examen."},
     {"personnage": "osteo", "expression": "attention", "texte": "Deux : votre douleur vient surtout d’un nerf irrité, donc on dose prudemment. Trois : on commence par calmer."},
     {"personnage": "osteo", "expression": "debout", "texte": "Quatre : un risque moyen que ça traîne, alors on se suit de près, et on parle de ce qui vous inquiète."},
     {"personnage": "dupont", "expression": "reflechit", "texte": "Et mon disque, alors ? Vous n’en avez pas parlé."},
     {"personnage": "osteo", "expression": "sourire", "texte": "On n’en a pas eu besoin pour décider. C’est tout l’intérêt de la grille."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'tri_drapeaux', 'Quel axe ?',
   'Huit éléments relevés en consultation. À quelle question de la grille chacun répond-il ?',
   $j${"niveaux": ["Relève de moi ?", "Mécanisme", "Profil", "Risque"], "items": [
     {"label": "Perte de 6 kg en deux mois, sans régime.", "niveau": "Relève de moi ?",
      "feedback": "Un drapeau rouge : il se traite à la première question, et il peut rendre toutes les suivantes sans objet."},
     {"label": "Brûlure de la fesse jusqu’au pied, hypoesthésie du dos du pied.", "niveau": "Mécanisme",
      "feedback": "Topographie nerveuse plausible et signes sensitifs dans le territoire : c’est l’axe du mécanisme, qui commande le dosage."},
     {"label": "Douleur à 2 sur 10, mais n’ose pas reprendre le port de charges au travail.", "niveau": "Profil",
      "feedback": "Peu de douleur, une demande fonctionnelle non satisfaite : l’axe du profil, ici l’optimisation fonctionnelle."},
     {"label": "Score STarT Back élevé, convaincue que son dos est « usé ».", "niveau": "Risque",
      "feedback": "Stratification et croyances : l’axe du risque, qui commande l’intensité du suivi et le temps passé sur les obstacles."},
     {"label": "Allodynie à l’effleurement de la peau lombaire.", "niveau": "Mécanisme",
      "feedback": "L’hypersensibilité évoquée est le critère obligatoire de la douleur nociplastique : c’est l’axe du mécanisme."},
     {"label": "Homme de 29 ans, réveils vers quatre heures, raideur matinale d’une heure.", "niveau": "Relève de moi ?",
      "feedback": "Un rythme inflammatoire : la première question l’oriente vers un avis médical avant tout profil."},
     {"label": "Évite de se pencher, amplitudes actives limitées par la douleur.", "niveau": "Profil",
      "feedback": "Mouvement empêché d’abord par la douleur : l’axe du profil, ici la modulation des symptômes."},
     {"label": "Arrêt de travail depuis six semaines, peur de reprendre.", "niveau": "Risque",
      "feedback": "Un obstacle au retour à l’activité : l’axe du risque de chronicisation."}
   ]}$j$::jsonb,
   'Chaque élément de l’examen répond à une question précise. Savoir laquelle, c’est savoir ce qu’il doit changer dans la décision.',
   1, 0),

  (v_ch, 'qcm', 'La ligne qui manque',
   'Votre conclusion de consultation : « Relève de la thérapie manuelle, tri négatif. Profil modulation des symptômes. Risque faible au STarT Back. » Que lui manque-t-il ?',
   $j${"options": [
     {"label": "Le tissu en cause, par exemple « facette L4-L5 ».", "correct": false,
      "feedback": "Le tissu est le cinquième élément, facultatif : il affine, il ne décide pas. Et l’examen ne permet pas de l’affirmer de façon fiable."},
     {"label": "Le mécanisme de douleur dominant.", "correct": true,
      "feedback": "C’est la deuxième ligne, et elle commande le dosage, la prudence et le discours. Si elle est difficile à écrire, c’est qu’il faut revenir à l’examen avant de traiter."},
     {"label": "Rien : trois lignes suffisent quand le risque est faible.", "correct": false,
      "feedback": "Une ligne par axe, toujours. Une ligne absente signale une décision qui repose sur une intuition."}
   ], "multiple": false}$j$::jsonb,
   'Quatre lignes, une par axe. Celle qu’on n’arrive pas à écrire indique où retourner dans l’examen.',
   2, 3),

  (v_ch, 'vrai_faux', 'Comparer ce qui se compare',
   'Vrai ou faux ? Mesurer l’incapacité pour suivre un patient.',
   $j${"statements": [
     {"label": "On peut faire l’EIFEL à la première séance et l’Oswestry à la troisième, puis comparer.", "correct": false,
      "feedback": "Faux : un seul outil, et le même d’une fois sur l’autre. Changer d’outil, c’est perdre la comparaison."},
     {"label": "À l’Oswestry, une section qui ne concerne pas le patient compte pour zéro.", "correct": false,
      "feedback": "Faux : elle se laisse vide et sort du calcul. La compter pour zéro fausserait le pourcentage."},
     {"label": "À l’EIFEL, une variation de deux à trois points est considérée comme cliniquement significative.", "correct": true,
      "feedback": "Vrai : c’est le repère qui aide à décider de poursuivre ou de changer de direction."},
     {"label": "Un score EIFEL qui ne bouge pas prouve que la prise en charge n’a rien apporté.", "correct": false,
      "feedback": "Faux : le score mesure ce que le patient dit de sa vie quotidienne. S’il a repris son travail et son sport, c’est l’objectif fonctionnel écrit qui répond."}
   ]}$j$::jsonb,
   NULL, 3, 5);

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'Réponse possible : non, et alors tout le reste est sans objet.', '<span class="alerte">Réponse possible : non, et alors tout le reste est sans objet.</span>'), 'L’ordre n’est pas négociable', '<mark>L’ordre n’est pas négociable</mark>')
   WHERE chapter_id = v_ch AND title = 'Les quatre questions, dans l’ordre' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'consigne écrite de queue de cheval', '<span class="alerte">consigne écrite de queue de cheval</span>'), 'thérapie manuelle en appoint bref et non répété', '<mark>thérapie manuelle en appoint bref et non répété</mark>')
   WHERE chapter_id = v_ch AND title = 'La grille remplie, sur trois patients' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Cela vient après la décision, cela ne la remplace pas.', '<mark>Cela vient après la décision, cela ne la remplace pas.</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce que devient le répertoire des tableaux cliniques' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'c’est précisément là qu’il faut revenir à l’examen plutôt que de commencer à traiter', '<mark>c’est précisément là qu’il faut revenir à l’examen plutôt que de commencer à traiter</mark>'), 'à la séance suivante, on regarde laquelle a changé', '<mark>à la séance suivante, on regarde laquelle a changé</mark>')
   WHERE chapter_id = v_ch AND title = 'La conclusion de consultation en quatre lignes' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'elle empêche de fonder une prise en charge sur la seule question à laquelle l’examen ne sait pas répondre', '<mark>elle empêche de fonder une prise en charge sur la seule question à laquelle l’examen ne sait pas répondre</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce que la grille ne fait pas' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(replace(replace(body_html, 'deux minutes de travail', '<span class="chiffre">deux minutes</span> de travail'), 'vingt-quatre phrases', '<span class="chiffre">vingt-quatre phrases</span>'), 'deux à trois points', '<span class="chiffre">deux à trois points</span>'), 'elle ne compte pas pour zéro', '<mark>elle ne compte pas pour zéro</mark>'), 'Changer d’outil en cours de suivi, c’est perdre la comparaison', '<mark>Changer d’outil en cours de suivi, c’est perdre la comparaison</mark>')
   WHERE chapter_id = v_ch AND title = 'Mesurer, pour pouvoir comparer' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

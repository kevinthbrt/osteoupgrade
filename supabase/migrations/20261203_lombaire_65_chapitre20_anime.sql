-- Vingtième chapitre mis en scène : « Ceinture pelvienne et sacro-iliaque »
-- (slug ceinture-pelvienne), partie « Répertoire des tableaux cliniques ».
-- Voir docs/PARCOURS_ANIMES.md.
--
-- Un personnage par section ; ouverture « Juste là » avec Mme Martin (signe
-- de Fortin) ; QCM « Par où commencer ? » ; vrai-faux « Ce qui porte
-- l'information » ; calculateur existant replacé après la section sur la
-- grossesse ; « Que dites-vous ? » « Mon bassin est décalé » avec
-- Mme Martin ; histoire à choix « À bascule » avec Thomas (une sacro-iliite
-- aux tests positifs).
--
-- Correction : le cluster de Laslett retient deux positifs sur quatre
-- tests (distraction, thigh thrust, compression, sacral thrust), pas
-- « deux parmi distraction et thigh thrust ». Mise en évidence du texte,
-- avec vérification que le texte lu ne change pas. Rejouable.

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
   WHERE m.slug = 'lombaire' AND c.slug = 'ceinture-pelvienne';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre ceinture-pelvienne absent';
  END IF;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html,
       'Trois positifs sur cinq, ou deux positifs parmi distraction et thigh thrust qui sont les plus performants, rendent l’origine sacro-iliaque probable.',
       'Trois positifs sur cinq, ou deux positifs sur quatre (distraction, thigh thrust, compression, sacral thrust), rendent l’origine sacro-iliaque probable. On commence par la distraction et le thigh thrust, les plus performants.')
   WHERE chapter_id = v_ch AND title = 'La séquence de Laslett, dans l’ordre';
  IF NOT EXISTS (SELECT 1 FROM public.region_chapter_sections WHERE chapter_id = v_ch AND body_html LIKE '%deux positifs sur quatre%') THEN
    RAISE EXCEPTION 'Correction Laslett non appliquée';
  END IF;

  UPDATE public.region_chapters
     SET anime = true,
         key_points = to_jsonb(ARRAY[
           'Trois tests de provocation positifs sur cinq, ou deux sur quatre, après avoir écarté une centralisation : c’est la séquence validée contre bloc anesthésique.',
           'Les tests de palpation de position et de mobilité de la sacro-iliaque ont une fiabilité inter-examinateurs très faible : ils ne doivent pas servir à décider.',
           'Chez la femme enceinte ou en post-partum, l’ASLR est le test le plus utile et il oriente directement le traitement.',
           'Une sacro-iliite inflammatoire peut rendre les tests de provocation positifs : c’est le rythme qui tranche, pas le test.'
         ])
   WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Le tableau', 'martin', 'raconte',
       'J’ai glissé dans l’escalier, sur la fesse. Depuis, c’est là. Juste là.'),
      ('La séquence de Laslett, dans l’ordre', 'scientifique', 'presente',
       'Une des rares séquences validées contre bloc anesthésique. Encore faut-il la faire dans l’ordre.'),
      ('Ce qu’il faut cesser d’utiliser', 'osteo', 'attention',
       'Deux praticiens, deux bassins différents sur le même patient : ce n’est pas une base pour décider.'),
      ('La ceinture pelvienne de la grossesse et du post-partum', 'osteo', 'sourire',
       'Chez une jeune maman, c’est l’ASLR qui parle. Et il dit quoi faire.'),
      ('Hors grossesse : ce qu’on fait', 'martin', 'soulage',
       'Les escaliers, je les remonte. Une marche après l’autre.'),
      ('Ne pas manquer l’inflammatoire', 'thomas', 'douleur',
       'Une fesse, puis l’autre. Et toujours la nuit.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 6 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 6', v_n;
  END IF;

  -- Le calculateur existant passe après la section sur la grossesse.
  UPDATE public.region_chapter_activities
     SET order_index = 3, after_section = 3
   WHERE chapter_id = v_ch AND kind = 'probabilite';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Calculateur : % trouvé(s) sur 1', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Juste là', 'Par où commencer ?', 'Ce qui porte l’information', 'Mon bassin est décalé', 'À bascule');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Juste là', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "martin", "expression": "douleur", "texte": "J’ai glissé dans l’escalier, sur la fesse. Depuis, c’est là. Juste là, sous ce petit os."},
     {"personnage": "osteo", "expression": "attention", "texte": "Vous me le montrez avec un doigt : c’est un bon indice. Qu’est-ce qui la réveille ?"},
     {"personnage": "martin", "expression": "raconte", "texte": "Monter l’escalier, me lever de ma chaise. Et me coucher sur ce côté-là."},
     {"personnage": "osteo", "expression": "debout", "texte": "Avant de tester votre bassin, je vérifie que ça ne vient pas du dos. Penchez-vous en arrière, dix fois."},
     {"personnage": "martin", "expression": "reflechit", "texte": "Ça ne change rien. Ni mieux, ni pire."},
     {"personnage": "osteo", "expression": "sourire", "texte": "Alors maintenant, on peut écouter ce que disent les tests de votre bassin."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'qcm', 'Par où commencer ?',
   'Une patiente montre du doigt sa fesse, sous l’épine iliaque postéro-supérieure. Par quoi commence la séquence de Laslett ?',
   $j${"options": [
     {"label": "Les tests de provocation : distraction et thigh thrust d’abord.", "correct": false,
      "feedback": "Ils viennent ensuite. Si la douleur est d’origine lombaire et centralise, ils seront trompeurs."},
     {"label": "Les mouvements répétés, pour écarter une centralisation.", "correct": true,
      "feedback": "C’est l’étape 1 : si la douleur centralise, ce n’est pas une sacro-iliaque, et la suite de la séquence n’a pas lieu d’être."},
     {"label": "La palpation de la hauteur des épines iliaques.", "correct": false,
      "feedback": "Les tests de position ont une fiabilité inter-examinateurs médiocre et ne prédisent pas la réponse au bloc : ils ne font pas partie de la séquence."}
   ], "multiple": false}$j$::jsonb,
   'D’abord écarter le dos, puis provoquer, puis interpréter avec le contexte.',
   1, 1),

  (v_ch, 'vrai_faux', 'Ce qui porte l’information',
   'Vrai ou faux ? Ce que valent les tests de la sacro-iliaque.',
   $j${"statements": [
     {"label": "Deux praticiens qui palpent la hauteur des épines iliaques trouvent en général la même chose.", "correct": false,
      "feedback": "Faux : la fiabilité inter-examinateurs des tests de position est médiocre."},
     {"label": "Un test de Gillet positif annonce une réponse au bloc anesthésique.", "correct": false,
      "feedback": "Faux : les tests de mobilité ne prédisent pas la réponse au bloc."},
     {"label": "Des tests de position peu fiables veulent dire que la sacro-iliaque ne fait jamais mal.", "correct": false,
      "feedback": "Faux : la sacro-iliaque peut faire mal. C’est la provocation de la douleur qui porte l’information, pas la perception d’un défaut de position."},
     {"label": "Le cluster de provocation a été validé contre bloc anesthésique intra-articulaire.", "correct": true,
      "feedback": "Vrai : c’est ce qui le place dans une catégorie à part parmi les tests lombo-pelviens."}
   ]}$j$::jsonb,
   NULL, 2, 2),

  (v_ch, 'que_dire', 'Mon bassin est décalé',
   'Mme Martin a consulté ailleurs avant de venir. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "martin", "expression": "inquiet",
     "question": "Le praticien que j’ai vu m’a dit que mon bassin était décalé. Il faut le remettre droit ?",
     "options": [
       {"label": "Oui, je sens bien un iliaque plus haut : je vais le recentrer.", "correct": false, "expression": "reflechit",
        "reaction": "Encore ? Il l’avait déjà remis la dernière fois…",
        "feedback": "Ce constat de position n’est pas reproductible d’un praticien à l’autre et ne correspond pas à la source de la douleur. Le traitement se choisit sur la réponse du signe comparable, pas sur une position à corriger."},
       {"label": "Ces petites différences de position, on les trouve chez beaucoup de gens sans douleur, et deux praticiens ne les trouvent pas au même endroit. Ce qui m’intéresse, c’est ce qui réveille votre douleur, et comment elle réagit à ce qu’on fait.", "correct": true, "expression": "soulage",
        "reaction": "Donc mon bassin n’est pas de travers. Tant mieux.",
        "feedback": "Vous déplacez l’attention de la position vers la douleur et la fonction, sans dénigrer le confrère : c’est la provocation et la réponse au traitement qui portent l’information."},
       {"label": "Ce praticien s’est trompé, ces techniques ne valent rien.", "correct": false, "expression": "inquiet",
        "reaction": "Ah… Je ne sais plus qui croire, alors.",
        "feedback": "Dénigrer un confrère inquiète la patiente sans l’éclairer. Expliquez ce qui compte plutôt que de juger ce qui a été fait."}
     ]}$j$::jsonb,
   NULL, 4, 4),

  (v_ch, 'scene', 'À bascule',
   'Thomas, 29 ans, fessalgie gauche depuis deux mois. Distraction et thigh thrust positifs, aucune centralisation.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "thomas", "expression": "douleur", "texte": "Le mois dernier, c’était l’autre fesse. Et ça me réveille vers quatre heures du matin."},
         {"personnage": "thomas", "expression": "raconte", "texte": "Le matin, il me faut une bonne heure pour me dérouiller. Après, en bougeant, ça va mieux."}
       ],
       "choix": [
         {"label": "Les tests sont positifs : c’est une sacro-iliaque mécanique, on la traite.", "vers": "traiter"},
         {"label": "Une fessalgie à bascule, nocturne, avec une heure de raideur : j’adresse au médecin en évoquant une sacro-iliite.", "vers": "adresser"},
         {"label": "On traite quelques semaines, et on l’adresse si ça ne passe pas.", "vers": "attendre"}
       ]
     },
     "traiter": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Vos tests sont clairs : c’est votre sacro-iliaque. On va la travailler."},
         {"personnage": "thomas", "expression": "reflechit", "texte": "Et les nuits ? Et l’autre côté, le mois dernier ?"}
       ],
       "fin": {"ton": "mal", "titre": "Le test ne trie pas",
               "texte": "Les tests de provocation ne distinguent pas une articulation douloureuse mécaniquement d’une articulation enflammée. Bascule, réveils de fin de nuit, raideur prolongée : c’est le rythme qui tranche."}
     },
     "adresser": {
       "repliques": [
         {"personnage": "osteo", "expression": "attention", "texte": "Vos tests sont positifs, mais votre douleur a le rythme d’une inflammation. Je veux qu’un médecin la voie, je lui écris ce que j’ai trouvé."},
         {"personnage": "thomas", "expression": "soulage", "texte": "Au moins, on cherche la bonne chose."}
       ],
       "fin": {"ton": "bien", "titre": "Le rythme d’abord",
               "texte": "Une fessalgie à bascule, nocturne, chez un sujet jeune avec raideur matinale prolongée est une sacro-iliite jusqu’à preuve du contraire, même si les tests de provocation sont positifs."}
     },
     "attendre": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "On essaie quelques séances, et on verra."},
         {"personnage": "thomas", "expression": "inquiet", "texte": "Ça fait déjà deux mois…"}
       ],
       "fin": {"ton": "moyen", "titre": "Un délai de plus",
               "texte": "Le diagnostic de spondyloarthrite est déjà souvent tardif. Le rythme inflammatoire suffit à demander l’avis maintenant, pas après un essai de traitement."}
     }
   }}$j$::jsonb,
   NULL, 5, 5);

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Le patient désigne volontiers sa douleur avec un doigt, en regard de l’épine iliaque postéro-supérieure : c’est le signe de Fortin.', '<mark>Le patient désigne volontiers sa douleur avec un doigt, en regard de l’épine iliaque postéro-supérieure : c’est le signe de Fortin.</mark>')
   WHERE chapter_id = v_ch AND title = 'Le tableau' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'Si la douleur centralise, ce n’est pas une sacro-iliaque, et les tests de provocation seront trompeurs.', '<span class="alerte">Si la douleur centralise, ce n’est pas une sacro-iliaque, et les tests de provocation seront trompeurs.</span>'), 'Trois positifs sur cinq, ou deux positifs sur quatre', '<span class="chiffre">Trois positifs sur cinq, ou deux positifs sur quatre</span>'), 'Cette séquence a été validée contre bloc anesthésique intra-articulaire', '<mark>Cette séquence a été validée contre bloc anesthésique intra-articulaire</mark>')
   WHERE chapter_id = v_ch AND title = 'La séquence de Laslett, dans l’ordre' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'Deux praticiens ne trouvent pas la même chose sur le même patient', '<mark>Deux praticiens ne trouvent pas la même chose sur le même patient</mark>'), 'c’est la provocation de la douleur, et non la perception d’un défaut de position ou de mobilité, qui porte l’information', '<mark>c’est la provocation de la douleur, et non la perception d’un défaut de position ou de mobilité, qui porte l’information</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qu’il faut cesser d’utiliser' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'son amélioration franche sous compression pelvienne manuelle', '<mark>son amélioration franche sous compression pelvienne manuelle</mark>'), 'Les programmes d’exercice spécifiques ont montré un bénéfice réel', '<mark>Les programmes d’exercice spécifiques ont montré un bénéfice réel</mark>')
   WHERE chapter_id = v_ch AND title = 'La ceinture pelvienne de la grossesse et du post-partum' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'et non sur une position à corriger', '<mark>et non sur une position à corriger</mark>'), 'l’actif d’abord, le passif en appoint', '<mark>l’actif d’abord, le passif en appoint</mark>')
   WHERE chapter_id = v_ch AND title = 'Hors grossesse : ce qu’on fait' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'est une sacro-iliite jusqu’à preuve du contraire, même si les tests de provocation sont positifs', '<span class="alerte">est une sacro-iliite jusqu’à preuve du contraire, même si les tests de provocation sont positifs</span>'), 'Le tri repose sur le rythme', '<mark>Le tri repose sur le rythme</mark>')
   WHERE chapter_id = v_ch AND title = 'Ne pas manquer l’inflammatoire' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

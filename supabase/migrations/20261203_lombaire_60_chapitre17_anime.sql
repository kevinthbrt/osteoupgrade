-- Dix-septième chapitre mis en scène : « Douleur discogénique et lombalgie
-- non spécifique » (slug discogenique), partie « Répertoire des tableaux
-- cliniques ». Voir docs/PARCOURS_ANIMES.md.
--
-- Le chapitre n'avait aucune activité. Un personnage par section ;
-- ouverture « En barre » (Thomas : le tissu ne se nomme pas, le sens qui
-- soulage se trouve) ; un vrai-faux « Ce qu'on peut affirmer » ; une
-- histoire à choix « Le bon sens » avec M. Dupont (une préférence en
-- flexion) ; un « Que dites-vous ? » « Dégénérescence » avec Mme Martin ;
-- un tri final « Changer d'hypothèse ? ».
--
-- Corrections : l'essai d'O'Keeffe est randomisé entre groupes, ce ne sont
-- pas « les mêmes participants » ; le point clé sur les mots employés
-- parlait de pronostic aggravé, alors que l'essai mesure la perception du
-- patient (besoin d'imagerie, de chirurgie, attentes de guérison). Mise en
-- évidence du texte, avec vérification que le texte lu ne change pas.
-- L'ouverture passera sur le plan ch17-ouverture quand il sera livré.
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
   WHERE m.slug = 'lombaire' AND c.slug = 'discogenique';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre discogenique absent';
  END IF;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Dans l’essai d’O’Keeffe, les mêmes participants jugent', 'Dans l’essai randomisé d’O’Keeffe, les participants jugent')
   WHERE chapter_id = v_ch AND title = 'Les mots employés devant le patient';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF NOT EXISTS (SELECT 1 FROM public.region_chapter_sections WHERE chapter_id = v_ch AND body_html LIKE '%essai randomisé d’O’Keeffe, les participants jugent%') THEN
    RAISE EXCEPTION 'Correction O’Keeffe non appliquée';
  END IF;

  UPDATE public.region_chapters
     SET anime = true,
         key_points = to_jsonb(ARRAY[
           'Tableau évocateur : douleur en barre lombaire basse, aggravée par la position assise prolongée et la flexion, difficulté à se redresser après être resté penché.',
           'Aucun test clinique ne permet d’affirmer l’origine discale : la discographie provoquée, seule référence, est elle-même contestée.',
           'La préférence directionnelle est bien plus utile que l’étiquette tissulaire, parce qu’elle dit quoi faire. Elle se teste : l’extension n’est pas la bonne direction pour tout le monde.',
           'Nommer « hernie » ou « dégénérescence » devant un patient sans nécessité change sa perception : il juge l’imagerie et la chirurgie plus nécessaires, et s’attend à guérir moins bien.'
         ])
   WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Le tableau évocateur', 'thomas', 'raconte',
       'Après une journée assis devant l’écran, j’ai une barre en bas du dos.'),
      ('Pourquoi on ne peut pas l’affirmer', 'scientifique', 'presente',
       'Aucun test clinique ne désigne le disque de façon fiable. Pas même la discographie.'),
      ('La préférence directionnelle comme axe de travail', 'dupont', 'reflechit',
       'Tout le monde me dit de me cambrer… Mais moi, ça me fait plus mal.'),
      ('Les mots employés devant le patient', 'martin', 'inquiet',
       'Le compte rendu parle de dégénérescence. Mon dos est en train de s’abîmer ?'),
      ('Ce qui doit faire changer d’hypothèse', 'osteo', 'attention',
       'Une douleur qu’aucune position ne soulage ne se comporte plus comme une douleur mécanique.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 5 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 5', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('En barre', 'Ce qu’on peut affirmer', 'Le bon sens', 'Dégénérescence', 'Changer d’hypothèse ?');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'En barre', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "thomas", "expression": "douleur", "texte": "Après une journée assis devant l’écran, j’ai une barre en bas du dos. Et pour me redresser, c’est le pire moment."},
     {"personnage": "osteo", "expression": "attention", "texte": "Et quand vous marchez ?"},
     {"personnage": "thomas", "expression": "raconte", "texte": "Ça passe. Sur internet, ils disent que c’est le disque. C’est ça ?"},
     {"personnage": "osteo", "expression": "debout", "texte": "Peut-être. Personne ne peut l’affirmer à l’examen. Mais on peut trouver le mouvement qui vous soulage. Allongez-vous sur le ventre, et poussez sur vos bras, dix fois."},
     {"personnage": "thomas", "expression": "soulage", "texte": "Tiens… Ça se recentre au milieu, et ça diminue."},
     {"personnage": "osteo", "expression": "sourire", "texte": "Voilà ce qui compte : le sens qui vous fait du bien. Lui, on peut le trouver, et il vous dit quoi faire ce soir."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'vrai_faux', 'Ce qu’on peut affirmer',
   'Vrai ou faux ? Ce que l’examen permet de dire d’une douleur lombaire basse.',
   $j${"statements": [
     {"label": "Un test clinique bien choisi permet d’affirmer que la douleur vient du disque.", "correct": false,
      "feedback": "Faux : la revue de Hancock n’a trouvé aucun test permettant d’identifier le disque, l’articulaire postérieure ou la sacro-iliaque avec une fiabilité suffisante."},
     {"label": "La discographie provoquée est une référence fiable et incontestée.", "correct": false,
      "feedback": "Faux : elle a un taux de faux positifs non négligeable et une reproductibilité discutée. La référence elle-même pose problème."},
     {"label": "« Quel mouvement modifie la douleur, et dans quel sens ? » est une question qui a une réponse fiable.", "correct": true,
      "feedback": "Vrai : c’est la question qu’on peut trancher en consultation, et sa réponse donne le traitement."},
     {"label": "Sans nom de tissu, on ne peut pas proposer de traitement précis.", "correct": false,
      "feedback": "Faux : la préférence directionnelle définit un programme immédiat (positions, exercices, aménagement de la position assise) sans nommer aucun tissu."}
   ]}$j$::jsonb,
   NULL, 1, 1),

  (v_ch, 'scene', 'Le bon sens',
   'M. Dupont, 67 ans, lombalgie depuis trois semaines. Son voisin lui a conseillé de « se cambrer » dix fois par jour.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "dupont", "expression": "douleur", "texte": "Je me cambre comme on m’a dit, mais après, ça descend dans les fesses."},
         {"personnage": "osteo", "expression": "attention", "texte": "Et quand vous vous asseyez, ou que vous vous penchez en avant ?"},
         {"personnage": "dupont", "expression": "reflechit", "texte": "Assis, je suis plutôt bien. Penché sur mon établi aussi, curieusement."}
       ],
       "choix": [
         {"label": "Continuez les extensions : c’est ce qui marche chez la plupart des gens.", "vers": "habitude"},
         {"label": "On teste : des extensions répétées, puis des flexions répétées, et on regarde ce que fait la douleur.", "vers": "test"},
         {"label": "Faites un peu des deux, matin et soir, pour équilibrer.", "vers": "deux"}
       ]
     },
     "habitude": {
       "repliques": [
         {"personnage": "osteo", "expression": "sourire", "texte": "L’extension, ça marche chez presque tout le monde. Insistez."},
         {"personnage": "dupont", "expression": "inquiet", "texte": "Même si ça descend de plus en plus ?"}
       ],
       "fin": {"ton": "mal", "titre": "L’a priori se trompe",
               "texte": "Une douleur qui périphérise en extension dit que ce n’est pas le bon sens pour lui. La majorité répond à l’extension, pas tout le monde : le test tranche."}
     },
     "test": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Dix extensions… La douleur descend. Maintenant, assis, dix flexions en avant…"},
         {"personnage": "dupont", "expression": "soulage", "texte": "Ça remonte, et ça diminue !"},
         {"personnage": "osteo", "expression": "sourire", "texte": "Votre sens, c’est la flexion. On construit vos exercices là-dessus."}
       ],
       "fin": {"ton": "bien", "titre": "Le test tranche",
               "texte": "L’extension périphérise, la flexion centralise : une préférence en flexion, plus fréquente chez les sujets âgés ou avec une composante sténosante. Le programme suit la réponse, pas l’habitude."}
     },
     "deux": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Un peu des deux, ça ne peut pas faire de mal."},
         {"personnage": "dupont", "expression": "reflechit", "texte": "Et si l’un des deux me fait mal ?"}
       ],
       "fin": {"ton": "moyen", "titre": "Le sens sans le test",
               "texte": "Mélanger les directions sans tester, c’est garder un exercice qui périphérise. La préférence directionnelle se cherche par les mouvements répétés, puis on s’y tient."}
     }
   }}$j$::jsonb,
   NULL, 2, 2),

  (v_ch, 'que_dire', 'Dégénérescence',
   'Mme Martin a lu le compte rendu de son IRM. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "martin", "expression": "inquiet",
     "question": "C’est écrit « dégénérescence discale ». Mon dos est en train de s’abîmer ?",
     "options": [
       {"label": "Oui, vos disques s’usent avec le temps : il faudra les ménager.", "correct": false, "expression": "douleur",
        "reaction": "Les ménager… Alors je ne porte plus rien ?",
        "feedback": "« Usure » et « ménager » installent l’idée d’un dos fragile. Ce sont ces mots qui, dans l’essai d’O’Keeffe, font juger l’imagerie et la chirurgie plus nécessaires et attendre une moins bonne guérison."},
       {"label": "Ce mot décrit des changements qu’on retrouve chez la plupart des gens de votre âge, même sans douleur. Votre dos est sensibilisé et réagit à la position assise prolongée ; ce sont des tissus solides, qui supportent très bien le mouvement. Voilà ce qu’on va faire.", "correct": true, "expression": "soulage",
        "reaction": "Comme chez tout le monde… Et ça se travaille. D’accord.",
        "feedback": "Vous ne désignez aucun tissu, vous ramenez le mot du compte rendu à sa juste valeur, et vous dites ce qui compte : ce qu’elle ressent, ce qui va se passer, ce qu’elle peut faire."},
       {"label": "C’est un terme technique, ne vous en occupez pas.", "correct": false, "expression": "reflechit",
        "reaction": "Mais c’est écrit, quand même…",
        "feedback": "Esquiver laisse la patiente seule avec le mot le plus inquiétant du compte rendu. Il faut l’expliquer, pas l’ignorer."}
     ]}$j$::jsonb,
   NULL, 3, 3),

  (v_ch, 'tri_drapeaux', 'Changer d’hypothèse ?',
   'Six patients. Garde-t-on le tableau de lombalgie basse mécanique, ou faut-il changer d’hypothèse ?',
   $j${"niveaux": ["On garde l’hypothèse", "Radiculopathie", "Charnière thoraco-lombaire", "Hors champ mécanique", "Spondyloarthrite"], "items": [
     {"label": "Barre lombaire basse, pire après une heure assis, mieux en marchant.", "niveau": "On garde l’hypothèse",
      "feedback": "Le tableau évocateur : on garde l’hypothèse, et on cherche la préférence directionnelle."},
     {"label": "Douleur qui descend sous le genou, fourmillements du dos du pied.", "niveau": "Radiculopathie",
      "feedback": "Douleur sous le genou avec paresthésies systématisées : chercher la radiculopathie."},
     {"label": "Douleur unilatérale haute sur la crête iliaque, palper-rouler positif.", "niveau": "Charnière thoraco-lombaire",
      "feedback": "Une douleur haute, sur la crête, avec palper-rouler positif : penser à la charnière thoraco-lombaire."},
     {"label": "Douleur constante, qu’aucune position ne soulage, y compris la nuit.", "niveau": "Hors champ mécanique",
      "feedback": "Une douleur qui ne cède dans aucune position quitte le champ mécanique : retour au tri de sécurité."},
     {"label": "Homme de 27 ans, réveils en fin de nuit, raideur matinale d’une heure, mieux en bougeant.", "niveau": "Spondyloarthrite",
      "feedback": "Un rythme inflammatoire chez un sujet jeune : penser à la spondyloarthrite."},
     {"label": "Difficulté à se redresser après être resté penché, raideur matinale de dix minutes.", "niveau": "On garde l’hypothèse",
      "feedback": "Raideur brève et douleur au redressement : des éléments du tableau évocateur."}
   ]}$j$::jsonb,
   'Le tableau évocateur reste une probabilité. Ce qui ne lui ressemble pas doit faire changer d’hypothèse, pas forcer le tableau.',
   4, 4);

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'sans dépasser le genou', '<mark>sans dépasser le genou</mark>'), 'Il reste une probabilité, pas une certitude.', '<mark>Il reste une probabilité, pas une certitude.</mark>')
   WHERE chapter_id = v_ch AND title = 'Le tableau évocateur' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'aucun ne permet de conclure avec une fiabilité suffisante', '<mark>aucun ne permet de conclure avec une fiabilité suffisante</mark>'), 'Cette question a une réponse fiable, et elle donne le traitement.', '<mark>Cette question a une réponse fiable, et elle donne le traitement.</mark>')
   WHERE chapter_id = v_ch AND title = 'Pourquoi on ne peut pas l’affirmer' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'les mouvements répétés en extension centralisent la douleur', '<mark>les mouvements répétés en extension centralisent la douleur</mark>'), 'Le test tranche ; l’a priori se trompe régulièrement.', '<mark>Le test tranche ; l’a priori se trompe régulièrement.</mark>')
   WHERE chapter_id = v_ch AND title = 'La préférence directionnelle comme axe de travail' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'Les mots d’un compte rendu ou d’un praticien changent la façon dont le patient voit son dos.', '<mark>Les mots d’un compte rendu ou d’un praticien changent la façon dont le patient voit son dos.</mark>'), 'La phrase ne désigne aucun tissu', '<mark>La phrase ne désigne aucun tissu</mark>')
   WHERE chapter_id = v_ch AND title = 'Les mots employés devant le patient' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'Une douleur qui ne cède dans aucune position : quitter le champ mécanique.', '<span class="alerte">Une douleur qui ne cède dans aucune position : quitter le champ mécanique.</span>'), 'Une douleur de rythme inflammatoire chez un sujet jeune : penser à la spondyloarthrite.', '<mark>Une douleur de rythme inflammatoire chez un sujet jeune : penser à la spondyloarthrite.</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qui doit faire changer d’hypothèse' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

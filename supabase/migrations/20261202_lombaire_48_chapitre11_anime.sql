-- Onzième chapitre mis en scène : « Examen neurologique et tests
-- neurodynamiques » (slug examen-neurologique). Voir docs/PARCOURS_ANIMES.md.
--
-- Le chapitre n'avait aucune activité. Mme Lefèvre y fait son entrée. Un
-- personnage par section ; ouverture « Ça tire » (un Lasègue qui tire n'est
-- pas un Lasègue positif) ; un tri « Quelle racine ? » ; un vrai-faux
-- « Positif ou pas ? » ; une histoire à choix « Le pied qui accroche » (un
-- déficit qui s'aggrave) ; un QCM « Ce que vous notez ». Corrections : signe
-- de « Léri » accentué, point clé L4 reformulé (le releveur du pied). Mise en
-- évidence du texte, avec vérification que le texte lu ne change pas.
-- L'ouverture passera sur le plan ch11-ouverture quand il sera livré.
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
   WHERE m.slug = 'lombaire' AND c.slug = 'examen-neurologique';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre examen-neurologique absent';
  END IF;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, '<strong>Leri, ou test', '<strong>Léri, ou test')
   WHERE chapter_id = v_ch;

  UPDATE public.region_chapters
     SET anime = true,
         key_points = to_jsonb(ARRAY[
           'Un test neurodynamique n’est positif que s’il reproduit la douleur habituelle du patient, dans son territoire, et qu’il est modifié par la sensibilisation à distance.',
           'Le Lasègue sert à écarter, le Lasègue croisé à retenir : ce sont deux tests différents faits du même geste.',
           'Chercher le déficit racine par racine : L4 le releveur du pied et le réflexe rotulien, L5 l’extenseur de l’hallux, S1 la flexion plantaire et le réflexe achilléen.',
           'Un déficit moteur progressif est un motif d’avis médical rapide, pas une indication à intensifier le traitement manuel.'
         ])
   WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('L’examen racine par racine', 'scientifique', 'presente',
       'Pour S1, dix montées sur la pointe d’un pied : le triceps est bien trop fort pour vos mains.'),
      ('Ce que vaut chaque signe', 'osteo', 'attention',
       'Un signe isolé hésite. Trois plans qui désignent la même racine, là, ça pèse.'),
      ('Les tests neurodynamiques et la règle des trois conditions', 'lefevre', 'reflechit',
       'Ça tire derrière la cuisse… mais c’est comme quand je fais mes étirements.'),
      ('Les quatre tests à maîtriser', 'martin', 'douleur',
       'Quand vous levez ma bonne jambe, c’est l’autre qui me fait mal !'),
      ('Quand le déficit change la conduite', 'dupont', 'inquiet',
       'Mon pied accroche le trottoir depuis deux jours, et c’est de pire en pire.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 5 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 5', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Ça tire', 'Quelle racine ?', 'Positif ou pas ?', 'Le pied qui accroche', 'Ce que vous notez');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Ça tire', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "lefevre", "expression": "douleur", "texte": "Aïe ! Ça tire quand vous levez ma jambe !"},
     {"personnage": "osteo", "expression": "attention", "texte": "Ça tire où ? Derrière la cuisse, ou dans votre douleur habituelle, celle qui descend ?"},
     {"personnage": "lefevre", "expression": "reflechit", "texte": "Derrière la cuisse… Comme quand je fais mes étirements, en fait."},
     {"personnage": "osteo", "expression": "debout", "texte": "Et si je relève votre pied, sans bouger la jambe ?"},
     {"personnage": "lefevre", "expression": "raconte", "texte": "Pareil. Ni plus, ni moins."},
     {"personnage": "osteo", "expression": "sourire", "texte": "Alors ce sont vos muscles qui tirent, pas votre nerf. Un test qui tire n’est pas un test positif."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'tri_drapeaux', 'Quelle racine ?',
   'Six examens neurologiques. Quelle racine est en cause ?',
   $j${"niveaux": ["L4", "L5", "S1"], "items": [
     {"label": "Releveur du pied faible, marche sur les talons difficile, engourdissement de la face interne de jambe, réflexe rotulien diminué.", "niveau": "L4",
      "feedback": "Tibial antérieur, face interne de jambe et réflexe rotulien : la racine L4."},
     {"label": "Extension du gros orteil faible, engourdissement du dos du pied, réflexes normaux.", "niveau": "L5",
      "feedback": "Extenseur propre de l’hallux et dos du pied, sans réflexe propre fiable : la racine L5."},
     {"label": "Impossible de faire dix montées sur la pointe du pied droit, réflexe achilléen aboli.", "niveau": "S1",
      "feedback": "Triceps sural testé en fonction, et réflexe achilléen : la racine S1."},
     {"label": "Le bassin bascule à chaque pas du côté opposé (moyen fessier faible), engourdissement de la face latérale de jambe.", "niveau": "L5",
      "feedback": "Moyen fessier et face latérale de jambe : encore L5, souvent oubliée au profit du seul releveur de l’hallux."},
     {"label": "Engourdissement du bord latéral du pied et de la plante, force normale.", "niveau": "S1",
      "feedback": "Bord latéral du pied : le territoire sensitif de S1."},
     {"label": "Douleur de la face antérieure de cuisse jusqu’à la face interne du genou, réflexe rotulien diminué, Léri positif.", "niveau": "L4",
      "feedback": "Cruralgie haute, réflexe rotulien et test du nerf fémoral : une racine haute, ici L4. Le Lasègue, lui, serait passé à côté."}
   ]}$j$::jsonb,
   'Pensez au test fonctionnel : la marche sur les talons pour L4, les relevés unipodaux répétés pour S1 révèlent ce que la force manuelle ne détecte pas.',
   1, 0),

  (v_ch, 'vrai_faux', 'Positif ou pas ?',
   'Vrai ou faux ? Quatre tests neurodynamiques, et la règle des trois conditions.',
   $j${"statements": [
     {"label": "Le Lasègue tire derrière la cuisse à 70 degrés, sans changer quand on relève le pied : il est positif.", "correct": false,
      "feedback": "Faux : ni la douleur habituelle, ni modification par la sensibilisation à distance. C’est la raideur des ischio-jambiers."},
     {"label": "Le Slump reproduit la douleur habituelle jusqu’au mollet, et elle diminue quand le patient relève la tête : il est positif.", "correct": true,
      "feedback": "Vrai : douleur habituelle, dans son territoire, et modifiée par la flexion cervicale, qui ne change rien aux muscles de la jambe."},
     {"label": "Un test qui reproduit la douleur habituelle, mais seulement à une amplitude bien plus grande que dans la vie quotidienne, remplit les trois conditions.", "correct": false,
      "feedback": "Faux : la deuxième condition demande une amplitude comparable à celle où les symptômes se déclenchent au quotidien."},
     {"label": "La dorsiflexion de cheville met en tension le tissu neural sans changer la tension des ischio-jambiers.", "correct": true,
      "feedback": "Vrai : c’est ce qui en fait une manœuvre de sensibilisation à distance, capable de distinguer le nerf du muscle."}
   ]}$j$::jsonb,
   NULL, 2, 2),

  (v_ch, 'scene', 'Le pied qui accroche',
   'Il y a dix jours, vous avez noté chez M. Dupont une extension de l’hallux à 4 sur 5 à droite. Il revient.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "dupont", "expression": "inquiet", "texte": "Mon pied accroche le trottoir depuis deux jours. Et la douleur, elle, va plutôt mieux."},
         {"personnage": "osteo", "expression": "attention", "texte": "Montrez-moi… Le gros orteil ne tient plus contre ma main, et vous ne tenez plus sur les talons. C’est 3 sur 5, aujourd’hui."}
       ],
       "choix": [
         {"label": "La douleur va mieux : on intensifie le traitement manuel pour libérer la racine.", "vers": "intensifier"},
         {"label": "J’appelle votre médecin aujourd’hui : le déficit s’aggrave, il faut un avis rapide. Je lui transmets les deux cotations.", "vers": "avis"},
         {"label": "On se revoit dans une semaine pour voir comment ça évolue.", "vers": "attendre"}
       ]
     },
     "intensifier": {
       "repliques": [
         {"personnage": "osteo", "expression": "sourire", "texte": "Bonne nouvelle pour la douleur ! On va insister un peu plus aujourd’hui."},
         {"personnage": "dupont", "expression": "soulage", "texte": "Tant mieux, j’avais peur que ce soit grave."}
       ],
       "fin": {"ton": "mal", "titre": "La douleur qui baisse peut tromper",
               "texte": "Un déficit moteur qui s’aggrave est un motif d’avis médical rapide, pas une indication à intensifier le traitement manuel. Une douleur qui diminue pendant que la force baisse peut traduire une racine qui souffre davantage, pas moins."}
     },
     "avis": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Votre nerf travaille moins bien qu’il y a dix jours. Ça ne veut pas dire que c’est grave, mais il faut qu’un médecin vous voie vite. J’appelle et je lui envoie mes mesures."},
         {"personnage": "dupont", "expression": "reflechit", "texte": "D’accord. Et d’ici là, je fais attention à quoi ?"},
         {"personnage": "osteo", "expression": "attention", "texte": "Si votre jambe faiblit encore, si les deux jambes sont touchées ou si vous avez du mal à uriner : les urgences, sans attendre."}
       ],
       "fin": {"ton": "bien", "titre": "Un déficit qui s’aggrave, un avis rapide",
               "texte": "Deux cotations précises et datées montrent l’aggravation, l’avis médical est organisé le jour même, et le patient sait quels signes doivent le faire aller aux urgences."}
     },
     "attendre": {
       "repliques": [
         {"personnage": "osteo", "expression": "sourire", "texte": "On ne s’affole pas, on se revoit la semaine prochaine."},
         {"personnage": "dupont", "expression": "inquiet", "texte": "Une semaine… Et si ça continue à lâcher d’ici là ?"}
       ],
       "fin": {"ton": "mal", "titre": "Une semaine de trop",
               "texte": "La surveillance avec date limite vaut pour un déficit stable. Un déficit qui passe de 4 à 3 sur 5 en dix jours n’est plus stable : il impose un avis médical rapide."}
     }
   }}$j$::jsonb,
   NULL, 3, 4),

  (v_ch, 'qcm', 'Ce que vous notez',
   'Vous trouvez une faiblesse du releveur à droite. Que notez-vous dans le dossier ?',
   $j${"options": [
     {"label": "« Léger déficit du releveur à droite. »", "correct": false,
      "feedback": "Impossible à comparer : à la séance suivante, vous ne saurez pas si « léger » est devenu « moins léger »."},
     {"label": "« Extension de l’hallux à 4 sur 5 à droite, marche sur les talons possible mais fatigable après 10 mètres. »", "correct": true,
      "feedback": "Une cotation et un test fonctionnel chiffrés : c’est ce qui permettra de dire, à la prochaine séance, si le déficit s’aggrave."},
     {"label": "« Atteinte L5 probable. »", "correct": false,
      "feedback": "C’est une hypothèse, pas une observation : elle ne dit rien de l’intensité du déficit ni de son évolution."}
   ], "multiple": false}$j$::jsonb,
   'Noter précisément le déficit initial est ce qui permettra de dire s’il s’aggrave.',
   4, 4);

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'dix relevés', '<span class="chiffre">dix relevés</span>'), 'Le test fonctionnel vaut mieux que le testing manuel pour S1', '<mark>Le test fonctionnel vaut mieux que le testing manuel pour S1</mark>')
   WHERE chapter_id = v_ch AND title = 'L’examen racine par racine' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'leur présence compte, leur absence n’exclut pas', '<mark>leur présence compte, leur absence n’exclut pas</mark>'), 'La valeur diagnostique monte quand les trois plans concordent sur la même racine', '<mark>La valeur diagnostique monte quand les trois plans concordent sur la même racine</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce que vaut chaque signe' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'Un test neurodynamique n’est pas positif parce qu’il tire.', '<mark>Un test neurodynamique n’est pas positif parce qu’il tire.</mark>'), 'modifié par une manœuvre de sensibilisation à distance', '<strong>modifié par une manœuvre de sensibilisation à distance</strong>'), 'c’est celle qu’on oublie le plus souvent', '<span class="alerte">c’est celle qu’on oublie le plus souvent</span>')
   WHERE chapter_id = v_ch AND title = 'Les tests neurodynamiques et la règle des trois conditions' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'peu sensible et très spécifique', '<mark>peu sensible et très spécifique</mark>'), 'indispensable devant une cruralgie', '<mark>indispensable devant une cruralgie</mark>')
   WHERE chapter_id = v_ch AND title = 'Les quatre tests à maîtriser' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, '3 sur 5 ou moins', '<span class="chiffre">3 sur 5 ou moins</span>'), 'imposent un avis médical rapide ou urgent selon le contexte', '<span class="alerte">imposent un avis médical rapide ou urgent selon le contexte</span>'), 'une réévaluation motrice à chaque séance et une date limite fixée à l’avance', '<mark>une réévaluation motrice à chaque séance et une date limite fixée à l’avance</mark>')
   WHERE chapter_id = v_ch AND title = 'Quand le déficit change la conduite' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

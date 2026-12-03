-- Dix-huitième chapitre mis en scène : « Douleur facettaire lombaire »
-- (slug facettaire), partie « Répertoire des tableaux cliniques ». Voir
-- docs/PARCOURS_ANIMES.md.
--
-- Le chapitre n'avait aucune activité. Un personnage par section ;
-- ouverture « Le plan de travail » avec Mme Lefèvre (un compte rendu qui
-- parle d'arthrose des facettes) ; un vrai-faux « Ce qui a tenu » ; une
-- histoire à choix « L'extension interdite » avec Mme Lefèvre ; un tri
-- « Facette, sténose ou spondylolyse ? » ; un « Que dites-vous ? »
-- « La radiofréquence » avec Mme Martin.
--
-- Pas d'erreur de fond relevée. Les points clés couvrent désormais le
-- traitement (regagner l'extension par paliers), le différentiel et la
-- radiofréquence. Mise en évidence du texte, avec vérification que le texte
-- lu ne change pas. L'ouverture passera sur le plan ch18-ouverture quand il
-- sera livré. Rejouable.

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
   WHERE m.slug = 'lombaire' AND c.slug = 'facettaire';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre facettaire absent';
  END IF;

  UPDATE public.region_chapters
     SET anime = true,
         key_points = to_jsonb(ARRAY[
           'Tableau évocateur : lombalgie souvent unilatérale, aggravée par l’extension et l’extension-rotation, soulagée par la flexion et la position assise, chez un sujet plutôt âgé.',
           'Ni les critères de Revel ni le test de Kemp n’ont résisté à la validation contre bloc de branche médiane : aucun signe clinique n’identifie l’articulaire postérieure.',
           'On traite le comportement, pas le tissu : moduler, bouger dans le sens qui soulage, puis regagner l’extension par paliers plutôt que de l’interdire.',
           'Une douleur en extension chez un sujet âgé, avec irradiation au membre inférieur, fait d’abord penser à la sténose ; chez l’adolescent sportif, à la spondylolyse.',
           'La radiofréquence est un avis à demander après l’échec d’un traitement bien conduit, pas une promesse : dans les essais MINT, elle n’ajoute rien de pertinent à l’exercice.'
         ])
   WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Le tableau classique', 'lefevre', 'raconte',
       'Debout à la cuisine, ça me prend en bas du dos, à droite. Je m’assois, et ça passe.'),
      ('Ce que la validation a donné', 'scientifique', 'presente',
       'Sept critères, un test célèbre… Aucun n’a tenu face au bloc anesthésique.'),
      ('Ce qui reste utilisable', 'osteo', 'attention',
       'Le sens qui soulage, l’endroit qui fait mal, l’effet du premier geste : ça, je peux l’examiner.'),
      ('Ce qu’on fait', 'lefevre', 'inquiet',
       'Alors je ne dois plus jamais me pencher en arrière ?'),
      ('Le différentiel à ne pas manquer', 'dupont', 'raconte',
       'Moi aussi, j’ai mal en me cambrant. Mais quand je marche longtemps, ça descend dans les jambes.'),
      ('Quand adresser', 'martin', 'reflechit',
       'Ma voisine s’est fait « brûler les nerfs » du dos. Je devrais le faire, moi aussi ?')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 6 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 6', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Le plan de travail', 'Ce qui a tenu', 'L’extension interdite', 'Facette, sténose ou spondylolyse ?', 'La radiofréquence');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Le plan de travail', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "lefevre", "expression": "douleur", "texte": "Debout à la cuisine, devant le plan de travail, ça me prend en bas du dos, à droite. Je m’assois, et ça passe."},
     {"personnage": "osteo", "expression": "attention", "texte": "Et si vous vous penchez en arrière, pour attraper quelque chose en hauteur ?"},
     {"personnage": "lefevre", "expression": "raconte", "texte": "Là, c’est le pire. Et mon radiologue a écrit « arthrose des facettes ». C’est donc ça ?"},
     {"personnage": "osteo", "expression": "debout", "texte": "À votre âge, presque tout le monde en a sur ses radios, avec ou sans douleur. Ce mot ne me dit pas d’où vient la vôtre."},
     {"personnage": "lefevre", "expression": "reflechit", "texte": "Alors on ne sait rien ?"},
     {"personnage": "osteo", "expression": "sourire", "texte": "On sait l’essentiel : ce qui l’aggrave, ce qui la soulage. C’est avec ça qu’on va travailler."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'vrai_faux', 'Ce qui a tenu',
   'Vrai ou faux ? Ce que l’examen clinique permet de dire de l’articulaire postérieure.',
   $j${"statements": [
     {"label": "Les critères de Revel identifient de façon fiable les patients qui répondent au bloc facettaire.", "correct": false,
      "feedback": "Faux : les tentatives de validation contre bloc de branche médiane contrôlé n’ont pas retrouvé la performance annoncée."},
     {"label": "Un test de Kemp positif signe une origine facettaire.", "correct": false,
      "feedback": "Faux : sa spécificité est insuffisante. Il est positif dans de nombreuses autres situations, à commencer par la sténose foraminale."},
     {"label": "La référence diagnostique est le bloc anesthésique de branche médiane, réalisé en double.", "correct": true,
      "feedback": "Vrai : c’est la seule référence, et elle est hors de portée de l’examen clinique."},
     {"label": "Une arthrose facettaire à l’imagerie explique la douleur d’un patient de 70 ans.", "correct": false,
      "feedback": "Faux : elle est présente chez la quasi-totalité des sujets de plus de 60 ans, qu’ils aient mal ou non."}
   ]}$j$::jsonb,
   NULL, 1, 1),

  (v_ch, 'scene', 'L’extension interdite',
   'Mme Lefèvre, 78 ans, va mieux après trois séances. La douleur en extension a nettement baissé.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "lefevre", "expression": "soulage", "texte": "Je vais beaucoup mieux ! Je fais mes genoux-poitrine tous les matins."},
         {"personnage": "lefevre", "expression": "inquiet", "texte": "Mais ma fille dit que je ne dois plus jamais me pencher en arrière. Elle a raison ?"}
       ],
       "choix": [
         {"label": "Oui : l’extension, c’est ce qui fait mal. Évitez-la définitivement.", "vers": "interdire"},
         {"label": "Maintenant que c’est calmé, on va la regagner petit à petit : c’est un mouvement dont vous avez besoin.", "vers": "paliers"},
         {"label": "Continuez vos exercices, et revenez chaque semaine pour que je vous entretienne le dos.", "vers": "passif"}
       ]
     },
     "interdire": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Votre fille a raison : on évite la cambrure."},
         {"personnage": "lefevre", "expression": "inquiet", "texte": "Plus d’étagères du haut, plus d’étendage… Ça fait beaucoup de choses interdites."}
       ],
       "fin": {"ton": "mal", "titre": "Le problème déplacé",
               "texte": "Interdire durablement l’extension ne fait que déplacer le problème : le mouvement se perd, la crainte s’installe. Le mouvement qui fait mal est aussi celui qu’il faut retrouver."}
     },
     "paliers": {
       "repliques": [
         {"personnage": "osteo", "expression": "sourire", "texte": "On commence petit : debout, les mains sur les hanches, une légère cambrure, quelques fois par jour. Si ça reste calme, on va un peu plus loin."},
         {"personnage": "lefevre", "expression": "soulage", "texte": "Un peu à la fois… D’accord, ça, je peux le faire."}
       ],
       "fin": {"ton": "bien", "titre": "Regagner l’extension",
               "texte": "Une fois la douleur calmée, on regagne l’extension par paliers, et on renforce hanches et tronc avec une progression de charge. Le traitement suit le comportement de la douleur."}
     },
     "passif": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Une séance par semaine, et on garde le dos en bon état."},
         {"personnage": "lefevre", "expression": "reflechit", "texte": "Toutes les semaines… Et si un jour je ne peux plus venir ?"}
       ],
       "fin": {"ton": "moyen", "titre": "Des séances à la place du mouvement",
               "texte": "Construire la prise en charge sur des séances passives répétées entretient la dépendance. Ce qui compte maintenant : regagner l’extension et renforcer."}
     }
   }}$j$::jsonb,
   NULL, 2, 3),

  (v_ch, 'tri_drapeaux', 'Facette, sténose ou spondylolyse ?',
   'Six patients ont mal en extension. Vers quoi orientez-vous l’hypothèse ?',
   $j${"niveaux": ["Tableau facettaire", "Sténose", "Spondylolyse"], "items": [
     {"label": "Femme de 68 ans, douleur lombaire droite en se cambrant, soulagée assise, ne descend pas sous la fesse.", "niveau": "Tableau facettaire",
      "feedback": "Douleur unilatérale, aggravée en extension, soulagée par la flexion, sans irradiation au membre inférieur : le tableau facettaire."},
     {"label": "Homme de 74 ans, jambes lourdes après dix minutes de marche, mieux penché sur un caddie.", "niveau": "Sténose",
      "feedback": "Irradiation aux membres inférieurs à la marche, soulagée en flexion : penser d’abord à la sténose."},
     {"label": "Gymnaste de 15 ans, lombalgie à chaque cambrure à l’entraînement.", "niveau": "Spondylolyse",
      "feedback": "Adolescent sportif avec lombalgie d’extension : évoquer la spondylolyse."},
     {"label": "Homme de 70 ans, douleur lombaire en extension, qui s’étend aux deux mollets quand il reste debout longtemps.", "niveau": "Sténose",
      "feedback": "L’irradiation aux membres inférieurs en station debout prolongée oriente vers la sténose."},
     {"label": "Footballeur de 16 ans, douleur lombaire unilatérale en extension, test d’hyperextension unipodale négatif.", "niveau": "Spondylolyse",
      "feedback": "Le test d’hyperextension unipodale ne suffit pas à écarter une spondylolyse chez un adolescent sportif."},
     {"label": "Homme de 62 ans, douleur lombaire gauche au passage assis-debout et en extension-rotation, raideur matinale brève.", "niveau": "Tableau facettaire",
      "feedback": "Extension-rotation, passage assis-debout, raideur brève : les éléments du tableau facettaire."}
   ]}$j$::jsonb,
   'Une douleur en extension n’est pas une signature facettaire : l’âge, l’irradiation et le contexte sportif orientent ailleurs.',
   3, 4),

  (v_ch, 'que_dire', 'La radiofréquence',
   'Mme Martin a une lombalgie en extension depuis trois semaines. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "martin", "expression": "reflechit",
     "question": "Ma voisine s’est fait « brûler les nerfs » du dos, et elle dit que ça l’a guérie. Je devrais le faire, moi aussi ?",
     "options": [
       {"label": "Oui, c’est le traitement de référence de l’arthrose des facettes. Je vous adresse.", "correct": false, "expression": "inquiet",
        "reaction": "Déjà ? Je pensais qu’on commencerait par autre chose…",
        "feedback": "Ce n’est pas un traitement de référence : dans les essais MINT, la dénervation ajoutée à l’exercice n’a rien apporté de cliniquement pertinent. Et on ne l’envisage qu’après l’échec d’un traitement bien conduit."},
       {"label": "Ce n’est pas une première étape. On commence par plusieurs semaines de traitement et d’exercices. Si votre dos reste très gênant malgré ça, un médecin pourra en discuter ; les résultats sont discutés, et l’exercice reste la base, avec ou sans geste.", "correct": true, "expression": "soulage",
        "reaction": "D’accord. On essaie d’abord, et on verra.",
        "feedback": "Vous ne fermez pas la porte, vous ne promettez rien : un avis à demander en cas d’échec, pas une promesse à faire, et l’exercice comme base."},
       {"label": "Surtout pas, c’est dangereux et ça ne sert à rien.", "correct": false, "expression": "reflechit",
        "reaction": "Pourtant, ma voisine va mieux…",
        "feedback": "Trop catégorique : certaines équipes défendent le geste chez des patients sélectionnés par un double bloc. C’est au médecin d’en discuter, le moment venu."}
     ]}$j$::jsonb,
   NULL, 4, 5);

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'aggravée par l’extension, l’extension combinée à la rotation', '<mark>aggravée par l’extension, l’extension combinée à la rotation</mark>'), 'c’est de prouver qu’il vient bien de l’articulaire', '<mark>c’est de prouver qu’il vient bien de l’articulaire</mark>')
   WHERE chapter_id = v_ch AND title = 'Le tableau classique' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'n’ont pas retrouvé cette performance', '<mark>n’ont pas retrouvé cette performance</mark>'), 'il n’existe pas de signe clinique ni de cluster validé permettant d’identifier l’articulaire postérieure comme source de la douleur', '<mark>il n’existe pas de signe clinique ni de cluster validé permettant d’identifier l’articulaire postérieure comme source de la douleur</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce que la validation a donné' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'quel que soit le tissu', '<mark>quel que soit le tissu</mark>'), 'présente chez la quasi-totalité des sujets de plus de 60 ans, symptomatiques ou non', '<mark>présente chez la quasi-totalité des sujets de plus de 60 ans, symptomatiques ou non</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qui reste utilisable' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'il suit le comportement de la douleur', '<mark>il suit le comportement de la douleur</mark>'), 'par paliers, une fois la douleur calmée, plutôt que de l’interdire durablement', '<mark>par paliers, une fois la douleur calmée, plutôt que de l’interdire durablement</mark>'), 'après 60 ans', 'après <span class="chiffre">60 ans</span>')
   WHERE chapter_id = v_ch AND title = 'Ce qu’on fait' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'doit d’abord faire penser à une sténose', '<mark>doit d’abord faire penser à une sténose</mark>'), 'le test d’hyperextension unipodale ne suffira pas à l’écarter', '<span class="alerte">le test d’hyperextension unipodale ne suffira pas à l’écarter</span>')
   WHERE chapter_id = v_ch AND title = 'Le différentiel à ne pas manquer' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'n’a apporté aucune amélioration cliniquement pertinente', '<mark>n’a apporté aucune amélioration cliniquement pertinente</mark>'), 'C’est un avis à demander, pas une promesse à faire', '<mark>C’est un avis à demander, pas une promesse à faire</mark>')
   WHERE chapter_id = v_ch AND title = 'Quand adresser' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

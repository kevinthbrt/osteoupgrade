-- Huitième chapitre mis en scène : « L'anamnèse lombaire structurée » (slug
-- anamnese). Voir docs/PARCOURS_ANIMES.md.
--
-- Le chapitre n'avait aucune activité. Un personnage par section ; ouverture
-- « Ça descend dans la jambe » (faire montrer plutôt qu'écouter) ; un tri
-- « Dans quel temps ? » des questions dans la trame en six temps ; un « Que
-- dites-vous ? » avec Thomas sur la question du réveil nocturne ; une
-- histoire à choix « Ce qu'il croit » sur la question des représentations ;
-- un QCM final sur ce que l'anamnèse doit avoir produit. Mise en évidence du
-- texte, avec vérification que le texte lu ne change pas. L'ouverture
-- passera sur le plan ch8-ouverture quand il sera livré. Rejouable.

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
   WHERE m.slug = 'lombaire' AND c.slug = 'anamnese';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre anamnese absent';
  END IF;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('La trame en six temps', 'osteo', 'debout',
       'Six temps, toujours dans le même ordre : rien n’est oublié, et le tri se fait en chemin.'),
      ('Les formulations qui changent les réponses', 'osteo', 'sourire',
       '« Montrez-moi avec votre main jusqu’où ça va » : beaucoup de « sciatiques » s’arrêtent à la fesse.'),
      ('La question sur les représentations', 'dupont', 'inquiet',
       'On m’a dit que j’avais le dos d’un homme de 80 ans… J’ai peur de finir en fauteuil.'),
      ('Ce que l’anamnèse doit avoir produit', 'scientifique', 'presente',
       'Une catégorie, une ou deux hypothèses, un risque. Sans cela, l’examen ne fait qu’interpréter du bruit.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 4 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 4', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Ça descend dans la jambe', 'Dans quel temps ?', 'Ça me réveille la nuit', 'Ce qu’il croit', 'En sortant de l’interrogatoire');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Ça descend dans la jambe', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "dupont", "expression": "douleur", "texte": "J’ai une sciatique, ça descend dans la jambe."},
     {"personnage": "osteo", "expression": "sourire", "texte": "Montrez-moi avec votre main jusqu’où ça va, au plus loin."},
     {"personnage": "dupont", "expression": "raconte", "texte": "Là. Dans la fesse, et un peu en haut de la cuisse."},
     {"personnage": "osteo", "expression": "attention", "texte": "Ça s’arrête au-dessus du genou ? Alors ce n’est pas la même histoire. On reprend depuis le début, dans l’ordre."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'tri_drapeaux', 'Dans quel temps ?',
   'Sept questions de votre interrogatoire. À quel temps de la trame appartient chacune ?',
   $j${"niveaux": ["Motif et histoire", "Topographie", "Comportement", "Tri de sécurité", "Retentissement", "Représentations"], "items": [
     {"label": "« Comment est-ce que ça a commencé ? Il s’est passé quelque chose ce jour-là ? »", "niveau": "Motif et histoire",
      "feedback": "Le mode de début ouvre les hypothèses : un faux mouvement en charge, une installation progressive et un réveil sans raison ne racontent pas la même chose."},
     {"label": "« Montrez-moi avec votre main jusqu’où ça va, au plus loin. »", "niveau": "Topographie",
      "feedback": "Faire montrer plutôt qu’écouter : la limite distale décide souvent entre douleur référée et radiculaire."},
     {"label": "« Qu’est-ce qui vous soulage ? »", "niveau": "Comportement",
      "feedback": "La question la plus rentable de l’interrogatoire. L’absence totale de facteur soulageant est un signal fort."},
     {"label": "« Avez-vous déjà été soigné pour un cancer ? »", "niveau": "Tri de sécurité",
      "feedback": "L’antécédent de cancer est le seul drapeau rouge dont la valeur isolée est établie : il se demande toujours."},
     {"label": "« Depuis que vous avez mal, avez-vous remarqué un changement quand vous urinez ? »", "niveau": "Tri de sécurité",
      "feedback": "Les questions de queue de cheval sont systématiques dès qu’il y a une radiculalgie."},
     {"label": "« Qu’est-ce que vous n’arrivez plus à faire, au travail ou à la maison ? »", "niveau": "Retentissement",
      "feedback": "C’est ce qui fixe les objectifs du traitement, et c’est aussi la mesure du résultat."},
     {"label": "« À votre avis, qu’est-ce qui se passe dans votre dos ? »", "niveau": "Représentations",
      "feedback": "Trente secondes pour faire apparaître ce qui va freiner la récupération, et ce qu’il faudra corriger dans vos explications."}
   ]}$j$::jsonb,
   'L’ordre n’est pas une formalité : en suivant la trame, le tri se construit au fil des réponses et rien d’essentiel n’est oublié.',
   1, 0),

  (v_ch, 'que_dire', 'Ça me réveille la nuit',
   'Thomas vient de vous dire que sa douleur le réveille la nuit. Quelle question posez-vous ensuite ?',
   $j${"decor": "cabinet", "personnage": "thomas", "expression": "raconte",
     "question": "Oui, ça me réveille la nuit, souvent.",
     "options": [
       {"label": "D’accord, c’est noté. Passons à la suite.", "correct": false, "expression": "neutre",
        "reaction": "Ah… d’accord.",
        "feedback": "Le réveil nocturne, tel quel, ne distingue rien : la moitié des lombalgiques communs se réveillent en se retournant. Sans relance, vous passez à côté du rythme."},
       {"label": "Quand vous vous réveillez, c’est parce que vous avez bougé, ou la douleur vous réveille toute seule ? Et une fois réveillé, vous retrouvez une position confortable ?", "correct": true, "expression": "reflechit",
        "reaction": "Elle me réveille toute seule, vers quatre heures. Et la seule chose qui marche, c’est de me lever et de marcher.",
        "feedback": "La relance sépare le réveil positionnel, banal, du réveil spontané non soulagé par la position. Ici, elle fait apparaître un rythme inflammatoire."},
       {"label": "Vous dormez sur quel genre de matelas ?", "correct": false, "expression": "reflechit",
        "reaction": "Euh… un matelas normal, je crois. Ferme ?",
        "feedback": "La question détourne vers une cause supposée au lieu de caractériser la douleur. Elle n’apprend rien sur son comportement."}
     ]}$j$::jsonb,
   NULL, 2, 2),

  (v_ch, 'scene', 'Ce qu’il croit',
   'Vous avez fini l’histoire, la topographie, le comportement et le tri de sécurité de M. Dupont. Que faites-vous avant de l’examiner ?',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "dupont", "expression": "neutre", "texte": "Voilà, je crois que je vous ai tout dit."},
         {"personnage": "osteo", "expression": "attention", "texte": "Presque. Une dernière chose avant de vous examiner…"}
       ],
       "choix": [
         {"label": "Rien de plus : on passe directement à l’examen.", "vers": "examen"},
         {"label": "À votre avis, qu’est-ce qui se passe dans votre dos ?", "vers": "ouverte"},
         {"label": "Vous n’avez pas peur de quelque chose, j’espère ?", "vers": "fermee"}
       ]
     },
     "examen": {
       "repliques": [
         {"personnage": "osteo", "expression": "sourire", "texte": "Très bien, installez-vous, on va regarder tout ça."},
         {"personnage": "dupont", "expression": "inquiet", "texte": "D’accord…"}
       ],
       "fin": {"ton": "moyen", "titre": "Ce qui va freiner la récupération reste caché",
               "texte": "L’examen sera peut-être juste, mais vous ignorez ce que M. Dupont croit et craint. C’est pourtant ce qui prédit le mieux son évolution, et ce que vos explications de fin de séance devront corriger."}
     },
     "ouverte": {
       "repliques": [
         {"personnage": "dupont", "expression": "inquiet", "texte": "On m’a dit à la radio que j’avais le dos d’un homme de 80 ans. Et mon père s’est fait opérer, il a fini plus mal qu’avant. J’ai peur de finir comme lui."},
         {"personnage": "osteo", "expression": "debout", "texte": "Merci de me le dire. C’est important, et on en reparlera tout à l’heure, quand je vous expliquerai ce que j’ai trouvé."}
       ],
       "fin": {"ton": "bien", "titre": "Trente secondes qui changent la suite",
               "texte": "La question ouverte fait apparaître la croyance (« dos usé »), la peur (« finir en fauteuil ») et son origine (le père opéré). Vous savez exactement ce qu’il faudra corriger en fin de séance."}
     },
     "fermee": {
       "repliques": [
         {"personnage": "dupont", "expression": "neutre", "texte": "Non, non, ça va."},
         {"personnage": "osteo", "expression": "sourire", "texte": "Parfait, alors on passe à l’examen."}
       ],
       "fin": {"ton": "moyen", "titre": "Une question fermée, une porte fermée",
               "texte": "Formulée ainsi, la question appelle un « non » rassurant. Le patient n’ose pas dire sa peur. La question ouverte, sur ce qu’il pense qu’il se passe, la fait apparaître sans qu’il ait à l’avouer."}
     }
   }}$j$::jsonb,
   NULL, 3, 3),

  (v_ch, 'qcm', 'En sortant de l’interrogatoire',
   'Votre anamnèse est terminée. Qu’est-ce qu’elle doit avoir produit avant que vous commenciez l’examen ? Plusieurs réponses possibles.',
   $j${"options": [
     {"label": "Une catégorie de tri : spécifique, radiculaire ou non spécifique", "correct": true,
      "feedback": "Oui : c’est la première chose que l’interrogatoire doit trancher."},
     {"label": "Une ou deux hypothèses de tableau clinique à tester", "correct": true,
      "feedback": "Oui : l’examen sert ensuite à les confirmer ou à les infirmer."},
     {"label": "Une estimation du risque de chronicisation", "correct": true,
      "feedback": "Oui : elle oriente le discours et l’intensité de la prise en charge dès la première séance."},
     {"label": "Le niveau vertébral exact en cause", "correct": false,
      "feedback": "Non : l’interrogatoire ne le permet pas, et pour la plupart des patients cela ne change rien au traitement."},
     {"label": "La liste complète des tests à faire, pour n’en oublier aucun", "correct": false,
      "feedback": "Non : dérouler une batterie de tests sans hypothèse, c’est interpréter du bruit. On choisit les tests qui répondent aux hypothèses."}
   ], "multiple": true}$j$::jsonb,
   'Si vous entrez dans l’examen sans hypothèse, vous allez dérouler une batterie de tests et interpréter le bruit.',
   4, 4);

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(replace(body_html, 'ces trois récits n’ouvrent pas les mêmes hypothèses', '<mark>ces trois récits n’ouvrent pas les mêmes hypothèses</mark>'), 'Faire montrer, ne pas se contenter d’écouter', '<mark>Faire montrer, ne pas se contenter d’écouter</mark>'), 'C’est ici que se joue le tri mécanique contre non mécanique et mécanique contre inflammatoire', '<mark>C’est ici que se joue le tri mécanique contre non mécanique et mécanique contre inflammatoire</mark>'), 'systématiques dès qu’il y a une radiculalgie', '<mark>systématiques dès qu’il y a une radiculalgie</mark>')
   WHERE chapter_id = v_ch AND title = 'La trame en six temps' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'montrez-moi avec votre main jusqu’où ça va, au plus loin', '<mark>montrez-moi avec votre main jusqu’où ça va, au plus loin</mark>'), 'la question la plus rentable de l’interrogatoire', '<mark>la question la plus rentable de l’interrogatoire</mark>'), 'L’absence totale de facteur soulageant est un signal fort.', '<span class="alerte">L’absence totale de facteur soulageant est un signal fort.</span>')
   WHERE chapter_id = v_ch AND title = 'Les formulations qui changent les réponses' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'trente secondes', '<span class="chiffre">trente secondes</span>'), 'Ces phrases prédisent l’évolution mieux que l’examen physique', '<mark>Ces phrases prédisent l’évolution mieux que l’examen physique</mark>')
   WHERE chapter_id = v_ch AND title = 'La question sur les représentations' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'trois éléments doivent être posés', '<strong>trois éléments doivent être posés</strong>'), 'L’examen physique qui suit ne sert qu’à confirmer ou à infirmer.', '<mark>L’examen physique qui suit ne sert qu’à confirmer ou à infirmer.</mark>'), 'Si vous entrez dans l’examen sans hypothèse, vous allez dérouler une batterie de tests et interpréter le bruit.', '<span class="alerte">Si vous entrez dans l’examen sans hypothèse, vous allez dérouler une batterie de tests et interpréter le bruit.</span>')
   WHERE chapter_id = v_ch AND title = 'Ce que l’anamnèse doit avoir produit' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

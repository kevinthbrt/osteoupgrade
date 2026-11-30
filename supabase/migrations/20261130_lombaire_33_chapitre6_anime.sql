-- Sixième chapitre mis en scène : « Quand la douleur lombaire ne vient pas du
-- dos » (slug douleurs-viscerales-vasculaires). Voir docs/PARCOURS_ANIMES.md.
--
-- Le chapitre n'avait aucune activité. Un personnage par section ; ouverture
-- « Rien ne bouge » (la guide teste M. Dupont, rien ne modifie la douleur) ;
-- un tri « Ça bouge ou pas ? » sur le comportement de la douleur ; une
-- histoire à choix « Une masse qui bat » (anévrisme découvert à la
-- palpation) ; un tri final « D'où vient la douleur ? » par organe. Mise en
-- évidence du texte, avec vérification que le texte lu ne change pas.
-- L'ouverture passera sur le plan ch6-ouverture quand il sera livré.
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
   WHERE m.slug = 'lombaire' AND c.slug = 'douleurs-viscerales-vasculaires';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre douleurs-viscerales-vasculaires absent';
  END IF;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Le critère qui trie : le comportement de la douleur', 'osteo', 'attention',
       'Si rien de ce que je fais ne change la douleur, même un instant, je cherche ailleurs.'),
      ('Aorte abdominale', 'scientifique', 'presente',
       'Plus de 65 ans, du tabac, une masse qui bat sous la main : on ne touche plus au ventre.'),
      ('Appareil urinaire', 'dupont', 'douleur',
       'Je ne tiens pas en place ! Couché, debout, assis, rien ne me soulage !'),
      ('Digestif et gynécologique', 'osteo', 'debout',
       'Une douleur qui suit les repas ou les règles : ce n’est pas le rachis qui la commande.'),
      ('Vasculaire des membres inférieurs', 'dupont', 'raconte',
       'Au bout de deux cents mètres, mes mollets brûlent. Je m’arrête une minute, debout, et ça repart.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 5 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 5', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Rien ne bouge', 'Ça bouge ou pas ?', 'Une masse qui bat', 'D’où vient la douleur ?');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Rien ne bouge', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "osteo", "expression": "debout", "texte": "Penchez-vous en avant… Et en arrière ? La douleur change ?"},
     {"personnage": "dupont", "expression": "reflechit", "texte": "Non. Pareil."},
     {"personnage": "osteo", "expression": "attention", "texte": "Et allongé, quand j’appuie ici, ou quand vous vous tournez ?"},
     {"personnage": "dupont", "expression": "inquiet", "texte": "Toujours pareil. Elle est là, tout le temps, quoi que je fasse."},
     {"personnage": "osteo", "expression": "attention", "texte": "Rien ne la modifie… Alors ce n’est peut-être pas votre dos qui parle."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'tri_drapeaux', 'Ça bouge ou pas ?',
   'Six douleurs lombaires. Pour chacune, le comportement oriente-t-il vers le rachis, ou faut-il chercher ailleurs ?',
   $j${"niveaux": ["Rachis probable", "Chercher ailleurs"], "items": [
     {"label": "Pire assis, soulagée en marchant, reproduite par la flexion en consultation.", "niveau": "Rachis probable",
      "feedback": "Modifiable par la position et reproduite par le mouvement : le comportement d’une douleur musculosquelettique."},
     {"label": "Permanente, identique couché, debout ou assis, et que rien ne modifie à l’examen.", "niveau": "Chercher ailleurs",
      "feedback": "Une douleur que rien ne change, même transitoirement, ne se comporte pas comme une douleur du rachis."},
     {"label": "Survient par vagues, sans lien avec ce que fait le patient, et l’examen du dos est pauvre.", "niveau": "Chercher ailleurs",
      "feedback": "Évolution par vagues indépendantes de l’activité et examen dissocié de la plainte : le profil d’une douleur viscérale projetée."},
     {"label": "Soulagée en se couchant sur le côté, réveillée en se retournant, diminuée après le dérouillage.", "niveau": "Rachis probable",
      "feedback": "La position et le mouvement la font varier : c’est une douleur mécanique, même si elle réveille la nuit."},
     {"label": "Le patient ne tient pas en place et cherche sans succès une position qui le soulage.", "niveau": "Chercher ailleurs",
      "feedback": "L’agitation sans position antalgique est typique de la colique néphrétique. Le lombalgique mécanique, lui, se fige."},
     {"label": "Augmente en portant une charge, diminue après quelques mouvements d’extension répétés.", "niveau": "Rachis probable",
      "feedback": "Sensible à la charge et modifiée par des mouvements répétés : le rachis est en cause."}
   ]}$j$::jsonb,
   'Le critère qui trie n’est pas la localisation, c’est le comportement : une douleur que vous pouvez faire varier en consultation vient très probablement du rachis.',
   1, 0),

  (v_ch, 'scene', 'Une masse qui bat',
   'M. Dupont, 72 ans, consulte pour une douleur lombaire sourde et permanente. À la palpation de l’abdomen, vous sentez quelque chose.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "dupont", "expression": "raconte", "texte": "J’ai fumé un paquet par jour pendant quarante ans. Et j’ai de la tension, mais je la soigne."},
         {"personnage": "osteo", "expression": "attention", "texte": "Sous ma main, au-dessus du nombril, je sens une masse qui bat, et qui s’élargit à chaque battement."},
         {"personnage": "dupont", "expression": "inquiet", "texte": "C’est quoi, ce qui bat ?"}
       ],
       "choix": [
         {"label": "J’enchaîne avec mes techniques abdominales, puis une traction lombaire pour soulager le dos.", "vers": "techniques"},
         {"label": "J’arrête toute manœuvre sur le ventre et toute traction, et je demande un avis médical rapide avec une échographie.", "vers": "avis"},
         {"label": "J’appelle le 15 immédiatement.", "vers": "samu"}
       ]
     },
     "techniques": {
       "repliques": [
         {"personnage": "osteo", "expression": "sourire", "texte": "Détendez-vous, on va relâcher tout ça."},
         {"personnage": "dupont", "expression": "douleur", "texte": "Aïe… ça tire, là, au fond du ventre."}
       ],
       "fin": {"ton": "mal", "titre": "Les seules manœuvres interdites",
               "texte": "Une masse abdominale battante et expansive chez un homme âgé et tabagique, c’est un anévrisme de l’aorte jusqu’à preuve du contraire. Toute manœuvre abdominale et toute traction sont à proscrire."}
     },
     "avis": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Ce que je sens peut être une dilatation de l’aorte, la grosse artère du ventre. Je ne vais plus appuyer dessus, et je veux qu’un médecin vous voie très vite, avec une échographie."},
         {"personnage": "dupont", "expression": "reflechit", "texte": "Et si la douleur devient brutale ?"},
         {"personnage": "osteo", "expression": "attention", "texte": "Douleur brutale, malaise, sueurs : vous appelez le 15 tout de suite. Je l’écris sur le courrier pour votre médecin, et sur ce papier pour vous."}
       ],
       "fin": {"ton": "bien", "titre": "Avis rapide, et le filet de sécurité",
               "texte": "Anévrisme probable, non compliqué : abstention de toute manœuvre abdominale ou de traction, avis médical rapide, et consignes claires en cas de fissuration (douleur brutale, malaise)."}
     },
     "samu": {
       "repliques": [
         {"personnage": "osteo", "expression": "attention", "texte": "Ne bougez pas, j’appelle le SAMU."},
         {"personnage": "dupont", "expression": "inquiet", "texte": "Le SAMU ? Mais j’ai mal comme d’habitude, pas plus…"}
       ],
       "fin": {"ton": "moyen", "titre": "Un cran trop haut",
               "texte": "Sans douleur brutale ni malaise, un anévrisme non rompu relève d’un avis médical rapide, pas du SAMU. Le 15 s’impose si la douleur devient brutale et intense, avec malaise ou signes de choc."}
     }
   }}$j$::jsonb,
   NULL, 2, 1),

  (v_ch, 'tri_drapeaux', 'D’où vient la douleur ?',
   'Six patients consultent pour « mal au dos ». Rattachez chacun à l’organe le plus probable.',
   $j${"niveaux": ["Aorte", "Rein et voies urinaires", "Digestif", "Gynécologique", "Artères des jambes"], "items": [
     {"label": "Homme de 72 ans, ancien gros fumeur, douleur lombaire profonde et permanente, masse abdominale battante.", "niveau": "Aorte",
      "feedback": "Terrain athéromateux, douleur permanente, masse battante et expansive : anévrisme de l’aorte abdominale."},
     {"label": "Douleur lombaire droite brutale, en broiement, qui descend vers l’aine ; il ne tient pas en place.", "niveau": "Rein et voies urinaires",
      "feedback": "Début brutal, irradiation vers l’aine et les organes génitaux, agitation : colique néphrétique."},
     {"label": "Douleur au creux de l’estomac qui transperce jusqu’au dos, soulagée penchée en avant, gros consommateur d’alcool.", "niveau": "Digestif",
      "feedback": "Douleur épigastrique transfixiante, calmée par l’antéflexion, terrain alcoolique : pancréatite."},
     {"label": "Femme de 32 ans, douleur lombo-sacrée qui revient chaque mois, pire pendant les règles, douleurs pendant les rapports.", "niveau": "Gynécologique",
      "feedback": "Douleur cyclique, aggravée par les règles, dyspareunie profonde : endométriose, dont le diagnostic est encore trop souvent retardé."},
     {"label": "Douleur du mollet et de la fesse après trois cents mètres de marche, qui cède en une minute debout, à l’arrêt.", "niveau": "Artères des jambes",
      "feedback": "Distance reproductible, soulagement debout sans avoir à s’asseoir ni à se pencher : claudication artérielle. Palpez les pouls."},
     {"label": "Fièvre, frissons, brûlures en urinant, douleur vive quand on tapote la fosse lombaire.", "niveau": "Rein et voies urinaires",
      "feedback": "Fièvre, signes urinaires, douleur à l’ébranlement : pyélonéphrite, une urgence infectieuse."}
   ]}$j$::jsonb,
   'Chacun de ces tableaux a une signature : un terrain, un mode de début, un comportement de la douleur. Aucun ne se reconnaît à la localisation seule.',
   3, 4);

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'Une douleur d’origine musculosquelettique est modifiable.', '<strong>Une douleur d’origine musculosquelettique est modifiable.</strong>'), 'si rien de ce que vous faites en consultation ne modifie la douleur, même transitoirement, cherchez ailleurs', '<mark>si rien de ce que vous faites en consultation ne modifie la douleur, même transitoirement, cherchez ailleurs</mark>')
   WHERE chapter_id = v_ch AND title = 'Le critère qui trie : le comportement de la douleur' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'plus de 65 ans', '<span class="chiffre">plus de 65 ans</span>'), 'une masse abdominale battante et expansive', '<mark>une masse abdominale battante et expansive</mark>'), 'c’est une urgence vitale immédiate', '<span class="alerte">c’est une urgence vitale immédiate</span>')
   WHERE chapter_id = v_ch AND title = 'Aorte abdominale' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'le patient ne trouve aucune position antalgique et ne tient pas en place', '<mark>le patient ne trouve aucune position antalgique et ne tient pas en place</mark>'), 'C’est une urgence infectieuse', '<span class="alerte">C’est une urgence infectieuse</span>')
   WHERE chapter_id = v_ch AND title = 'Appareil urinaire' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'calmée par l’antéflexion', '<mark>calmée par l’antéflexion</mark>'), 'une douleur lombo-pelvienne cyclique, aggravée en période menstruelle, avec dyspareunie profonde', '<mark>une douleur lombo-pelvienne cyclique, aggravée en période menstruelle, avec dyspareunie profonde</mark>')
   WHERE chapter_id = v_ch AND title = 'Digestif et gynécologique' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'cédant en quelques minutes à l’arrêt debout, sans besoin de s’asseoir ni de se pencher', '<mark>cédant en quelques minutes à l’arrêt debout, sans besoin de s’asseoir ni de se pencher</mark>'), 'L’examen des pouls périphériques', '<strong>L’examen des pouls périphériques</strong>')
   WHERE chapter_id = v_ch AND title = 'Vasculaire des membres inférieurs' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

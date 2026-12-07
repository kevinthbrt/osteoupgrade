-- Vingt-septième chapitre mis en scène : « Exercice, McKenzie et contrôle
-- moteur » (slug exercice-mckenzie), partie « Traiter ». Voir
-- docs/PARCOURS_ANIMES.md.
--
-- Le chapitre n'avait aucune activité. Un personnage par section ;
-- ouverture « Lequel je choisis ? » avec Thomas ; histoire à choix « La
-- bonne direction » avec Mme Martin ; QCM « Pour qui le gainage ? » ;
-- « Que dites-vous ? » « Douze exercices » avec M. Dupont ; vrai-faux « La
-- douleur autorisée ». Visuels : la démarche McKenzie en frise, extension et
-- flexion comparées, la progression du contrôle moteur en frise, la
-- prescription et la règle de douleur à cocher.
--
-- Pas d'erreur de fond relevée, points clés inchangés. Mise en évidence du
-- texte, avec vérification que le texte lu ne change pas. Rejouable.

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
   WHERE m.slug = 'lombaire' AND c.slug = 'exercice-mckenzie';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre exercice-mckenzie absent';
  END IF;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Ce que les comparaisons montrent', 'thomas', 'raconte',
       'Pilates, yoga, musculation : lequel est le meilleur pour le dos ?'),
      ('La méthode McKenzie en pratique', 'martin', 'soulage',
       'Allongée sur le ventre, je pousse sur les bras… et la douleur remonte vers le dos.'),
      ('Le contrôle moteur, pour qui', 'lea', 'raconte',
       'Je suis très souple. Mais parfois, j’ai l’impression que mon dos ne tient pas.'),
      ('Le dosage, la partie qu’on rate', 'dupont', 'reflechit',
       'Vous m’aviez donné douze exercices. J’en fais… deux.'),
      ('Ce qu’on dit sur la douleur pendant l’exercice', 'osteo', 'attention',
       'Un peu mal pendant, revenu à la normale en moins d’une heure : c’est autorisé.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 5 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 5', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Lequel je choisis ?', 'La bonne direction', 'Pour qui le gainage ?', 'Douze exercices', 'La douleur autorisée');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Lequel je choisis ?', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "thomas", "expression": "raconte", "texte": "Mon collègue jure par le Pilates, ma sœur par le yoga, et le coach de la salle par la musculation. Lequel est le meilleur pour le dos ?"},
     {"personnage": "osteo", "expression": "sourire", "texte": "Quand on les compare, aucun ne bat nettement les autres. Bouger fait mieux que ne rien faire, ça, c’est sûr."},
     {"personnage": "thomas", "expression": "reflechit", "texte": "Alors je prends lequel ?"},
     {"personnage": "osteo", "expression": "attention", "texte": "Celui que vous ferez encore dans trois mois. Qu’est-ce que vous aimez, et qu’est-ce que vous pouvez caser dans vos semaines ?"},
     {"personnage": "thomas", "expression": "raconte", "texte": "J’aime courir. Les salles de sport, je n’ai jamais tenu plus d’un mois."},
     {"personnage": "osteo", "expression": "sourire", "texte": "Alors on part de la course. La meilleure modalité, c’est celle que vous ferez."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'scene', 'La bonne direction',
   'Mme Martin, lombalgie avec douleur dans la fesse. Aux mouvements répétés, l’extension centralise sa douleur ; la flexion la fait descendre.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "martin", "expression": "reflechit", "texte": "Quand je pousse sur les bras, la douleur quitte la fesse. Alors, qu’est-ce que je fais à la maison ?"}
       ],
       "choix": [
         {"label": "Un programme classique d’étirements, genoux-poitrine et enroulements du dos.", "vers": "flexion"},
         {"label": "Le même mouvement : dix press-up toutes les deux heures, une extension debout avant et après les moments penchés, et on corrige votre position assise. On réévalue à la prochaine séance.", "vers": "extension"},
         {"label": "Un programme général de gainage, le même pour tout le monde.", "vers": "standard"}
       ]
     },
     "flexion": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Ramenez bien les genoux contre la poitrine, dix fois."},
         {"personnage": "martin", "expression": "douleur", "texte": "Aïe… Ça redescend dans la fesse."}
       ],
       "fin": {"ton": "mal", "titre": "La direction opposée",
               "texte": "Les patients traités dans la direction opposée à leur préférence directionnelle s’améliorent moins. Chez elle, la flexion fait descendre la douleur."}
     },
     "extension": {
       "repliques": [
         {"personnage": "osteo", "expression": "sourire", "texte": "Ce qui a fait remonter la douleur ici, vous allez le refaire chez vous, souvent."},
         {"personnage": "martin", "expression": "soulage", "texte": "Et la flexion, je n’y ai plus droit ?"},
         {"personnage": "osteo", "expression": "attention", "texte": "Si : on la reprendra progressivement, une fois que la douleur restera centrale."}
       ],
       "fin": {"ton": "bien", "titre": "Prescrire dans la direction qui centralise",
               "texte": "Évaluer par mouvements répétés, prescrire dans la direction qui centralise, réévaluer à chaque séance : c’est la démarche McKenzie, et elle fait mieux qu’un programme standard chez ces patients."}
     },
     "standard": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Voici la fiche de gainage, trois fois par semaine."},
         {"personnage": "martin", "expression": "reflechit", "texte": "Et le mouvement qui m’a soulagée tout à l’heure ?"}
       ],
       "fin": {"ton": "moyen", "titre": "Une information perdue",
               "texte": "Bouger vaut mieux que rien, mais chez un patient qui présente une préférence directionnelle, la prescrire fait mieux qu’un programme standard."}
     }
   }}$j$::jsonb,
   NULL, 1, 1),

  (v_ch, 'qcm', 'Pour qui le gainage ?',
   'Selon la règle de Hicks, quels éléments désignent un patient chez qui le travail de contrôle moteur a le plus de chances de produire un effet ?',
   $j${"multiple": true, "options": [
     {"label": "Un sujet jeune", "correct": true, "feedback": "Oui, c’est l’un des éléments de la règle de Hicks."},
     {"label": "Une hyperlaxité", "correct": true, "feedback": "Oui."},
     {"label": "Des mouvements aberrants", "correct": true, "feedback": "Oui."},
     {"label": "Un test d’instabilité positif", "correct": true, "feedback": "Oui."},
     {"label": "Une douleur qui centralise en extension répétée", "correct": false, "feedback": "Non : c’est l’indication d’un programme directionnel."},
     {"label": "Une sténose chez un patient âgé", "correct": false, "feedback": "Non : la sténose appelle plutôt la flexion et l’endurance de marche."}
   ]}$j$::jsonb,
   'La stabilisation ne bat pas un exercice actif bien conduit en général : la question n’est pas « faut-il du gainage ? », mais « pour qui ? ».',
   2, 2),

  (v_ch, 'que_dire', 'Douze exercices',
   'M. Dupont revient après trois semaines. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "dupont", "expression": "reflechit",
     "question": "Vous m’aviez donné douze exercices. J’en fais deux, quand j’y pense. Je suis un mauvais élève ?",
     "options": [
       {"label": "Il faut faire les douze, sinon ça ne marchera pas.", "correct": false, "expression": "inquiet",
        "reaction": "Douze… Je n’y arriverai jamais.",
        "feedback": "Au-delà de trois exercices, l’observance chute. Et l’effet dépend de ce qui est réalisé, pas de ce qui est prescrit."},
       {"label": "Non, c’était trop. On en garde deux ou trois, avec une fréquence précise, une durée, quand s’arrêter et quand progresser. Et vous me les montrez avant de partir.", "correct": true, "expression": "soulage",
        "reaction": "Deux ou trois, ça, je peux le tenir.",
        "feedback": "Le format utilisable : deux à trois exercices, une fréquence chiffrée, une durée, un critère d’arrêt, un critère de progression, et une démonstration refaite devant vous."},
       {"label": "Ce n’est pas grave, faites-les régulièrement, quand vous pouvez.", "correct": false, "expression": "reflechit",
        "reaction": "Régulièrement… c’est-à-dire ?",
        "feedback": "« Faites-le régulièrement » n’est pas une prescription : il faut une fréquence chiffrée."}
     ]}$j$::jsonb,
   NULL, 3, 3),

  (v_ch, 'vrai_faux', 'La douleur autorisée',
   'Vrai ou faux ? La douleur pendant l’exercice.',
   $j${"statements": [
     {"label": "Une douleur modérée pendant l’exercice, revenue à son niveau de départ en moins d’une heure, est acceptable.", "correct": true,
      "feedback": "Vrai, à condition qu’elle ne s’aggrave pas d’un jour sur l’autre."},
     {"label": "Toute douleur pendant l’exercice signe un dégât : il faut arrêter.", "correct": false,
      "feedback": "Faux : c’est l’interprétation qu’on évite en donnant la règle explicitement au patient."},
     {"label": "Une douleur qui augmente d’un jour sur l’autre reste dans la règle si elle est modérée.", "correct": false,
      "feedback": "Faux : la règle exige qu’elle ne s’aggrave pas d’un jour sur l’autre."},
     {"label": "Les programmes en douleur autorisée font au moins aussi bien que ceux qui évitent toute douleur.", "correct": true,
      "feedback": "Vrai, avec un bénéfice à court terme sur l’incapacité."}
   ]}$j$::jsonb,
   NULL, 4, 4);

  -- Visuels interactifs.
  UPDATE public.region_chapter_sections
     SET visuels = $j$[
       {"type":"frise","paragraphe":0,"titre":"La démarche, plus que l’extension","etapes":[
         {"titre":"Évaluer","texte":"Par mouvements répétés."},
         {"titre":"Classer","texte":"Selon la réponse."},
         {"titre":"Prescrire","texte":"Dans la direction qui centralise.","accent":true},
         {"titre":"Réévaluer","texte":"À chaque séance."}
       ]},
       {"type":"comparatif","paragraphe":1,"jusqua":2,"remplace":true,"titre":"Selon la direction qui centralise",
        "colonnes":["Centralise en extension","Centralise en flexion"],
        "lignes":[
          {"critere":"L’exercice","a":"Press-up en procubitus, dix répétitions toutes les deux heures","b":"Flexion répétée en décubitus, genoux-poitrine"},
          {"critere":"Au quotidien","a":"Extension debout avant et après les activités en flexion, correction de la position assise","b":"Aménagement de la marche"}
        ],
        "pied":"En extension, la flexion se reprend progressivement une fois la centralisation stable. Le patient qui centralise en flexion est souvent plus âgé ou sténosé."}
     ]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'La méthode McKenzie en pratique';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « McKenzie » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"frise","paragraphe":1,"remplace":true,"titre":"La progression du contrôle moteur","etapes":[
       {"titre":"Contrôle segmentaire","texte":"En décubitus."},
       {"titre":"Positions statiques en neutre","texte":"Planche modifiée, gainage latéral."},
       {"titre":"Dissociation tronc-membres","texte":"Dead bug, bird-dog."},
       {"titre":"Résistance à la rotation","texte":"Pallof press."},
       {"titre":"Mouvement fonctionnel chargé","texte":"Hip hinge, port de charge.","accent":true}
     ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Le contrôle moteur, pour qui';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Contrôle moteur » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"compteur","paragraphe":1,"remplace":true,"titre":"Votre prescription est-elle utilisable ?",
       "intro":"Cochez ce que contient la prescription que vous venez de faire.",
       "items":[
         {"label":"Deux à trois exercices, pas plus"},
         {"label":"Une fréquence chiffrée"},
         {"label":"Une durée"},
         {"label":"Un critère d’arrêt"},
         {"label":"Un critère de progression"},
         {"label":"Une démonstration refaite par le patient devant vous avant qu’il parte"}
       ],
       "paliers":[
         {"min":0,"ton":"attention","texte":"Pas encore le format utilisable : il faut les six."},
         {"min":6,"ton":"calme","texte":"Format utilisable : le patient sait quoi faire, combien, jusqu’où, et il l’a montré."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Le dosage, la partie qu’on rate';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Dosage » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"compteur","paragraphe":0,"titre":"Cette douleur est-elle acceptable ?",
       "intro":"Votre patient a eu mal pendant l’exercice. Cochez ce qui est vrai.",
       "items":[
         {"label":"La douleur est restée modérée"},
         {"label":"Elle est revenue à son niveau de départ en moins d’une heure"},
         {"label":"Elle ne s’aggrave pas d’un jour sur l’autre"}
       ],
       "paliers":[
         {"min":0,"ton":"attention","texte":"Il manque au moins une condition : cette douleur sort de la règle."},
         {"min":3,"ton":"calme","texte":"Les trois conditions sont réunies : la douleur est acceptable, le programme continue."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Ce qu’on dit sur la douleur pendant l’exercice';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Douleur » : % section(s)', v_n; END IF;

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'L’exercice bat l’absence d’exercice ; une modalité ne bat pas nettement l’autre.', '<mark>L’exercice bat l’absence d’exercice ; une modalité ne bat pas nettement l’autre.</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce que les comparaisons montrent' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'L’apport principal n’est pas l’extension, c’est la démarche', '<mark>L’apport principal n’est pas l’extension, c’est la démarche</mark>'), 'dix répétitions toutes les deux heures', '<span class="chiffre">dix répétitions toutes les deux heures</span>')
   WHERE chapter_id = v_ch AND title = 'La méthode McKenzie en pratique' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'cela déplace la question vers la sélection', '<mark>cela déplace la question vers la sélection</mark>')
   WHERE chapter_id = v_ch AND title = 'Le contrôle moteur, pour qui' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'au-delà de trois, l’observance chute', 'au-delà de <span class="chiffre">trois</span>, <mark>l’observance chute</mark>'), '« faites-le régulièrement » n’est pas une prescription', '<mark>« faites-le régulièrement » n’est pas une prescription</mark>')
   WHERE chapter_id = v_ch AND title = 'Le dosage, la partie qu’on rate' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'en moins d’une heure', 'en <span class="chiffre">moins d’une heure</span>'), 'Dire cette règle explicitement au patient change beaucoup', '<mark>Dire cette règle explicitement au patient change beaucoup</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qu’on dit sur la douleur pendant l’exercice' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

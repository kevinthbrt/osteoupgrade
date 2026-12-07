-- Vingt-neuvième chapitre mis en scène : « Éducation et adaptation au
-- profil » (slug education-matching), partie « Traiter ». Voir
-- docs/PARCOURS_ANIMES.md.
--
-- Le chapitre n'avait aucune activité. Un personnage par section ;
-- ouverture « Le dos fragile » avec M. Dupont ; tri « À dire ou à
-- supprimer ? » ; tri « Quoi faire ? » sur l'axe du tableau clinique ;
-- vrai-faux « RESTORE » ; « Que dites-vous ? » « Combien de séances ? »
-- avec Mme Martin. Visuels : les formulations de remplacement et le premier
-- axe en cartes, le niveau de risque en frise, la thérapie fonctionnelle
-- cognitive en cartes, le cadrage des séances en frise.
--
-- Correction : le point clé disait que certaines phrases « augmentent
-- mesurablement la peur et la demande de soins », ce que le texte n'avance
-- pas ; il reprend désormais ce que dit la section. Mise en évidence du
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
   WHERE m.slug = 'lombaire' AND c.slug = 'education-matching';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre education-matching absent';
  END IF;

  UPDATE public.region_chapters
     SET anime = true,
         key_points = jsonb_set(key_points, '{1}',
           to_jsonb('Certaines phrases courantes installent une représentation de fragilité que le patient répète pendant des années ; aucune n’est soutenue par les données.'::text))
   WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Ce que l’éducation change', 'scientifique', 'presente',
       'Expliquer la douleur aide surtout quand on fait bouger avec.'),
      ('Les phrases à supprimer', 'dupont', 'inquiet',
       'On m’a dit que j’avais le dos fragile. Depuis, je ne porte plus rien.'),
      ('Les formulations de remplacement', 'osteo', 'sourire',
       'Votre dos est sensibilisé en ce moment. Il n’est pas abîmé.'),
      ('Adapter au profil : deux axes', 'thomas', 'reflechit',
       'Et pour moi, c’est quoi le programme, et combien de temps ?'),
      ('La thérapie fonctionnelle cognitive', 'martin', 'soulage',
       'Je me penche sans bloquer ma respiration. Je ne pensais pas en être capable.'),
      ('Cadrer le nombre de séances dès le début', 'osteo', 'debout',
       'Voilà ce qu’on prévoit, et la date où l’on fera le point ensemble.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 6 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 6', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Le dos fragile', 'À dire ou à supprimer ?', 'Quoi faire ?', 'RESTORE', 'Combien de séances ?');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Le dos fragile', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "dupont", "expression": "inquiet", "texte": "On m’a dit que j’avais le dos fragile et un disque écrasé. Depuis, je ne porte plus mes courses."},
     {"personnage": "osteo", "expression": "attention", "texte": "Ces mots-là font peur, et ils ne sont pas justes. Votre dos est sensibilisé en ce moment : il réagit fort à des mouvements qu’il tolère d’habitude très bien."},
     {"personnage": "dupont", "expression": "reflechit", "texte": "Et mon disque écrasé, sur la radio ?"},
     {"personnage": "osteo", "expression": "sourire", "texte": "Ces images d’usure, presque tous les gens de votre âge en ont, même sans jamais avoir eu mal. C’est comme les rides : le signe que le dos a vécu, pas qu’il est abîmé."},
     {"personnage": "dupont", "expression": "raconte", "texte": "Alors je pourrais recommencer à porter mes courses ?"},
     {"personnage": "osteo", "expression": "debout", "texte": "Petit à petit, oui. Le dos aime le mouvement et la charge progressive. Vous ne pouvez pas l’abîmer en bougeant."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'tri_drapeaux', 'À dire ou à supprimer ?',
   'Huit phrases entendues au cabinet. Lesquelles garder ?',
   $j${"niveaux": ["À supprimer", "À dire"], "items": [
     {"label": "« Votre bassin est décalé. »", "niveau": "À supprimer",
      "feedback": "Une fragilité structurelle que rien ne soutient, et que le patient répétera pendant des années."},
     {"label": "« Votre dos est sensibilisé en ce moment, il réagit fort à des mouvements qu’il tolère habituellement très bien. »", "niveau": "À dire",
      "feedback": "Sur la nature du problème : une sensibilité du moment, pas un dommage."},
     {"label": "« Vous avez un dos de personne de 80 ans. »", "niveau": "À supprimer",
      "feedback": "Une représentation de fragilité irréversible, contredite par les données sur l’imagerie."},
     {"label": "« Ces images d’usure, c’est comme les rides : le signe que le dos a vécu, pas qu’il est abîmé. »", "niveau": "À dire",
      "feedback": "Sur l’imagerie : présentes chez la plupart des gens qui n’ont jamais eu mal."},
     {"label": "« Il ne faut plus jamais porter de cette façon. »", "niveau": "À supprimer",
      "feedback": "Un interdit définitif qui installe la peur du mouvement."},
     {"label": "« Le dos aime le mouvement et la charge progressive. Vous ne pouvez pas l’abîmer en bougeant. »", "niveau": "À dire",
      "feedback": "Sur le mouvement : exactement l’inverse de la fragilité."},
     {"label": "« Votre disque est écrasé. »", "niveau": "À supprimer",
      "feedback": "Une image de dégât irréversible, que rien ne soutient."},
     {"label": "« La grande majorité des épisodes comme le vôtre s’améliorent nettement en quelques semaines. »", "niveau": "À dire",
      "feedback": "Sur le pronostic : un délai, et ce que la prise en charge sert à faire."}
   ]}$j$::jsonb,
   'Chaque phrase à supprimer installe une fragilité structurelle irréversible ; chaque formulation de remplacement dit la même chose vraie, sans faire peur.',
   1, 2),

  (v_ch, 'tri_drapeaux', 'Quoi faire ?',
   'Le premier axe : le tableau clinique dit quoi faire. Six patients, quel programme ?',
   $j${"niveaux": ["Programme directionnel", "Flexion et endurance de marche", "Contrôle moteur", "Manipulation, avec exercice"], "items": [
     {"label": "Femme de 40 ans, douleur fessière qui centralise en extension répétée.", "niveau": "Programme directionnel",
      "feedback": "Centralisation en extension : programme directionnel."},
     {"label": "Homme de 72 ans, douleur des jambes à la marche, soulagée penché en avant.", "niveau": "Flexion et endurance de marche",
      "feedback": "Le tableau de la sténose : flexion et endurance de marche."},
     {"label": "Jeune femme hyperlaxe, mouvements aberrants au retour de flexion, test d’instabilité positif.", "niveau": "Contrôle moteur",
      "feedback": "Instabilité clinique : contrôle moteur."},
     {"label": "Homme de 30 ans, épisode de dix jours, pas de symptôme sous le genou, règle de Flynn favorable.", "niveau": "Manipulation, avec exercice",
      "feedback": "Manipulation en première intention, dans un programme qui comprend de l’exercice."},
     {"label": "Homme de 35 ans, douleur qui quitte la cuisse quand il s’allonge sur le ventre et pousse sur les bras.", "niveau": "Programme directionnel",
      "feedback": "La douleur centralise en extension : on prescrit dans cette direction."},
     {"label": "Femme de 68 ans, ne peut plus marcher plus de dix minutes, s’assoit pour être soulagée.", "niveau": "Flexion et endurance de marche",
      "feedback": "Claudication soulagée en position assise : sténose, flexion et endurance de marche."}
   ]}$j$::jsonb,
   'Le second axe, le niveau de risque, dit ensuite à quelle intensité : une à deux séances, un suivi structuré, ou un suivi plus long.',
   2, 3),

  (v_ch, 'vrai_faux', 'RESTORE',
   'Vrai ou faux ? La thérapie fonctionnelle cognitive.',
   $j${"statements": [
     {"label": "La thérapie fonctionnelle cognitive est délivrée par des psychologues.", "correct": false,
      "feedback": "Faux : elle est délivrée par des kinésithérapeutes, et relève du champ du thérapeute."},
     {"label": "Dans RESTORE, à treize semaines, les deux groupes traités réduisent nettement plus l’incapacité que les soins habituels.", "correct": true,
      "feedback": "Vrai, avec ou sans capteurs de mouvement."},
     {"label": "L’effet disparaît au bout d’un an.", "correct": false,
      "feedback": "Faux : il se maintient à un an, et un suivi publié ensuite le retrouve à trois ans."},
     {"label": "Elle coûte plus cher à la société que les soins habituels.", "correct": false,
      "feedback": "Faux : le coût pour la société est plus faible."}
   ]}$j$::jsonb,
   'Donner du sens à la douleur, s’exposer en contrôlant, changer le mode de vie : la logique est ici, la technique demande une formation propre.',
   3, 4),

  (v_ch, 'que_dire', 'Combien de séances ?',
   'Première séance avec Mme Martin. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "martin", "expression": "reflechit",
     "question": "Il me faudra combien de séances ? Mon ancien ostéopathe me voyait tous les mois depuis cinq ans.",
     "options": [
       {"label": "On verra au fur et à mesure, selon comment ça évolue.", "correct": false, "expression": "inquiet",
        "reaction": "Encore des années, alors ?",
        "feedback": "Sans nombre annoncé ni date de bilan, c’est la porte ouverte au suivi mensuel pendant dix ans."},
       {"label": "Je vous propose dès aujourd’hui un nombre de séances, ce qu’on attend comme évolution, et une date pour faire le point : continuer, arrêter, ou changer de piste.", "correct": true, "expression": "soulage",
        "reaction": "Une date pour faire le point… Ça me plaît.",
        "feedback": "Annoncer le nombre de séances, l’évolution attendue et la date du point protège des deux dérives, et donne un critère d’échec explicite."},
       {"label": "Une seule séance suffira, vous verrez.", "correct": false, "expression": "soulage",
        "reaction": "Une seule ? Parfait !",
        "feedback": "C’est la promesse qui fait abandonner après deux séances, parce qu’on pensait que ce serait réglé."}
     ]}$j$::jsonb,
   NULL, 4, 5);

  -- Visuels interactifs.
  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"jusqua":3,"remplace":true,"titre":"Quatre formulations à avoir en tête",
       "intro":"Le sujet devant, la phrase derrière.",
       "cartes":[
         {"emoji":"🔥","titre":"Sur la nature du problème","texte":"« Votre dos est sensibilisé en ce moment, il réagit fort à des mouvements qu’il tolère habituellement très bien. »"},
         {"emoji":"🩻","titre":"Sur l’imagerie","texte":"« Ces images d’usure sont présentes chez la plupart des gens de votre âge qui n’ont jamais eu mal, c’est comme les rides, c’est le signe que le dos a vécu, pas qu’il est abîmé. »"},
         {"emoji":"🏃","titre":"Sur le mouvement","texte":"« Le dos aime le mouvement et la charge progressive, il n’aime pas l’immobilité. Vous ne pouvez pas l’abîmer en bougeant. »"},
         {"emoji":"📅","titre":"Sur le pronostic","texte":"« La grande majorité des épisodes comme le vôtre s’améliorent nettement en quelques semaines, et ce qu’on va faire sert à raccourcir ce délai et à réduire les récidives. »"}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Les formulations de remplacement';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Formulations » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[
       {"type":"cartes","paragraphe":0,"remplace":true,"titre":"Axe 1, le tableau clinique, qui dit quoi faire",
        "cartes":[
          {"titre":"Centralisation en extension","texte":"Programme directionnel."},
          {"titre":"Sténose","texte":"Flexion et endurance de marche."},
          {"titre":"Radiculalgie","texte":"Neuromobilisation, gestion de la charge, surveillance du déficit."},
          {"titre":"Instabilité clinique","texte":"Contrôle moteur."},
          {"titre":"Ceinture pelvienne","texte":"Transfert de charge et ceinture."},
          {"titre":"Épisode récent, règle de Flynn favorable","texte":"Manipulation en première intention, dans un programme qui comprend de l’exercice."}
        ]},
       {"type":"frise","paragraphe":1,"remplace":true,"titre":"Axe 2, le niveau de risque, qui dit à quelle intensité","etapes":[
         {"titre":"Risque faible","ton":"calme","texte":"Une à deux séances, conseils, autonomie rapide."},
         {"titre":"Risque moyen","ton":"attention","texte":"Suivi structuré associant manuel et exercice."},
         {"titre":"Risque élevé","ton":"alerte","texte":"Suivi plus long, exercice progressif et exposition graduée, travail explicite sur les croyances et sur les obstacles au retour à l’activité."}
       ]}
     ]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Adapter au profil : deux axes';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Deux axes » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":2,"remplace":true,"titre":"Ce que contient la prise en charge",
       "intro":"Quelques séances réparties sur trois mois, puis un rappel. Trois éléments.",
       "cartes":[
         {"emoji":"🧩","titre":"Donner du sens à la douleur","texte":"À partir du récit du patient, construire avec lui une explication qui relie ses croyances, ses peurs et ses comportements."},
         {"emoji":"🎯","titre":"S’exposer en contrôlant","texte":"Reprendre les mouvements redoutés en relâchant la protection excessive (respiration bloquée, ventre contracté en permanence, mouvement figé), jusqu’à constater qu’ils sont possibles."},
         {"emoji":"🌙","titre":"Changer le mode de vie","texte":"Activité, sommeil, stress, selon ce qui pèse chez ce patient."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'La thérapie fonctionnelle cognitive';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « TFC » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"frise","paragraphe":0,"titre":"Annoncer, puis s’y tenir","etapes":[
       {"titre":"À la première séance","texte":"Le nombre de séances envisagé et l’évolution attendue."},
       {"titre":"Les séances"},
       {"titre":"Le point, à la date annoncée","texte":"Continuer, arrêter ou réorienter.","accent":true}
     ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Cadrer le nombre de séances dès le début';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Cadrer » : % section(s)', v_n; END IF;

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Elle ne remplace pas le traitement : elle le rend possible', '<mark>Elle ne remplace pas le traitement : elle le rend possible</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce que l’éducation change' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Chacune installe une représentation de fragilité structurelle irréversible', '<mark>Chacune installe une représentation de fragilité structurelle irréversible</mark>')
   WHERE chapter_id = v_ch AND title = 'Les phrases à supprimer' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Vous ne pouvez pas l’abîmer en bougeant.', '<mark>Vous ne pouvez pas l’abîmer en bougeant.</mark>')
   WHERE chapter_id = v_ch AND title = 'Les formulations de remplacement' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'c’est d’adapter votre explication, votre dosage et votre rythme au profil du patient', 'c’est <mark>d’adapter votre explication, votre dosage et votre rythme au profil du patient</mark>')
   WHERE chapter_id = v_ch AND title = 'Adapter au profil : deux axes' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, '492 patients', '<span class="chiffre">492 patients</span>'), 'la thérapie fonctionnelle cognitive est aujourd’hui l’approche la mieux étayée, et elle relève du champ du thérapeute', '<mark>la thérapie fonctionnelle cognitive est aujourd’hui l’approche la mieux étayée, et elle relève du champ du thérapeute</mark>')
   WHERE chapter_id = v_ch AND title = 'La thérapie fonctionnelle cognitive' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Elle donne aussi un critère d’échec explicite', '<mark>Elle donne aussi un critère d’échec explicite</mark>')
   WHERE chapter_id = v_ch AND title = 'Cadrer le nombre de séances dès le début' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

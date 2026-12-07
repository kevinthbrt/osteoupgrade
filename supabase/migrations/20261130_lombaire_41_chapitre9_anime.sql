-- Neuvième chapitre mis en scène : « Drapeaux jaunes et stratification du
-- risque » (slug drapeaux-jaunes). Voir docs/PARCOURS_ANIMES.md.
--
-- Le chapitre n'avait aucune activité. Un personnage par section ; ouverture
-- « Ne plus jamais se pencher » (M. Dupont, des drapeaux jaunes en clair) ;
-- un tri « Quel drapeau ? » ; un QCM « Que disent les essais ? » sur le
-- STarT Back ; un « Que dites-vous ? » face à une consigne qui fait peur ;
-- un QCM final sur ce que change le repérage. Apostrophe typographique, puis
-- mise en évidence du texte, avec vérification que le texte lu ne change
-- pas. L'ouverture passera sur le plan ch9-ouverture quand il sera livré.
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
   WHERE m.slug = 'lombaire' AND c.slug = 'drapeaux-jaunes';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre drapeaux-jaunes absent';
  END IF;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'c''est la sous-échelle', 'c’est la sous-échelle')
   WHERE chapter_id = v_ch;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Ce que recouvre le terme', 'dupont', 'inquiet',
       'Et si ça ne passait jamais ? Je vais finir bloqué, c’est sûr.'),
      ('Le STarT Back Tool', 'scientifique', 'presente',
       'Le score prédit bien qui ira mal. Ce qu’on propose ensuite, c’est une autre histoire.'),
      ('Les autres outils utiles', 'osteo', 'debout',
       'Au cabinet, un outil suffit. Le STarT Back : deux minutes, et une décision qui change.'),
      ('Les repérer sans questionnaire', 'dupont', 'raconte',
       'Le kiné m’a dit de ne plus jamais me pencher. Alors je ne me penche plus.'),
      ('Ce qu’on en fait', 'osteo', 'sourire',
       'Je ne l’adresse pas chez le psy : je change ce que j’explique, ce que je dose et ce que je mesure.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 5 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 5', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Ne plus jamais se pencher', 'Quel drapeau ?', 'Que disent les essais ?', 'Plus jamais se pencher ?', 'Ce que le repérage change');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Ne plus jamais se pencher', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "dupont", "expression": "inquiet", "texte": "Vous pouvez m’aider à me relever de la table ? Depuis que le kiné m’a dit de ne plus jamais me pencher, je n’ose plus rien faire."},
     {"personnage": "osteo", "expression": "sourire", "texte": "Je vous aide. Dites-moi : à votre avis, si vous vous penchiez, qu’est-ce qui se passerait ?"},
     {"personnage": "dupont", "expression": "inquiet", "texte": "Ça lâcherait. Et tant que j’aurai mal, je ne peux pas bouger, de toute façon."},
     {"personnage": "osteo", "expression": "attention", "texte": "La peur de bouger, l’évitement, une consigne qui fait peur… Pas besoin de questionnaire pour les entendre. Et c’est aussi ça qu’il va falloir soigner."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'tri_drapeaux', 'Quel drapeau ?',
   'Six phrases entendues en consultation. Quel facteur chacune révèle-t-elle ?',
   $j${"niveaux": ["Catastrophisme", "Peur et évitement", "Faible attente de guérison", "Facteur professionnel"], "items": [
     {"label": "« Je n’arrête pas d’y penser. Je suis sûr que ça va s’aggraver et que je finirai en fauteuil. »", "niveau": "Catastrophisme",
      "feedback": "Anticiper le pire, ruminer : le catastrophisme, l’un des facteurs les mieux établis du passage à la chronicité."},
     {"label": "« Je ne porte plus rien et je ne fais plus de vélo, de peur de me rebloquer. »", "niveau": "Peur et évitement",
      "feedback": "La kinésiophobie et l’évitement : on renonce à l’activité par peur de la douleur ou de la lésion."},
     {"label": "« Franchement, je n’y crois plus. On m’a tout fait, rien ne marche sur moi. »", "niveau": "Faible attente de guérison",
      "feedback": "Une faible attente de guérison prédit une évolution défavorable, indépendamment de la sévérité initiale."},
     {"label": "« Mon chef ne veut rien aménager, et de toute façon c’est ce travail qui me détruit le dos. »", "niveau": "Facteur professionnel",
      "feedback": "Absence d’aménagement possible et perception que le travail est nocif : des facteurs professionnels (drapeaux bleus et noirs)."},
     {"label": "« Tant que j’aurai mal, je ne peux pas bouger. »", "niveau": "Peur et évitement",
      "feedback": "La douleur devient une condition préalable à toute activité : c’est le raisonnement de l’évitement."},
     {"label": "« Je suis en arrêt depuis cinq mois, et le dossier avec l’assurance n’est toujours pas réglé. »", "niveau": "Facteur professionnel",
      "feedback": "Arrêt prolongé et procédure d’indemnisation en cours : deux facteurs professionnels associés à une reprise plus difficile."}
   ]}$j$::jsonb,
   'Ces phrases ne demandent ni score ni questionnaire : elles s’entendent, à condition de les écouter comme des données cliniques.',
   1, 0),

  (v_ch, 'qcm', 'Que disent les essais ?',
   'Le STarT Back de votre patient le classe à risque élevé. Que dit la littérature actuelle de ce score ?',
   $j${"options": [
     {"label": "Il prédit bien qui risque d’évoluer mal, mais organiser la prise en charge autour du score n’a pas fait ses preuves au-delà du premier essai.", "correct": true,
      "feedback": "Oui : bon outil de pronostic, mais TARGET et STarT MSK n’ont pas reproduit le bénéfice de l’essai initial. Ce qui compte, c’est ce qu’on propose ensuite au patient à risque élevé."},
     {"label": "Il suffit d’orienter le patient selon son score pour améliorer son évolution.", "correct": false,
      "feedback": "C’était le résultat de l’essai de Hill, mais il n’a pas été reproduit ailleurs. Le score ne soigne pas : il oriente."},
     {"label": "Le NICE recommande désormais d’adresser tout risque élevé vers un programme psychologique.", "correct": false,
      "feedback": "C’est l’inverse : depuis juillet 2026, le NICE oriente vers des programmes d’exercice, avec ou sans thérapie manuelle, et non plus vers un programme combiné physique et psychologique."},
     {"label": "Le score n’a plus aucun intérêt et peut être abandonné.", "correct": false,
      "feedback": "Non : la stratification reste recommandée par la HAS et par le NICE. C’est la destination du patient à risque élevé qui a été revue, pas le repérage."}
   ], "multiple": false}$j$::jsonb,
   NULL, 2, 1),

  (v_ch, 'que_dire', 'Plus jamais se pencher ?',
   'M. Dupont vous répète la consigne qu’on lui a donnée. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "dupont", "expression": "inquiet",
     "question": "Le kiné m’a dit de ne plus jamais me pencher. Il a raison, non ?",
     "options": [
       {"label": "Il a raison : protégez votre dos, évitez de vous pencher et de porter.", "correct": false, "expression": "inquiet",
        "reaction": "Alors je vais continuer à tout éviter…",
        "feedback": "Vous renforcez la croyance et l’évitement, exactement ce qui entretient l’incapacité. Le dos n’est pas fragile au point de devoir être protégé du mouvement."},
       {"label": "Votre dos est fait pour se pencher, et il en est capable. Ça peut tirer au début, sans que ce soit dangereux. On va reprendre ce mouvement petit à petit, ensemble, à une amplitude où vous êtes à l’aise, et on l’augmentera.", "correct": true, "expression": "soulage",
        "reaction": "D’accord… Si on y va doucement, je veux bien essayer.",
        "feedback": "La croyance est corrigée explicitement, la douleur possible est annoncée sans dramatiser, et l’exposition graduée remplace l’interdit."},
       {"label": "Il vous a dit n’importe quoi, ne l’écoutez pas.", "correct": false, "expression": "reflechit",
        "reaction": "Mais alors… qui je dois croire ?",
        "feedback": "Dénigrer le confrère sème le doute et abîme la confiance du patient dans tous ses soignants. On corrige l’idée, pas la personne."}
     ]}$j$::jsonb,
   NULL, 3, 3),

  (v_ch, 'qcm', 'Ce que le repérage change',
   'Votre patient présente des drapeaux jaunes nets. Qu’est-ce que cela change à votre prise en charge ? Plusieurs réponses possibles.',
   $j${"options": [
     {"label": "Corriger explicitement la croyance erronée, avec des mots choisis", "correct": true,
      "feedback": "Oui : ce qu’on explique est le premier levier."},
     {"label": "Privilégier l’exposition graduée à l’activité redoutée plutôt que le repos", "correct": true,
      "feedback": "Oui : on dose pour reprendre ce qui fait peur, progressivement."},
     {"label": "Suivre la fonction et la reprise d’activité, pas seulement la douleur", "correct": true,
      "feedback": "Oui : c’est ce qu’on mesure qui oriente la suite."},
     {"label": "L’adresser d’emblée en psychothérapie", "correct": false,
      "feedback": "Non : le recours à un psychologue ou à un programme pluridisciplinaire se discute pour les risques élevés qui ne bougent pas après six à huit semaines."},
     {"label": "Renoncer au traitement manuel", "correct": false,
      "feedback": "Non : repérer un drapeau jaune ne signifie pas renoncer au traitement manuel, mais l’inscrire dans un discours et une progression adaptés."}
   ], "multiple": true}$j$::jsonb,
   NULL, 4, 4);

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'un risque accru de passage à la chronicité et d’incapacité durable', '<mark>un risque accru de passage à la chronicité et d’incapacité durable</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce que recouvre le terme' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(replace(replace(body_html, 'Neuf items, deux minutes de passation', '<span class="chiffre">Neuf items, deux minutes de passation</span>'), '77 centres', '<span class="chiffre">77 centres</span>'), 'Le score reste un bon outil de pronostic : il dit qui risque d’évoluer mal.', '<mark>Le score reste un bon outil de pronostic : il dit qui risque d’évoluer mal.</mark>'), 'Ce qui fait la différence, c’est ce qu’on propose ensuite au patient à risque élevé', '<mark>Ce qui fait la différence, c’est ce qu’on propose ensuite au patient à risque élevé</mark>'), 'des programmes d’exercice, avec ou sans thérapie manuelle', '<mark>des programmes d’exercice, avec ou sans thérapie manuelle</mark>')
   WHERE chapter_id = v_ch AND title = 'Le STarT Back Tool' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'un outil suffit', '<mark>un outil suffit</mark>'), 'le meilleur rapport entre temps passé et décision modifiée', '<mark>le meilleur rapport entre temps passé et décision modifiée</mark>')
   WHERE chapter_id = v_ch AND title = 'Les autres outils utiles' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'Certaines phrases sont des drapeaux jaunes en clair.', '<strong>Certaines phrases sont des drapeaux jaunes en clair.</strong>'), 'Les comportements comptent autant', '<mark>Les comportements comptent autant</mark>')
   WHERE chapter_id = v_ch AND title = 'Les repérer sans questionnaire' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(replace(replace(body_html, 'Repérer un drapeau jaune ne signifie pas adresser en psychothérapie ni renoncer au traitement manuel.', '<mark>Repérer un drapeau jaune ne signifie pas adresser en psychothérapie ni renoncer au traitement manuel.</mark>'), 'Ce qu’on explique', '<strong>Ce qu’on explique</strong>'), 'Comment on dose', '<strong>Comment on dose</strong>'), 'Ce qu’on mesure', '<strong>Ce qu’on mesure</strong>'), 'six à huit semaines', '<span class="chiffre">six à huit semaines</span>')
   WHERE chapter_id = v_ch AND title = 'Ce qu’on en fait' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

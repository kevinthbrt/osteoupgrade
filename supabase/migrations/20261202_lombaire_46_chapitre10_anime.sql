-- Dixième chapitre mis en scène : « L'examen physique lombaire » (slug
-- examen-physique). Voir docs/PARCOURS_ANIMES.md.
--
-- Le chapitre n'avait aucune activité. Mme Martin y fait son entrée. Un
-- personnage par section ; ouverture « Ça a quitté la cuisse » (la
-- centralisation en direct) ; un tri « Que fait la douleur ? » ; un « Que
-- dites-vous ? » avec M. Dupont sur la vertèbre « déplacée » ; un QCM final
-- sur le signe comparable. Mise en évidence du texte, avec vérification que
-- le texte lu ne change pas. L'ouverture passera sur le plan ch10-ouverture
-- quand il sera livré. Rejouable.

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
   WHERE m.slug = 'lombaire' AND c.slug = 'examen-physique';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre examen-physique absent';
  END IF;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Observation', 'martin', 'douleur',
       'Je me tiens toute de travers depuis trois jours, c’est plus fort que moi.'),
      ('Mouvements actifs et amplitude', 'scientifique', 'presente',
       'Les degrés ne prédisent rien. Le mouvement qui reproduit la douleur, lui, dit tout.'),
      ('Les mouvements répétés et la préférence directionnelle', 'martin', 'soulage',
       'Dix extensions, et la douleur a quitté ma cuisse !'),
      ('Palpation et mobilité segmentaire', 'dupont', 'inquiet',
       'Un confrère m’a dit que j’avais une vertèbre déplacée…'),
      ('La hiérarchie à respecter', 'osteo', 'attention',
       'Avant de traiter, je reprends le mouvement le plus douloureux : c’est mon point de comparaison.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 5 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 5', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Ça a quitté la cuisse', 'Que fait la douleur ?', 'Une vertèbre déplacée ?', 'Avant de traiter');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Ça a quitté la cuisse', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "martin", "expression": "douleur", "texte": "J’ai mal dans le bas du dos, et ça descend dans la fesse et derrière la cuisse."},
     {"personnage": "osteo", "expression": "sourire", "texte": "Allongez-vous sur le ventre, et poussez sur vos bras pour vous redresser. Dix fois, tranquillement."},
     {"personnage": "martin", "expression": "reflechit", "texte": "Tiens… Ça tire un peu plus dans le bas du dos. Mais la cuisse… je ne la sens plus."},
     {"personnage": "osteo", "expression": "attention", "texte": "La douleur remonte vers la colonne : elle centralise. C’est la meilleure nouvelle que l’examen puisse donner."},
     {"personnage": "martin", "expression": "soulage", "texte": "Alors ce mouvement-là, je peux le refaire chez moi ?"}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'tri_drapeaux', 'Que fait la douleur ?',
   'Six patients répètent un mouvement de fin d’amplitude, dix à quinze fois. Comment la douleur a-t-elle répondu ?',
   $j${"niveaux": ["Centralisation", "Périphérisation", "Pas de changement"], "items": [
     {"label": "La douleur de mollet disparaît, la douleur lombaire augmente un peu.", "niveau": "Centralisation",
      "feedback": "La douleur distale remonte vers le rachis : c’est une centralisation, même si la douleur lombaire augmente. Bon pronostic, et la direction du traitement est trouvée."},
     {"label": "La douleur, d’abord dans la fesse, descend maintenant jusqu’au genou.", "niveau": "Périphérisation",
      "feedback": "La douleur s’étend vers le bas : ce mouvement périphérise. On ne le répète pas, on explore une autre direction."},
     {"label": "La douleur lombaire reste exactement la même, avant comme après.", "niveau": "Pas de changement",
      "feedback": "Ni centralisation ni périphérisation : aucune préférence directionnelle dans cette direction. On en teste une autre avant de conclure."},
     {"label": "La douleur de cuisse recule jusqu’à la fesse, puis disparaît.", "niveau": "Centralisation",
      "feedback": "La douleur la plus distale disparaît la première, puis remonte : centralisation typique."},
     {"label": "Après la répétition, apparaissent des fourmillements dans le pied qui n’existaient pas.", "niveau": "Périphérisation",
      "feedback": "Un symptôme distal nouveau : périphérisation. On arrête ce mouvement."},
     {"label": "La douleur augmente pendant le mouvement, puis revient au même niveau qu’avant.", "niveau": "Pas de changement",
      "feedback": "Une douleur pendant le mouvement, sans effet durable ni changement de topographie : pas de changement au sens McKenzie."}
   ]}$j$::jsonb,
   'Ce qui compte n’est pas l’intensité pendant le mouvement, mais où se trouve la douleur après : plus près du rachis, plus loin, ou au même endroit.',
   1, 2),

  (v_ch, 'que_dire', 'Une vertèbre déplacée ?',
   'M. Dupont vous répète ce qu’on lui a dit après une palpation. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "dupont", "expression": "inquiet",
     "question": "On m’a dit que j’avais une vertèbre déplacée. Vous la sentez aussi ?",
     "options": [
       {"label": "Oui, je la sens : votre L5 est bloquée. Je vais la remettre en place.", "correct": false, "expression": "douleur",
        "reaction": "Bloquée… Et si elle se redéplace, je fais comment ?",
        "feedback": "La palpation ne permet pas d’affirmer qu’une vertèbre est déplacée ou bloquée : la fiabilité du repérage du segment est faible. Et l’idée d’un dos qui se déplace entretient la peur et la dépendance au praticien."},
       {"label": "Votre dos est sensible à cet endroit quand j’appuie, et c’est là qu’on va travailler. Mais aucune vertèbre n’est déplacée : ce n’est pas ce que l’examen montre.", "correct": true, "expression": "soulage",
        "reaction": "Ah… Donc rien n’est sorti de sa place. Ça me rassure.",
        "feedback": "Vous décrivez ce que vous trouvez vraiment (une sensibilité segmentaire), vous en faites un repère de traitement, et vous retirez une croyance qui fait peur."},
       {"label": "C’est possible. Il faudrait une radio pour en être sûr.", "correct": false, "expression": "reflechit",
        "reaction": "Une radio ? Alors c’est peut-être vrai…",
        "feedback": "Vous gardez la croyance vivante et vous envoyez vers un examen inutile. La radio ne montrera pas de « vertèbre déplacée » dans une lombalgie commune."}
     ]}$j$::jsonb,
   NULL, 2, 3),

  (v_ch, 'qcm', 'Avant de traiter',
   'Votre séquence d’examen est terminée. Qu’est-ce qui vous permettra de savoir, dans la minute, si votre technique a servi à quelque chose ?',
   $j${"options": [
     {"label": "Reprendre le mouvement le plus douloureux, avant puis après la technique", "correct": true,
      "feedback": "Oui : c’est le signe comparable. Il permet de juger l’effet de la technique tout de suite, plutôt qu’à la séance suivante."},
     {"label": "Palper de nouveau pour vérifier que le segment n’est plus bloqué", "correct": false,
      "feedback": "La palpation localise mal et sa fiabilité inter-examinateurs est faible : elle ne fait pas un bon marqueur de réévaluation."},
     {"label": "Mesurer l’amplitude de flexion en degrés", "correct": false,
      "feedback": "L’amplitude isolée ne corrèle ni avec la douleur, ni avec l’incapacité, ni avec le pronostic."},
     {"label": "Demander au patient de revenir dans une semaine pour juger", "correct": false,
      "feedback": "Le suivi compte, mais il ne remplace pas le marqueur immédiat : sans lui, vous ne savez pas ce qui a agi."}
   ], "multiple": false}$j$::jsonb,
   'Dans l’ordre : observation, mouvements actifs, mouvements répétés, examen neurologique si plainte distale, tests neurodynamiques, tests ciblés, palpation. Puis le signe comparable.',
   3, 4);

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'sa réductibilité au cours du traitement est un marqueur de réponse', '<mark>sa réductibilité au cours du traitement est un marqueur de réponse</mark>'), 'le mouvement spontané est plus informatif que le mouvement commandé', '<mark>le mouvement spontané est plus informatif que le mouvement commandé</mark>')
   WHERE chapter_id = v_ch AND title = 'Observation' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'le mouvement qui reproduit la douleur habituelle, et la modification de la douleur quand on répète ce mouvement', '<mark>le mouvement qui reproduit la douleur habituelle, et la modification de la douleur quand on répète ce mouvement</mark>'), 'L’amplitude isolée est un mauvais indicateur', '<strong>L’amplitude isolée est un mauvais indicateur</strong>')
   WHERE chapter_id = v_ch AND title = 'Mouvements actifs et amplitude' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'dix à quinze fois', '<span class="chiffre">dix à quinze fois</span>'), 'Sa valeur pronostique est la mieux documentée de tout l’examen lombaire', '<mark>Sa valeur pronostique est la mieux documentée de tout l’examen lombaire</mark>'), 'la direction qui centralise donne directement le traitement et l’auto-traitement', '<mark>la direction qui centralise donne directement le traitement et l’auto-traitement</mark>')
   WHERE chapter_id = v_ch AND title = 'Les mouvements répétés et la préférence directionnelle' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'la fiabilité inter-examinateurs du repérage du segment fautif est faible', '<mark>la fiabilité inter-examinateurs du repérage du segment fautif est faible</mark>'), 'Cela interdit en revanche d’annoncer au patient qu’une vertèbre est déplacée ou bloquée', '<span class="alerte">Cela interdit en revanche d’annoncer au patient qu’une vertèbre est déplacée ou bloquée</span>')
   WHERE chapter_id = v_ch AND title = 'Palpation et mobilité segmentaire' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'reprendre le mouvement le plus douloureux après la séquence', '<mark>reprendre le mouvement le plus douloureux après la séquence</mark>'), 'signe comparable', '<strong>signe comparable</strong>')
   WHERE chapter_id = v_ch AND title = 'La hiérarchie à respecter' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

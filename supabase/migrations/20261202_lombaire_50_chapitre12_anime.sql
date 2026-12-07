-- Douzième chapitre mis en scène : « Quel mécanisme de douleur domine ? »
-- (slug mecanismes-douleur), début de la partie « Classer pour décider ».
-- Voir docs/PARCOURS_ANIMES.md.
--
-- Un personnage par section ; ouverture « Lequel fait mal ? » (M. Dupont et
-- ses trois disques abîmés : le tissu ne se trouve pas, le mécanisme si) ;
-- une scène « Le DN4 de M. Dupont » suivie d'un QCM « Combien sur dix ? »
-- (la section neuropathique annonçait les dix items du DN4 « plus bas dans
-- ce chapitre », sans rien derrière) ; un « Que dites-vous ? » « C'est dans
-- ma tête ? » avec Mme Lefèvre ; une histoire à choix « L'étiquette » avec
-- Mme Martin (huit mois ne font pas une douleur nociplastique) ; le tri
-- existant « Quel mécanisme domine ? » passe en clôture.
--
-- Corrections : le passage du possible au probable demande aussi une
-- hypersensibilité rapportée par le patient (critères 2021), pas seulement
-- des comorbidités ; dans le tri, le cas « huit mois » décrivait une douleur
-- sans rapport avec l'activité, donc ni nociceptive ni nociplastique : il
-- décrit maintenant une douleur mécanique ancienne ; points clés précisés.
-- Mise en évidence du texte, avec vérification que le texte lu ne change pas.
-- L'ouverture passera sur le plan ch12-ouverture quand il sera livré.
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
   WHERE m.slug = 'lombaire' AND c.slug = 'mecanismes-douleur';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre mecanismes-douleur absent';
  END IF;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html,
       'S’y ajoutent des comorbidités qui font passer du possible au probable : sensibilité accrue',
       'Pour passer du possible au probable, il faut en plus une hypersensibilité rapportée par le patient dans la région douloureuse (au toucher, à la pression, au mouvement, au chaud ou au froid) et au moins une comorbidité : sensibilité accrue')
   WHERE chapter_id = v_ch AND title = 'Douleur nociplastique';

  UPDATE public.region_chapters
     SET anime = true,
         key_points = to_jsonb(ARRAY[
           'Le mécanisme se détermine de façon plus fiable que le tissu, et il décide du traitement : la question « quel mécanisme » précède donc la question « quel tissu ».',
           'Nociceptif : douleur proportionnée, mécanique, modifiable par la position et le mouvement, localisée. C’est le mécanisme de la plupart des lombalgies récentes.',
           'Neuropathique : topographie neuroanatomique plausible, signes sensitifs dans ce territoire, descripteurs de brûlure et de décharge. Un DN4 à 4 sur 10 ou plus oriente, à condition d’avoir examiné.',
           'Nociplastique : au moins trois mois, distribution régionale, et une hypersensibilité évoquée constatée à l’examen, obligatoire. Sans elle, le terme ne s’applique pas, quelle que soit l’ancienneté.'
         ])
   WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Pourquoi cette question passe devant', 'osteo', 'attention',
       'On ne sait pas dire quel disque fait mal. On sait dire comment la douleur fonctionne.'),
      ('Douleur nociceptive', 'martin', 'raconte',
       'Si je me penche en arrière plusieurs fois, ça remonte et ça se calme.'),
      ('Douleur neuropathique', 'dupont', 'douleur',
       'Ça brûle de la fesse jusqu’au gros orteil, avec des fourmis.'),
      ('Douleur nociplastique', 'lefevre', 'inquiet',
       'J’ai mal dans tout le dos depuis trois ans, et même mon chemisier me fait mal.'),
      ('Les tableaux mixtes, et la règle pratique', 'scientifique', 'presente',
       'Les trois coexistent souvent. La bonne question : lequel domine aujourd’hui ?'),
      ('Le piège de l’étiquette qui arrive trop tôt', 'osteo', 'debout',
       'Ne pas comprendre une douleur, ce n’est pas un diagnostic.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 6 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 6', v_n;
  END IF;

  -- Le tri existant : un cas corrigé, et il passe en clôture.
  UPDATE public.region_chapter_activities
     SET payload = jsonb_set(payload, '{items,4}', $j${
           "label": "Lombalgie depuis huit mois, localisée, pire assis, soulagée par les extensions répétées, imagerie normale, aucune hypersensibilité à l’examen.",
           "niveau": "Nociceptif",
           "feedback": "Piège volontaire. Huit mois ne suffisent pas : sans hypersensibilité évoquée, le terme nociplastique ne s’applique pas, et cette douleur proportionnée et modifiable se comporte en douleur nociceptive. L’ancienneté n’est pas un mécanisme."
         }$j$::jsonb),
         order_index = 5,
         after_section = NULL
   WHERE chapter_id = v_ch AND title = 'Quel mécanisme domine ?'
     AND payload #>> '{items,4,niveau}' = 'Nociceptif';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Tri « Quel mécanisme domine ? » : % trouvé(s) sur 1', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Lequel fait mal ?', 'Le DN4 de M. Dupont', 'Combien sur dix ?', 'C’est dans ma tête ?', 'L’étiquette');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Lequel fait mal ?', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "dupont", "expression": "inquiet", "texte": "Sur mon IRM, ils ont trouvé trois disques abîmés. Lequel me fait mal ?"},
     {"personnage": "osteo", "expression": "attention", "texte": "Honnêtement ? Aucun examen ne permet de le dire. Mais on peut savoir autre chose : comment votre douleur fonctionne."},
     {"personnage": "dupont", "expression": "reflechit", "texte": "Comment elle fonctionne ? C’est une douleur, c’est tout."},
     {"personnage": "osteo", "expression": "debout", "texte": "Décrivez-la-moi. À quoi elle ressemble ?"},
     {"personnage": "dupont", "expression": "douleur", "texte": "Ça brûle, de la fesse jusqu’au gros orteil. Avec des fourmis."},
     {"personnage": "osteo", "expression": "sourire", "texte": "Voilà un vrai indice. Brûlure, fourmis, un trajet précis : on va chercher un nerf qui souffre, et ça change tout le traitement."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'scene', 'Le DN4 de M. Dupont',
   'Le questionnaire DN4, en consultation : quatre questions, dix items.',
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "osteo", "expression": "attention", "texte": "Votre douleur, est-ce qu’elle brûle ? Est-ce qu’elle fait comme un froid douloureux ? Comme des décharges électriques ?"},
     {"personnage": "dupont", "expression": "raconte", "texte": "Ça brûle, oui. Et des décharges quand je tousse. Froid, non."},
     {"personnage": "osteo", "expression": "debout", "texte": "Dans la même zone, avez-vous des fourmillements ? Des picotements ? Un engourdissement ? Des démangeaisons ?"},
     {"personnage": "dupont", "expression": "reflechit", "texte": "Des fourmis, et c’est comme engourdi. Mais ça ne pique pas, et ça ne gratte pas."},
     {"personnage": "osteo", "expression": "attention", "texte": "Maintenant l’examen. Je touche, je pique légèrement, puis je frotte avec le pinceau. Toujours le côté sain d’abord."},
     {"personnage": "dupont", "expression": "inquiet", "texte": "Sur le dos du pied, je sens moins, au toucher comme à la piqûre. Le pinceau, lui, ne me fait pas mal."},
     {"personnage": "osteo", "expression": "sourire", "texte": "À vous de compter."}
   ]}$j$::jsonb,
   NULL, 1, 2),

  (v_ch, 'qcm', 'Combien sur dix ?',
   'Le DN4 de M. Dupont : quel score, et qu’en concluez-vous ?',
   $j${"options": [
     {"label": "4 sur 10 : seules les questions comptent, l’examen sert à autre chose.", "correct": false,
      "feedback": "Les questions donnent 4 points (brûlure, décharges, fourmillements, engourdissement), mais l’examen fait partie du score : hypoesthésie au tact et à la piqûre ajoutent 2 points."},
     {"label": "6 sur 10 : au-dessus du seuil de 4, une composante neuropathique est probable.", "correct": true,
      "feedback": "Brûlure, décharges, fourmillements, engourdissement, puis hypoesthésie au tact et à la piqûre : 6 sur 10. Le seuil de 4 est dépassé, ce qui oriente vers une composante neuropathique, dans un territoire cohérent avec L5."},
     {"label": "7 sur 10 : la radiculopathie est confirmée.", "correct": false,
      "feedback": "Le compte est de 6, et surtout le DN4 n’est pas un test diagnostique : il oriente. La confirmation d’une lésion relève de l’imagerie ou de l’électrophysiologie."}
   ], "multiple": false}$j$::jsonb,
   'Les dix items. Question 1 : brûlure, froid douloureux, décharges électriques. Question 2 : fourmillements, picotements, engourdissement, démangeaisons. Question 3, à l’examen : hypoesthésie au tact, hypoesthésie à la piqûre. Question 4, à l’examen : douleur provoquée ou augmentée par le frottement. Un point par oui ; 4 sur 10 ou plus oriente vers une composante neuropathique.',
   2, 2),

  (v_ch, 'que_dire', 'C’est dans ma tête ?',
   'Mme Lefèvre sort de chez son médecin, qui lui a parlé de douleur nociplastique. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "lefevre", "expression": "inquiet",
     "question": "Mon médecin dit que mon système nerveux amplifie la douleur. Alors c’est dans ma tête ?",
     "options": [
       {"label": "En partie, oui : le stress et le moral jouent beaucoup dans ce genre de douleur.", "correct": false, "expression": "douleur",
        "reaction": "Donc vous aussi, vous pensez que j’invente…",
        "feedback": "Une douleur nociplastique est une douleur réelle, liée à un traitement altéré du message nerveux. La ramener au moral fait sentir à la patiente qu’on la soupçonne, et l’éloigne de ce qui l’aiderait."},
       {"label": "Non. Votre douleur est bien réelle. Votre système d’alarme est devenu trop sensible, comme une alarme réglée trop fort. Et ça se règle : en bougeant un peu plus chaque semaine, en dormant mieux.", "correct": true, "expression": "soulage",
        "reaction": "Une alarme trop sensible… Ça, je comprends. Et ça peut se régler ?",
        "feedback": "Vous validez la douleur, vous expliquez le mécanisme sans le psychologiser, et vous ouvrez sur ce qui marche : reprise graduée d’activité, sommeil, éducation."},
       {"label": "Non, on va trouver ce qui coince dans votre dos et le débloquer, séance après séance.", "correct": false, "expression": "reflechit",
        "reaction": "Ça fait trois ans qu’on débloque…",
        "feedback": "Promettre de réparer un tissu entretient l’idée d’un dos abîmé et le recours aux soins passifs répétés, précisément ce qu’il faut éviter quand la composante nociplastique domine."}
     ]}$j$::jsonb,
   NULL, 3, 3),

  (v_ch, 'scene', 'L’étiquette',
   'Mme Martin, 45 ans, a mal au dos depuis huit mois. On lui a dit que sa douleur était « nociplastique », qu’il n’y avait plus rien à faire sur son dos.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "martin", "expression": "inquiet", "texte": "Il paraît que c’est mon cerveau qui fabrique la douleur. Alors à quoi bon s’occuper de mon dos ?"},
         {"personnage": "osteo", "expression": "attention", "texte": "Avant de vous répondre : qu’est-ce qui la fait changer, cette douleur ?"},
         {"personnage": "martin", "expression": "raconte", "texte": "Assise au bureau, ça descend dans la fesse. Si je me penche en arrière plusieurs fois, ça remonte et ça se calme."}
       ],
       "choix": [
         {"label": "Huit mois, c’est une douleur chronique : on travaille sur la gestion de la douleur, plus sur le dos.", "vers": "etiquette"},
         {"label": "J’examine d’abord : je cherche une hypersensibilité à l’effleurement et à la pression, et je refais vos mouvements.", "vers": "examen"},
         {"label": "Je demande une IRM pour trouver enfin ce qui est abîmé.", "vers": "irm"}
       ]
     },
     "etiquette": {
       "repliques": [
         {"personnage": "osteo", "expression": "sourire", "texte": "Après huit mois, votre système nerveux s’est sûrement emballé. On va surtout apprendre à vivre avec."},
         {"personnage": "martin", "expression": "inquiet", "texte": "Apprendre à vivre avec… Donc ça ne partira pas ?"}
       ],
       "fin": {"ton": "mal", "titre": "Une durée n’est pas un mécanisme",
               "texte": "Sans hypersensibilité évoquée constatée à l’examen, le terme nociplastique ne s’applique pas. Une douleur qui change avec la position et remonte avec les extensions répétées se comporte comme une douleur nociceptive, et elle se traite comme telle."}
     },
     "examen": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "L’effleurement, la pression : rien d’anormal, comme de l’autre côté. Et vos extensions répétées font remonter la douleur vers le dos."},
         {"personnage": "osteo", "expression": "attention", "texte": "Votre douleur répond au mouvement : on peut agir dessus. Vos craintes et votre travail pèsent aussi, et on s’en occupe en même temps."},
         {"personnage": "martin", "expression": "soulage", "texte": "Donc mon dos n’est pas un cas perdu ?"}
       ],
       "fin": {"ton": "bien", "titre": "Examiner avant d’étiqueter",
               "texte": "Pas d’hypersensibilité, une douleur modifiable qui centralise : la composante nociceptive domine. Les drapeaux jaunes restent à prendre en charge, mais ils ne font pas, à eux seuls, une douleur nociplastique."}
     },
     "irm": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "On va regarder à l’intérieur, pour savoir enfin ce qui ne va pas."},
         {"personnage": "martin", "expression": "reflechit", "texte": "Et si on trouve un disque abîmé, ça voudra dire que mon dos est fichu ?"}
       ],
       "fin": {"ton": "mal", "titre": "L’imagerie ne dit pas le mécanisme",
               "texte": "Sans signe de gravité, l’IRM n’est pas indiquée, et elle ne tranche pas entre les mécanismes. Chez une patiente déjà inquiète, elle risque surtout d’ajouter une étiquette lésionnelle. C’est l’examen clinique qui répond."}
     }
   }}$j$::jsonb,
   NULL, 4, 5);

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'aucun examen clinique ne permet d’attribuer de façon fiable une lombalgie commune à un disque, à une articulaire postérieure ou à un ligament', '<mark>aucun examen clinique ne permet d’attribuer de façon fiable une lombalgie commune à un disque, à une articulaire postérieure ou à un ligament</mark>'), 'sa réponse change réellement ce que l’on fait', '<mark>sa réponse change réellement ce que l’on fait</mark>')
   WHERE chapter_id = v_ch AND title = 'Pourquoi cette question passe devant' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'C’est le mécanisme de la très grande majorité des lombalgies communes récentes.', '<mark>C’est le mécanisme de la très grande majorité des lombalgies communes récentes.</mark>'), 'Le pronostic est bon, il faut le dire.', '<mark>Le pronostic est bon, il faut le dire.</mark>')
   WHERE chapter_id = v_ch AND title = 'Douleur nociceptive' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'au moins 4 sur 10', '<span class="chiffre">au moins 4 sur 10</span>'), 'Ce n’est pas un test diagnostique, c’est un outil d’orientation', '<mark>Ce n’est pas un test diagnostique, c’est un outil d’orientation</mark>'), 'un DN4 rempli sans examiner ne veut rien dire', '<span class="alerte">un DN4 rempli sans examiner ne veut rien dire</span>')
   WHERE chapter_id = v_ch AND title = 'Douleur neuropathique' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'en 2017', 'en <span class="chiffre">2017</span>'), 'en 2021', 'en <span class="chiffre">2021</span>'), 'une prudence particulière avec les techniques passives répétées', '<mark>une prudence particulière avec les techniques passives répétées</mark>')
   WHERE chapter_id = v_ch AND title = 'Douleur nociplastique' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'et la réponse peut changer au fil des semaines', '<mark>et la réponse peut changer au fil des semaines</mark>'), 'quel que soit ce que montre l’imagerie', '<mark>quel que soit ce que montre l’imagerie</mark>')
   WHERE chapter_id = v_ch AND title = 'Les tableaux mixtes, et la règle pratique' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'fait manquer des tableaux spécifiques', '<span class="alerte">fait manquer des tableaux spécifiques</span>'), 'Sans ce dernier élément, le terme ne s’applique pas.', '<mark>Sans ce dernier élément, le terme ne s’applique pas.</mark>')
   WHERE chapter_id = v_ch AND title = 'Le piège de l’étiquette qui arrive trop tôt' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

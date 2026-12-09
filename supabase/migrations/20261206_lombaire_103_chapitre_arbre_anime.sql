-- « L’arbre de décision complet » passe en mode animé (lot 6).
--
-- M. Dupont et Thomas : ouverture « Le nom du tissu », histoire à choix
-- « Le filet » (un embranchement auquel on ne sait pas répondre), tri « Ça
-- décide ? ». L’arbre reste l’exercice final du chapitre. Visuels : les deux
-- usages de l’arbre comparés, les trois embranchements qu’on saute en cartes.
-- Le premier point clé disait « sécurité, mécanisme, tableau, profil » :
-- il reprend l’ordre du chapitre « La grille de décision » et de l’arbre
-- (sécurité, mécanisme, profil, risque, le tableau affinant ensuite).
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
   WHERE m.slug = 'lombaire' AND c.slug = 'arbre-decisionnel';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre arbre-decisionnel absent';
  END IF;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapters
     SET key_points = jsonb_set(key_points, '{0}',
           to_jsonb('L’ordre des embranchements reproduit celui des quatre axes : sécurité, mécanisme, profil, risque. Le tableau clinique vient ensuite : il affine, il ne décide pas.'::text))
   WHERE id = v_ch AND key_points->>0 LIKE 'L’ordre des embranchements%';

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Comment s’en servir', 'osteo', 'debout',
       'Un patient en tête, et à chaque embranchement, ce que l’examen a donné.'),
      ('Ce que l’arbre n’est pas', 'scientifique', 'presente',
       'Pas un algorithme validé : la mise à plat d’un raisonnement.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 2 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 2', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Le nom du tissu', 'Le filet', 'Ça décide ?');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Le nom du tissu', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "dupont", "expression": "raconte", "texte": "Mon compte rendu d’IRM parle de discopathie. Alors c’est le disque qu’il faut traiter ?"},
     {"personnage": "osteo", "expression": "sourire", "texte": "Le nom du tissu décide rarement de ce qu’on fait. On va dérouler l’arbre avec ce que votre examen nous a donné."},
     {"personnage": "dupont", "expression": "reflechit", "texte": "Et qu’est-ce qui décide, alors ?"},
     {"personnage": "osteo", "expression": "attention", "texte": "D’abord : est-ce que cela relève de moi ? Ensuite, comment se comporte votre douleur, et comment elle répond au mouvement."},
     {"personnage": "osteo", "expression": "debout", "texte": "Au bout de chaque branche, une conduite écrite. Ou une réorientation, qui est une issue normale."},
     {"personnage": "dupont", "expression": "soulage", "texte": "Donc on commence par vérifier que je suis au bon endroit."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'scene', 'Le filet',
   'Thomas, 29 ans, une douleur qui descend dans la jambe. Vous arrivez à l’embranchement « Examen neurologique : quel déficit ? ». Vous n’avez testé ni la force, ni la sensibilité, ni la mise en tension du nerf.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "thomas", "expression": "raconte", "texte": "Ça descend derrière la cuisse, jusqu’au mollet. On commence la séance ?"}
       ],
       "choix": [
         {"label": "La douleur descend dans la jambe : je pars sur une composante neuropathique.", "vers": "suppose"},
         {"label": "On commence la séance, je verrai en cours de route.", "vers": "traite"},
         {"label": "Pas encore. Je teste d’abord la force, la sensibilité et la mise en tension du nerf.", "vers": "examine"}
       ]
     },
     "suppose": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Composante neuropathique, on passe à la suite."},
         {"personnage": "thomas", "expression": "reflechit", "texte": "Vous n’avez pas besoin de vérifier ?"}
       ],
       "fin": {"ton": "mal", "titre": "Une supposition, pas un constat",
               "texte": "À chaque embranchement, on répond avec ce que l’examen a donné, pas avec ce qu’on suppose. Une douleur qui descend dans la jambe ne dit pas, à elle seule, quel déficit il y a."}
     },
     "traite": {
       "repliques": [
         {"personnage": "osteo", "expression": "sourire", "texte": "Allongez-vous, on verra bien comment ça réagit."},
         {"personnage": "thomas", "expression": "inquiet", "texte": "Et si c’est le nerf ?"}
       ],
       "fin": {"ton": "mal", "titre": "Traiter avant de savoir",
               "texte": "Si l’on ne sait pas répondre à un embranchement, c’est qu’il manque un élément d’examen. C’est le moment de le chercher, plutôt que de commencer à traiter : ici, la réponse peut aussi bien mener à l’urgence qu’à une prise en charge."}
     },
     "examine": {
       "repliques": [
         {"personnage": "osteo", "expression": "attention", "texte": "Avant de choisir quoi que ce soit, je regarde ce que fait votre nerf."},
         {"personnage": "thomas", "expression": "soulage", "texte": "D’accord. Comme ça, on saura."}
       ],
       "fin": {"ton": "bien", "titre": "L’arbre comme filet",
               "texte": "L’embranchement sans réponse a montré ce qui manquait à l’examen. Déficit sévère ou qui s’aggrave, déficit modéré et stable avec des signes concordants, ou rien : chaque réponse mène à une branche différente."}
     }
   }}$j$::jsonb,
   NULL, 0, 0),

  (v_ch, 'tri_drapeaux', 'Ça décide ?',
   'Sept éléments d’un dossier. Lesquels décident vraiment de la conduite ?',
   $j${"niveaux": ["Ça décide", "Ça décide rarement"], "items": [
     {"label": "Une anesthésie en selle retrouvée à l’anamnèse.", "niveau": "Ça décide",
      "feedback": "La sécurité d’abord : c’est le premier embranchement, et il peut clore l’arbre."},
     {"label": "« Discopathie L4-L5 » sur le compte rendu d’IRM.", "niveau": "Ça décide rarement",
      "feedback": "Le nom du tissu ne décide presque jamais de la conduite."},
     {"label": "Une douleur qui centralise en extension répétée.", "niveau": "Ça décide",
      "feedback": "La réponse au mouvement : elle donne la direction de la première intention."},
     {"label": "Une douleur proportionnée, modifiable par la position.", "niveau": "Ça décide",
      "feedback": "Le comportement de la douleur : il oriente vers le mécanisme."},
     {"label": "« Arthrose des facettes » sur la radiographie.", "niveau": "Ça décide rarement",
      "feedback": "Un nom de tissu, encore : il ne dit ni le mécanisme ni le profil."},
     {"label": "Le patient a l’air jeune et en forme.", "niveau": "Ça décide rarement",
      "feedback": "C’est même la raison classique de sauter le tri de sécurité."},
     {"label": "La technique que vous maîtrisez le mieux.", "niveau": "Ça décide rarement",
      "feedback": "Commencer par elle, c’est ne pas avoir choisi de profil de traitement."}
   ]}$j$::jsonb,
   NULL, 0, 1);

  -- L’arbre reste l’exercice final, après la dernière section.
  UPDATE public.region_chapter_activities
     SET order_index = 1
   WHERE chapter_id = v_ch AND kind = 'arbre_decision';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Arbre : % activité(s)', v_n; END IF;

  -- Visuels interactifs.
  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"comparatif","paragraphe":1,"titre":"Deux usages de l’arbre",
       "colonnes":["En apprentissage","En consultation"],
       "lignes":[
         {"critere":"Ce qu’il montre","a":"Où se joue réellement une décision","b":"Un filet : l’embranchement auquel on ne sait pas répondre"},
         {"critere":"Ce qu’on en retient","a":"Presque jamais sur le nom du tissu ; presque toujours sur la sécurité, le comportement de la douleur et la réponse au mouvement","b":"Il manque un élément d’examen : le chercher, plutôt que commencer à traiter"}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Comment s’en servir';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Comment s’en servir » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":1,"remplace":true,"titre":"Les embranchements qu’on saute",
       "intro":"Sa valeur : rendre visibles les embranchements qu’on saute sans s’en apercevoir.",
       "cartes":[
         {"emoji":"🛡️","titre":"Le tri de sécurité","texte":"Passé parce que le patient a l’air jeune et en forme."},
         {"emoji":"⚙️","titre":"La question du mécanisme","texte":"Jamais posée."},
         {"emoji":"🎯","titre":"Le profil de traitement","texte":"Pas choisi, parce qu’on a commencé par la technique qu’on maîtrise le mieux."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Ce que l’arbre n’est pas';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Ce que l’arbre n’est pas » : % section(s)', v_n; END IF;

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html,
       'presque jamais sur le nom du tissu, presque toujours sur la sécurité, le comportement de la douleur et la réponse au mouvement',
       '<mark>presque jamais sur le nom du tissu, presque toujours sur la sécurité, le comportement de la douleur et la réponse au mouvement</mark>'),
       'c’est qu’il manque un élément d’examen', '<strong>c’est qu’il manque un élément d’examen</strong>')
   WHERE chapter_id = v_ch AND title = 'Comment s’en servir' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html,
       'Ce n’est pas un algorithme validé', '<strong>Ce n’est pas un algorithme validé</strong>'),
       'il rend visibles les embranchements qu’on saute sans s’en apercevoir',
       '<mark>il rend visibles les embranchements qu’on saute sans s’en apercevoir</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce que l’arbre n’est pas' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

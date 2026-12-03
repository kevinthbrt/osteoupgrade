-- Vingt-quatrième chapitre mis en scène : « Le rachis lombaire opéré »
-- (slug rachis-opere), partie « Répertoire des tableaux cliniques ». Voir
-- docs/PARCOURS_ANIMES.md.
--
-- Le chapitre avait un QCM (« Un patient arthrodésé vous consulte »), placé
-- désormais après « Ce qu'on propose ». Un personnage par section ;
-- ouverture « Le mot sur le compte rendu » avec M. Dupont ; vrai-faux « Ce
-- qu'on cherche » ; histoire à choix « La cicatrice » avec Mme Martin
-- (fièvre après une opération récente) ; « Que dites-vous ? » « Plus
-- jamais mal ? ». Visuels : l'ancien et le nouveau nom comparés, les quatre
-- axes de l'examen en cartes, les situations qui imposent un avis à cocher.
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
   WHERE m.slug = 'lombaire' AND c.slug = 'rachis-opere';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre rachis-opere absent';
  END IF;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Le mot a changé, et cela compte', 'dupont', 'inquiet',
       '« Échec de la chirurgie du dos. » Je l’ai lu dix fois sur mes papiers.'),
      ('Ce qu’on cherche à l’examen', 'dupont', 'raconte',
       'Après l’opération, j’ai été bien deux ans. Et puis c’est revenu, plus haut.'),
      ('Ce qui impose un avis', 'osteo', 'attention',
       'Opéré récemment, et de la fièvre : on ne traite pas, on adresse.'),
      ('Ce qu’on propose', 'dupont', 'soulage',
       'Marcher une heure sans m’arrêter : voilà ce qu’on a écrit ensemble.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 4 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 4', v_n;
  END IF;

  -- Le QCM existant passe après « Ce qu'on propose ».
  UPDATE public.region_chapter_activities
     SET order_index = 3, after_section = 3
   WHERE chapter_id = v_ch AND title = 'Un patient arthrodésé vous consulte';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'QCM existant : % trouvé(s) sur 1', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Le mot sur le compte rendu', 'Ce qu’on cherche', 'La cicatrice', 'Plus jamais mal ?');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Le mot sur le compte rendu', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "dupont", "expression": "inquiet", "texte": "Sur mon dossier, c’est écrit : « syndrome d’échec de la chirurgie du dos ». Alors l’échec, c’est moi ?"},
     {"personnage": "osteo", "expression": "attention", "texte": "Ce nom-là a été abandonné, justement parce qu’il désigne un échec et un coupable. On parle aujourd’hui de syndrome douloureux rachidien persistant."},
     {"personnage": "dupont", "expression": "reflechit", "texte": "Ça ne change pas grand-chose à ma douleur."},
     {"personnage": "osteo", "expression": "debout", "texte": "Non. Mais ça change la façon de la regarder. Racontez-moi : l’opération, ce que vous aviez avant, et ce qui domine maintenant."},
     {"personnage": "dupont", "expression": "raconte", "texte": "Avant, c’était la jambe. Ça, l’opération l’a réglé. Deux ans tranquille. Maintenant, c’est plus haut, et dans la fesse."},
     {"personnage": "osteo", "expression": "sourire", "texte": "Deux ans sans douleur, puis une douleur différente : ce n’est pas la même histoire qu’une douleur jamais soulagée. On va chercher d’où elle vient aujourd’hui."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'vrai_faux', 'Ce qu’on cherche',
   'Vrai ou faux ? L’examen d’un patient opéré du rachis.',
   $j${"statements": [
     {"label": "Une douleur réapparue après un intervalle libre s’interprète comme une douleur jamais soulagée.", "correct": false,
      "feedback": "Faux : un intervalle libre suivi d’une réapparition ne s’interprète pas comme une douleur jamais soulagée. D’où l’importance de l’histoire précise."},
     {"label": "La composante neuropathique est rare après une chirurgie rachidienne.", "correct": false,
      "feedback": "Faux : elle est fréquente, et souvent sous-évaluée. Topographie, signes sensitifs, descripteurs, DN4."},
     {"label": "Une arthrodèse reporte la contrainte sur les segments adjacents et sur les hanches.", "correct": true,
      "feedback": "Vrai : ils deviennent souvent la source de la plainte actuelle, et c’est la partie la plus accessible au traitement manuel."},
     {"label": "La qualité du montage chirurgical pèse davantage sur l’évolution que l’arrêt prolongé ou les opioïdes au long cours.", "correct": false,
      "feedback": "Faux : c’est l’inverse. L’arrêt prolongé, la procédure en cours, les opioïdes et le découragement pèsent davantage."}
   ]}$j$::jsonb,
   NULL, 1, 1),

  (v_ch, 'scene', 'La cicatrice',
   'Mme Martin a été opérée d’une hernie discale il y a trois semaines. Elle vous appelle.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "martin", "expression": "douleur", "texte": "J’ai de plus en plus mal depuis deux jours. La cicatrice est rouge et chaude, et j’avais de la fièvre hier soir."},
         {"personnage": "martin", "expression": "reflechit", "texte": "On m’a dit que c’était normal d’avoir mal au début. Vous pourriez me prendre cette semaine ?"}
       ],
       "choix": [
         {"label": "Venez jeudi, on travaillera doucement autour de la cicatrice.", "vers": "jeudi"},
         {"label": "Fièvre et cicatrice inflammatoire après une opération récente : appelez votre chirurgien aujourd’hui, il faut écarter une infection.", "vers": "chirurgien"},
         {"label": "Attendez votre consultation de contrôle, dans quinze jours.", "vers": "controle"}
       ]
     },
     "jeudi": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Je vous note jeudi à dix heures."},
         {"personnage": "martin", "expression": "inquiet", "texte": "Et si la fièvre remonte d’ici là ?"}
       ],
       "fin": {"ton": "mal", "titre": "Pas une séance",
               "texte": "Une fièvre, une douleur inflammatoire ou une cicatrice inflammatoire chez un opéré récent font craindre une infection du site opératoire : c’est un avis sans délai, pas une consultation de cabinet."}
     },
     "chirurgien": {
       "repliques": [
         {"personnage": "osteo", "expression": "attention", "texte": "Ce n’est pas à moi de voir ça en premier. Appelez le service qui vous a opérée, aujourd’hui, et dites-leur exactement ce que vous m’avez dit."},
         {"personnage": "martin", "expression": "soulage", "texte": "D’accord. J’appelle tout de suite."}
       ],
       "fin": {"ton": "bien", "titre": "L’avis d’abord",
               "texte": "Fièvre et cicatrice inflammatoire chez une opérée récente : avis sans délai, pour écarter une infection du site opératoire."}
     },
     "controle": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Votre chirurgien vous revoit bientôt, il verra à ce moment-là."},
         {"personnage": "martin", "expression": "reflechit", "texte": "Quinze jours avec de la fièvre, c’est long…"}
       ],
       "fin": {"ton": "mal", "titre": "Un délai de trop",
               "texte": "Une infection du site opératoire ne se surveille pas quinze jours : la fièvre et la cicatrice inflammatoire imposent un avis sans délai."}
     }
   }}$j$::jsonb,
   NULL, 2, 2),

  (v_ch, 'que_dire', 'Plus jamais mal ?',
   'M. Dupont, opéré il y a six ans, commence son programme. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "dupont", "expression": "reflechit",
     "question": "Si je fais bien tout ce que vous me dites, je n’aurai plus mal du tout ?",
     "options": [
       {"label": "Oui, en quelques séances, vous ne sentirez plus rien.", "correct": false, "expression": "soulage",
        "reaction": "Enfin quelqu’un qui me le promet !",
        "feedback": "Une promesse qu’on ne tiendra pas : l’objectif réaliste est un gain de fonction, pas la disparition d’une douleur installée depuis des années."},
       {"label": "L’objectif, c’est que vous fassiez plus de choses, et plus facilement : marcher plus longtemps, reprendre ce qui compte pour vous. On l’écrit, et on vérifie. La douleur peut baisser, mais je ne vous promets pas qu’elle disparaisse.", "correct": true, "expression": "soulage",
        "reaction": "Marcher une heure, déjà, ce serait beaucoup.",
        "feedback": "Un objectif de fonction, écrit et vérifiable. Un patient à qui l’on annonce cet objectif et qui l’atteint va mieux qu’un patient à qui l’on a promis mieux."},
       {"label": "Avec un dos opéré, il n’y a plus grand-chose à faire, il faut vivre avec.", "correct": false, "expression": "inquiet",
        "reaction": "Alors pourquoi je viens ?",
        "feedback": "Le patient opéré n’est pas une contre-indication en soi : segments adjacents, hanches, tissus mous et progression fonctionnelle restent accessibles."}
     ]}$j$::jsonb,
   NULL, 4, 3);

  -- Visuels interactifs.
  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"comparatif","paragraphe":0,"titre":"L’ancien nom et le nouveau",
       "colonnes":["Syndrome d’échec de la chirurgie du dos","Syndrome douloureux rachidien persistant"],
       "lignes":[
         {"critere":"D’où il vient","a":"Traduction de « failed back surgery syndrome »","b":"Proposition publiée en 2021 dans Pain Medicine, reprise dans la perspective de la CIM-11"},
         {"critere":"Ce qu’il nomme","a":"Un échec, et implicitement un responsable","b":"Une douleur qui persiste : type 1 sans chirurgie antérieure, type 2 lorsqu’elle fait suite à une chirurgie"}
       ],
       "pied":"L’ancien terme enferme le patient dans une identité de raté de la chirurgie : ce type de formulation reste des années."}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Le mot a changé, et cela compte';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Le mot a changé » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"jusqua":3,"remplace":true,"titre":"Quatre choses à chercher",
       "cartes":[
         {"emoji":"📋","titre":"L’histoire précise","texte":"Quelle intervention, à quel niveau, quand, pour quelle indication. Le symptôme dominant avant, et celui de maintenant. Un intervalle libre, et sa durée : suivi d’une réapparition, il ne s’interprète pas comme une douleur jamais soulagée."},
         {"emoji":"⚡","titre":"Le mécanisme","texte":"La composante neuropathique est fréquente et souvent sous-évaluée : topographie plausible, signes sensitifs dans le territoire, brûlure et décharge, DN4. Après plusieurs années, chercher aussi les critères de douleur nociplastique, qui changent complètement la conduite."},
         {"emoji":"🦴","titre":"Les segments voisins et les hanches","texte":"Une arthrodèse reporte la contrainte sur les segments adjacents et les hanches, souvent source de la plainte actuelle. C’est la partie la plus accessible au traitement manuel."},
         {"emoji":"🧭","titre":"Le retentissement","texte":"Arrêt prolongé, procédure en cours, opioïdes au long cours, découragement : ils pèsent davantage sur l’évolution que la qualité du montage chirurgical."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Ce qu’on cherche à l’examen';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Ce qu’on cherche » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"compteur","paragraphe":0,"remplace":true,"titre":"Avis ou cabinet ?",
       "intro":"Chez votre patient opéré, cochez ce que vous trouvez.",
       "items":[
         {"label":"Un déficit neurologique nouveau ou qui s’aggrave","fort":true},
         {"label":"Une fièvre, une douleur inflammatoire ou une cicatrice inflammatoire chez un opéré récent","fort":true},
         {"label":"Des signes de queue de cheval","fort":true},
         {"label":"Une douleur qui ne cède dans aucune position chez un patient porteur de matériel","fort":true}
       ],
       "paliers":[{"min":0,"ton":"calme","texte":"Aucune de ces situations : le patient opéré n’est pas une contre-indication en soi à la thérapie manuelle."}],
       "si_fort":{"ton":"alerte","texte":"Avis sans délai. La fièvre ou la cicatrice inflammatoire chez un opéré récent font craindre une infection du site opératoire."}}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Ce qui impose un avis';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Ce qui impose un avis » : % section(s)', v_n; END IF;

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'lui substitue « syndrome douloureux rachidien persistant »', 'lui substitue <mark>« syndrome douloureux rachidien persistant »</mark>'), 'Il nomme un échec, il désigne implicitement un responsable', '<mark>Il nomme un échec, il désigne implicitement un responsable</mark>')
   WHERE chapter_id = v_ch AND title = 'Le mot a changé, et cela compte' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'Un intervalle libre suivi d’une réapparition ne s’interprète pas comme une douleur jamais soulagée.', '<mark>Un intervalle libre suivi d’une réapparition ne s’interprète pas comme une douleur jamais soulagée.</mark>'), 'Ces éléments pèsent davantage sur l’évolution que la qualité du montage chirurgical.', '<mark>Ces éléments pèsent davantage sur l’évolution que la qualité du montage chirurgical.</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qu’on cherche à l’examen' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'qui font craindre une infection du site opératoire', '<span class="alerte">qui font craindre une infection du site opératoire</span>'), 'le patient opéré n’est pas une contre-indication en soi à la thérapie manuelle', '<mark>le patient opéré n’est pas une contre-indication en soi à la thérapie manuelle</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qui impose un avis' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'pilotée par la capacité et non par la douleur', '<mark>pilotée par la capacité et non par la douleur</mark>'), 'l’objectif réaliste est un gain de fonction et une réduction de l’incapacité', '<mark>l’objectif réaliste est un gain de fonction et une réduction de l’incapacité</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qu’on propose' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

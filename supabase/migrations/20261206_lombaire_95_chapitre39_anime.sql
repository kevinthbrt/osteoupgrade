-- « L’imagerie lombaire » passe en mode animé (lot 5).
--
-- Thomas, M. Dupont et Mme Martin : ouverture « Pour être sûr », tri
-- « Imagerie ou pas ? », vrai-faux « L’IRM qui rassure ? », tri « Banal ou
-- informatif ? », le QCM existant « Ce patient a-t-il besoin d’une
-- imagerie ? », histoire à choix « Le compte rendu ». Visuels : les
-- indications à cocher, imagé tôt ou pas comparés, la spirale de l’IRM en
-- frise, les trois règles de lecture en cartes, la réponse en trois temps et
-- la reprise de l’IRM en frises.
--
-- Vérifié à la source : HAS 2019 (pas d’imagerie dans l’épisode aigu sans
-- drapeau rouge ; IRM, ou scanner si contre-indication, au-delà de trois
-- mois ; expliquer l’absence de corrélation radio-clinique), Chou 2009
-- (Lancet), Brinjikji 2015 (dégénérescence discale à 68 %, protrusion à
-- 33 % à quarante ans). Rejouable.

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
   WHERE m.slug = 'lombaire' AND c.slug = 'imagerie';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre imagerie absent';
  END IF;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Les indications réelles', 'osteo', 'attention',
       'Quatre situations justifient une imagerie. En dehors, elle nuit.'),
      ('Pourquoi elle nuit', 'scientifique', 'presente',
       'Une IRM trouve toujours quelque chose. Même chez ceux qui n’ont jamais eu mal.'),
      ('Lire un compte rendu sans se faire conduire', 'dupont', 'reflechit',
       'Sur mon compte rendu, il y a écrit « discopathie » et « Modic ». C’est grave ?'),
      ('Répondre à la demande d’imagerie', 'osteo', 'sourire',
       'Reconnaître la demande, expliquer, et donner le critère qui la rendra utile.'),
      ('Le patient qui arrive avec son IRM', 'martin', 'inquiet',
       'J’ai apporté mon IRM. Vous allez la regarder ?')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 5 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 5', v_n;
  END IF;

  -- Le QCM existant passe après la section sur la demande d’imagerie.
  UPDATE public.region_chapter_activities
     SET order_index = 4, after_section = 3
   WHERE chapter_id = v_ch AND title = 'Ce patient a-t-il besoin d’une imagerie ?';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'QCM existant : % trouvé(s) sur 1', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Pour être sûr', 'Imagerie ou pas ?', 'L’IRM qui rassure ?', 'Banal ou informatif ?', 'Le compte rendu');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Pour être sûr', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "thomas", "expression": "inquiet", "texte": "Ça fait dix jours que j’ai mal. Il me faudrait une IRM, pour être sûr qu’il n’y a rien."},
     {"personnage": "osteo", "expression": "sourire", "texte": "Vous voulez savoir ce qu’il y a, c’est normal."},
     {"personnage": "osteo", "expression": "attention", "texte": "Mais une IRM montre chez presque tout le monde des images d’usure, y compris chez des gens qui n’ont jamais eu mal. Dans votre cas, elle ne changerait pas le traitement."},
     {"personnage": "thomas", "expression": "reflechit", "texte": "Et si ça ne passe pas ?"},
     {"personnage": "osteo", "expression": "debout", "texte": "Si vous n’allez pas mieux d’ici quelques semaines, ou si l’un des signes que je vais vous donner apparaît, elle deviendra utile et je vous adresserai."},
     {"personnage": "thomas", "expression": "soulage", "texte": "D’accord. Au moins, je sais quand m’inquiéter."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'tri_drapeaux', 'Imagerie ou pas ?',
   'Six patients lombalgiques. Une imagerie se justifie-t-elle ?',
   $j${"niveaux": ["Imagerie indiquée", "Pas d’imagerie"], "items": [
     {"label": "Lombalgie aiguë depuis dix jours, sans aucun signe d’alerte.", "niveau": "Pas d’imagerie",
      "feedback": "Dans l’épisode aigu sans drapeau rouge, l’imagerie n’est pas indiquée."},
     {"label": "Antécédent de cancer du sein, douleur lombaire nouvelle.", "niveau": "Imagerie indiquée",
      "feedback": "Un antécédent de cancer fait suspecter une pathologie spécifique."},
     {"label": "Sciatique aiguë depuis trois semaines, examen neurologique normal, aucune infiltration envisagée.", "niveau": "Pas d’imagerie",
      "feedback": "Avec ou sans radiculalgie, l’épisode aigu sans drapeau rouge ne justifie pas d’imagerie."},
     {"label": "Faiblesse d’un releveur du pied qui s’aggrave d’une semaine à l’autre.", "niveau": "Imagerie indiquée",
      "feedback": "Un déficit neurologique significatif ou progressif."},
     {"label": "Sciatique persistante, une infiltration épidurale est envisagée.", "niveau": "Imagerie indiquée",
      "feedback": "Un projet interventionnel : le bilan avant le geste."},
     {"label": "Lombalgie qui dure depuis quatre mois, sans signe d’alerte.", "niveau": "Imagerie indiquée",
      "feedback": "Au-delà de trois mois, la HAS recommande une IRM. Elle ferme le doute sur une cause passée inaperçue, et s’accompagne de l’explication sur l’absence de corrélation systématique entre images et symptômes."}
   ]}$j$::jsonb,
   NULL, 1, 0),

  (v_ch, 'vrai_faux', 'L’IRM qui rassure ?',
   'Vrai ou faux ? Ce que l’imagerie précoce change.',
   $j${"statements": [
     {"label": "Dans la lombalgie sans drapeau rouge, l’imagerie précoce améliore la douleur et la fonction.", "correct": false,
      "feedback": "Faux : la méta-analyse de Chou ne retrouve aucune différence sur la douleur, la fonction ou la qualité de vie."},
     {"label": "Chez des quarantenaires qui n’ont jamais eu mal, une dégénérescence discale est fréquente.", "correct": true,
      "feedback": "Vrai : la revue de Brinjikji la retrouve chez une majorité d’entre eux."},
     {"label": "Les patients imagés tôt reprennent le travail plus vite.", "correct": false,
      "feedback": "Faux : les cohortes retrouvent des arrêts plus longs et un recours chirurgical plus fréquent."},
     {"label": "Les patients imagés tôt reçoivent davantage d’examens et d’interventions.", "correct": true,
      "feedback": "Vrai : c’est le seul écart retrouvé entre les groupes dans la méta-analyse de Chou."}
   ]}$j$::jsonb,
   'L’image devient une explication, l’explication une inquiétude, et l’inquiétude un comportement d’évitement.',
   2, 1),

  (v_ch, 'tri_drapeaux', 'Banal ou informatif ?',
   'Sept mots de compte rendu. Lesquels pèsent vraiment ?',
   $j${"niveaux": ["Fréquent et peu informatif", "Plus informatif"], "items": [
     {"label": "Discopathie", "niveau": "Fréquent et peu informatif", "feedback": "Banal, y compris chez les sujets sans douleur."},
     {"label": "Protrusion discale", "niveau": "Fréquent et peu informatif", "feedback": "Environ un tiers des sujets sans douleur de quarante ans."},
     {"label": "Arthrose facettaire", "niveau": "Fréquent et peu informatif", "feedback": "Fréquente et peu informative."},
     {"label": "Modic", "niveau": "Fréquent et peu informatif", "feedback": "Fréquent et peu informatif."},
     {"label": "Hernie extrudée, au niveau et du côté que l’examen désigne", "niveau": "Plus informatif", "feedback": "Concordante avec la clinique : elle devient pertinente."},
     {"label": "Sténose serrée, chez un patient qui a une claudication correspondante", "niveau": "Plus informatif", "feedback": "L’image et la clinique se rejoignent."},
     {"label": "Lyse isthmique", "niveau": "Plus informatif", "feedback": "Plus informative, à confronter elle aussi à l’examen."}
   ]}$j$::jsonb,
   'Une image ne devient pertinente que si elle correspond au niveau et au côté que l’examen a désignés.',
   3, 2),

  (v_ch, 'scene', 'Le compte rendu',
   'Mme Martin arrive avec son IRM, prescrite par un autre praticien. Lombalgie commune, aucun signe d’alerte.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "martin", "expression": "inquiet", "texte": "J’ai mon IRM. C’est écrit « discopathie dégénérative, arthrose facettaire ». C’est pour ça que j’ai mal ?"}
       ],
       "choix": [
         {"label": "Pas besoin de la regarder : on fait le traitement.", "vers": "ignorer"},
         {"label": "Oui, c’est cette usure qui vous fait mal.", "vers": "confirmer"},
         {"label": "Regardons-la ensemble. Ces mots décrivent des images très fréquentes, même chez des gens qui n’ont pas mal. Elles ne correspondent pas à ce que je trouve à l’examen, et elles ne changent rien au traitement.", "vers": "reprendre"}
       ]
     },
     "ignorer": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "On n’en a pas besoin, allongez-vous."},
         {"personnage": "martin", "expression": "reflechit", "texte": "J’ai attendu trois semaines pour l’avoir, quand même…"}
       ],
       "fin": {"ton": "mal", "titre": "Un document ignoré",
               "texte": "Le patient l’a payé, attendu et lu. L’ignorer laisse en place les croyances que le compte rendu a installées."}
     },
     "confirmer": {
       "repliques": [
         {"personnage": "osteo", "expression": "attention", "texte": "C’est l’usure, oui."},
         {"personnage": "martin", "expression": "inquiet", "texte": "Alors je ne dois plus rien porter ?"}
       ],
       "fin": {"ton": "mal", "titre": "L’image devient une explication",
               "texte": "Ces images sont fréquentes chez les sujets sans douleur. L’explication devient une inquiétude, et l’inquiétude un comportement d’évitement."}
     },
     "reprendre": {
       "repliques": [
         {"personnage": "osteo", "expression": "sourire", "texte": "Ce sont des mots qui font peur pour décrire des choses banales."},
         {"personnage": "martin", "expression": "soulage", "texte": "Moi qui croyais avoir le dos d’une vieille dame…"}
       ],
       "fin": {"ton": "bien", "titre": "Des mois de croyances désamorcés",
               "texte": "Reprendre le document avec le patient, nommer ce qui est banal, dire ce qui correspond ou non à son tableau, et conclure sur ce que cela change au traitement : le plus souvent, rien."}
     }
   }}$j$::jsonb,
   NULL, 5, 4);

  -- Visuels interactifs.
  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"compteur","paragraphe":0,"remplace":true,"titre":"Une imagerie se justifie-t-elle ?",
       "intro":"Cochez ce que vous retrouvez chez votre patient.",
       "items":[
         {"label":"Une suspicion de pathologie spécifique : faisceau de drapeaux rouges, antécédent de cancer, suspicion de fracture, de spondylodiscite ou de spondyloarthrite"},
         {"label":"Un déficit neurologique significatif ou progressif"},
         {"label":"Un projet interventionnel : bilan préopératoire, ou préalable à une infiltration"},
         {"label":"Une lombalgie qui dure depuis plus de trois mois (la HAS recommande alors une IRM, ou un scanner en cas de contre-indication)"}
       ],
       "paliers":[
         {"min":0,"ton":"calme","texte":"Aucune de ces situations : pas d’imagerie, y compris dans l’épisode aigu avec ou sans radiculalgie."},
         {"min":1,"ton":"attention","texte":"Une imagerie se justifie."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Les indications réelles';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Indications » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[
       {"type":"comparatif","paragraphe":0,"remplace":true,"titre":"Imagé tôt, ou pas : lombalgie sans drapeau rouge",
        "colonnes":["Imagerie précoce","Sans imagerie"],
        "lignes":[
          {"critere":"Douleur, fonction, qualité de vie","a":"Aucune différence","b":"Aucune différence"},
          {"critere":"Examens et interventions","a":"Davantage","b":"Moins"},
          {"critere":"Arrêts de travail (cohortes)","a":"Plus longs","b":"Plus courts"},
          {"critere":"Recours à la chirurgie (cohortes)","a":"Plus fréquent","b":"Moins fréquent"}
        ],
        "pied":"La méta-analyse de Chou (Lancet), puis les études de cohortes."},
       {"type":"frise","paragraphe":1,"titre":"Comment l’image nuit","etapes":[
         {"titre":"Une IRM trouve toujours quelque chose"},
         {"titre":"Ce « quelque chose » devient une explication"},
         {"titre":"L’explication devient une inquiétude"},
         {"titre":"L’inquiétude devient un comportement d’évitement","accent":true,"ton":"alerte"}
       ]}
     ]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Pourquoi elle nuit';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Pourquoi elle nuit » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"remplace":true,"titre":"Trois règles pour lire un compte rendu",
       "cartes":[
         {"emoji":"🩺","titre":"La clinique d’abord, l’image ensuite","texte":"Une image ne devient pertinente que si elle correspond au niveau et au côté que l’examen a désignés."},
         {"emoji":"⚖️","titre":"Distinguer le banal du significatif","texte":"Discopathie, protrusion, arthrose facettaire, Modic sont fréquents et peu informatifs. Une hernie extrudée concordante, une sténose serrée avec claudication correspondante, une lyse isthmique le sont davantage."},
         {"emoji":"🗣️","titre":"Se méfier du vocabulaire","texte":"Les comptes rendus emploient des termes qui alarment les patients pour décrire des situations banales."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Lire un compte rendu sans se faire conduire';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Lire un compte rendu » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"frise","paragraphe":0,"titre":"Une réponse en trois temps","etapes":[
         {"titre":"Reconnaître la demande","texte":"« Vous voulez savoir ce qu’il y a, c’est normal. »"},
         {"titre":"Expliquer le raisonnement","texte":"« Une IRM montre chez presque tout le monde des images d’usure, y compris chez des gens qui n’ont jamais eu mal ; dans votre cas elle ne changerait pas le traitement. »"},
         {"titre":"Donner le critère de déclenchement","texte":"« Si vous n’allez pas mieux d’ici X semaines, ou si l’un de ces signes apparaît, alors elle deviendra utile et je vous adresserai. » Le temps qui manque le plus souvent, et celui qui rassure.","accent":true,"ton":"calme"}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Répondre à la demande d’imagerie';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Répondre » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"frise","paragraphe":0,"remplace":true,"titre":"Reprendre l’IRM avec le patient","etapes":[
         {"titre":"Ne pas ignorer le document","texte":"Le patient l’a payé, attendu et lu."},
         {"titre":"Le reprendre avec lui"},
         {"titre":"Nommer ce qui est banal"},
         {"titre":"Dire ce qui correspond ou non à son tableau"},
         {"titre":"Conclure sur ce que cela change au traitement","texte":"Le plus souvent, rien.","accent":true,"ton":"calme"}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Le patient qui arrive avec son IRM';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Avec son IRM » : % section(s)', v_n; END IF;

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html,
       'Ce n’est pas une question de coût : elle nuit', '<mark>Ce n’est pas une question de coût : elle nuit</mark>'),
       'l’absence de corrélation systématique entre les signes radiologiques et les symptômes', '<mark>l’absence de corrélation systématique entre les signes radiologiques et les symptômes</mark>')
   WHERE chapter_id = v_ch AND title = 'Les indications réelles' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html,
       'une IRM trouve toujours quelque chose', '<mark>une IRM trouve toujours quelque chose</mark>'),
       'chez une majorité de quarantenaires', 'chez <span class="chiffre">une majorité de quarantenaires</span>'),
       'environ un tiers', '<span class="chiffre">environ un tiers</span>')
   WHERE chapter_id = v_ch AND title = 'Pourquoi elle nuit' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'c’est celui qui rassure', '<mark>c’est celui qui rassure</mark>')
   WHERE chapter_id = v_ch AND title = 'Répondre à la demande d’imagerie' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'il désamorce des mois de croyances installées par un compte rendu', '<mark>il désamorce des mois de croyances installées par un compte rendu</mark>')
   WHERE chapter_id = v_ch AND title = 'Le patient qui arrive avec son IRM' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

-- Trentième chapitre mis en scène : « Grossesse et post-partum » (slug
-- lombalgie-grossesse), partie « Situations particulières ». Voir
-- docs/PARCOURS_ANIMES.md.
--
-- Le chapitre n'avait aucune activité. Un personnage par section ;
-- ouverture « C'est normal » avec Mme Martin, dont la belle-fille est
-- enceinte ; tri « Sans attendre ? » ; vrai-faux « Ce qu'on fait » ; QCM
-- « Après l'accouchement ». Visuels : les signes d'alerte en frise par
-- gravité, ce qu'on fait en cartes.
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
   WHERE m.slug = 'lombaire' AND c.slug = 'lombalgie-grossesse';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre lombalgie-grossesse absent';
  END IF;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Fréquente, pas normale pour autant', 'martin', 'raconte',
       'Pendant mes grossesses, on me répondait toujours : « c’est normal ».'),
      ('Ce qui doit alerter', 'osteo', 'attention',
       'Une douleur qui revient par vagues, le ventre qui durcit : maternité, sans attendre.'),
      ('Ce qu’on fait', 'osteo', 'sourire',
       'Allongée sur le côté, avec des coussins : on peut très bien travailler.'),
      ('Après l’accouchement', 'martin', 'reflechit',
       'Porter le bébé, le coucher, l’allaiter : c’est là que j’avais le plus mal.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 4 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 4', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('C’est normal', 'Sans attendre ?', 'Ce qu’on fait', 'Après l’accouchement');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'C’est normal', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "martin", "expression": "raconte", "texte": "Ma belle-fille est enceinte de six mois. Elle a mal au dos, elle dort mal, et tout le monde lui répond que c’est normal."},
     {"personnage": "osteo", "expression": "attention", "texte": "Fréquent, oui : plus de la moitié des femmes enceintes. Mais « normal », ça revient souvent à ne rien lui proposer."},
     {"personnage": "martin", "expression": "reflechit", "texte": "Parce qu’on peut faire quelque chose ?"},
     {"personnage": "osteo", "expression": "sourire", "texte": "Oui : rester active, adapter ses positions, un travail manuel doux, et lui expliquer que sa douleur ne signifie pas un dommage, ni pour elle ni pour le bébé."},
     {"personnage": "martin", "expression": "soulage", "texte": "Je lui dis de vous appeler, alors."},
     {"personnage": "osteo", "expression": "attention", "texte": "Volontiers. Et si un jour la douleur revient par vagues, avec le ventre qui durcit, c’est la maternité d’abord."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'tri_drapeaux', 'Sans attendre ?',
   'Six femmes enceintes, une douleur du dos. Quelle conduite ?',
   $j${"niveaux": ["Urgence ou maternité, sans attendre", "Avis urgent", "Prise en charge au cabinet"], "items": [
     {"label": "Trente-deux semaines, douleur lombaire qui revient par vagues, le ventre durcit à chaque fois.", "niveau": "Urgence ou maternité, sans attendre",
      "feedback": "Une contraction jusqu’à preuve du contraire : orientation vers la maternité sans attendre."},
     {"label": "Vingt semaines, fièvre, brûlures urinaires, douleur à l’ébranlement de la fosse lombaire.", "niveau": "Avis urgent",
      "feedback": "Une pyélonéphrite, plus fréquente pendant la grossesse et plus grave : avis urgent."},
     {"label": "Troisième trimestre, maux de tête inhabituels, troubles visuels, douleur épigastrique en barre.", "niveau": "Urgence ou maternité, sans attendre",
      "feedback": "Des signes possibles de pré-éclampsie : urgence."},
     {"label": "Vingt-quatre semaines, douleur au-dessus du sacrum, mécanique, qui gêne le sommeil.", "niveau": "Prise en charge au cabinet",
      "feedback": "Une lombalgie de la grossesse : rester active, adapter les positions, thérapie manuelle douce, expliquer."},
     {"label": "Vingt-huit semaines, douleur fessière à la marche et dans l’escalier, ASLR positif.", "niveau": "Prise en charge au cabinet",
      "feedback": "Une douleur de ceinture pelvienne : transfert de charge, et une ceinture pelvienne peut soulager les périodes de charge."},
     {"label": "Trente semaines, sciatique avec engourdissement du périnée et difficulté à uriner.", "niveau": "Urgence ou maternité, sans attendre",
      "feedback": "Les règles générales ne changent pas : des signes de queue de cheval imposent l’urgence."}
   ]}$j$::jsonb,
   'Une douleur rythmée, une fièvre avec des signes urinaires, des signes de pré-éclampsie : trois tableaux propres à la grossesse, en plus des drapeaux rouges habituels.',
   1, 1),

  (v_ch, 'vrai_faux', 'Ce qu’on fait',
   'Vrai ou faux ? La prise en charge pendant la grossesse.',
   $j${"statements": [
     {"label": "L’exercice est à éviter pendant la grossesse quand on a mal au dos.", "correct": false,
      "feedback": "Faux : l’exercice adapté est recommandé, et les essais suggèrent qu’il réduit la douleur et les arrêts de travail liés au dos, avec un niveau de preuve encore faible."},
     {"label": "En fin de grossesse, on évite le décubitus dorsal prolongé.", "correct": true,
      "feedback": "Vrai : il peut comprimer la veine cave et provoquer un malaise. Décubitus latéral avec coussins, ou position assise."},
     {"label": "La thérapie manuelle n’a pas sa place pendant la grossesse.", "correct": false,
      "feedback": "Faux : elle a sa place, en mobilisations douces et en travail des tissus mous, dans les positions adaptées."},
     {"label": "Une douleur du dos pendant la grossesse signale un risque pour l’enfant.", "correct": false,
      "feedback": "Faux : le corps change de forme et de charge en quelques mois, la douleur ne signifie pas un dommage, ni pour la mère ni pour l’enfant. Les signes d’alerte, eux, sont précis."}
   ]}$j$::jsonb,
   NULL, 2, 2),

  (v_ch, 'qcm', 'Après l’accouchement',
   'Une jeune mère, trois mois après l’accouchement, a encore mal au dos et au bassin. Qu’est-ce qui fait partie de la prise en charge ?',
   $j${"multiple": true, "options": [
     {"label": "Une reprise d’activité progressive", "correct": true, "feedback": "Oui."},
     {"label": "Travailler les gestes nouveaux : porter l’enfant, le poser dans son lit, l’allaiter dans une position tenable", "correct": true, "feedback": "Oui, ce sont souvent eux qui entretiennent la douleur."},
     {"label": "Un travail de transfert de charge si la douleur de ceinture pelvienne persiste", "correct": true, "feedback": "Oui."},
     {"label": "Une rééducation périnéale en cas de troubles de la continence ou de gêne périnéale", "correct": true, "feedback": "Oui, auprès d’une sage-femme ou d’un kinésithérapeute formé."},
     {"label": "Attendre sans rien faire : tout rentre dans l’ordre seul", "correct": false, "feedback": "Non : la plupart des douleurs s’atténuent dans les mois qui suivent, mais pas toutes, et les gestes du quotidien se travaillent."}
   ]}$j$::jsonb,
   '« C’est normal » n’est pas une prise en charge, ni pendant la grossesse ni après.',
   3, 3);

  -- Visuels interactifs.
  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"frise","paragraphe":0,"jusqua":2,"remplace":true,"titre":"Ce qui doit alerter","etapes":[
       {"titre":"Une douleur lombaire rythmée","ton":"alerte","texte":"Qui revient par vagues, avec un durcissement du ventre, avant le terme : une contraction jusqu’à preuve du contraire. Maternité, sans attendre."},
       {"titre":"Fièvre, brûlures urinaires, douleur à l’ébranlement de la fosse lombaire","ton":"attention","texte":"Une pyélonéphrite, plus fréquente pendant la grossesse et plus grave. Avis urgent."},
       {"titre":"Maux de tête inhabituels, troubles visuels, douleur épigastrique en barre","ton":"alerte","texte":"Surtout au troisième trimestre : signes possibles de pré-éclampsie. Urgence."}
     ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Ce qui doit alerter';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Alerte » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"jusqua":3,"remplace":true,"titre":"Ce qu’on fait",
       "cartes":[
         {"emoji":"🚶‍♀️","titre":"Rester active","texte":"L’exercice adapté est recommandé ; les essais suggèrent qu’il réduit la douleur et les arrêts de travail liés au dos, avec un niveau de preuve encore faible. Marche, natation, renforcement adapté, transfert de charge pour la ceinture pelvienne."},
         {"emoji":"🛋️","titre":"Adapter les positions","texte":"Décubitus latéral avec coussins, ou position assise. En fin de grossesse, on évite le décubitus dorsal prolongé, qui peut comprimer la veine cave et provoquer un malaise."},
         {"emoji":"🤲","titre":"La thérapie manuelle","texte":"Mobilisations douces et travail des tissus mous, dans ces positions. Une ceinture pelvienne peut soulager les périodes de charge en cas de douleur de ceinture pelvienne."},
         {"emoji":"💬","titre":"Expliquer","texte":"Le corps change de forme et de charge en quelques mois ; la douleur ne signifie pas un dommage, ni pour la mère ni pour l’enfant."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Ce qu’on fait';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Ce qu’on fait » : % section(s)', v_n; END IF;

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'Plus de la moitié des femmes enceintes', '<span class="chiffre">Plus de la moitié</span> des femmes enceintes'), 'ce qui revient souvent à ne rien proposer', '<mark>ce qui revient souvent à ne rien proposer</mark>')
   WHERE chapter_id = v_ch AND title = 'Fréquente, pas normale pour autant' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'c’est une contraction jusqu’à preuve du contraire', '<span class="alerte">c’est une contraction jusqu’à preuve du contraire</span>'), 'signes possibles de pré-éclampsie', '<span class="alerte">signes possibles de pré-éclampsie</span>'), 'les questions de queue de cheval restent systématiques devant une radiculalgie', '<mark>les questions de queue de cheval restent systématiques devant une radiculalgie</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qui doit alerter' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'L’exercice adapté est recommandé pendant la grossesse', '<mark>L’exercice adapté est recommandé pendant la grossesse</mark>'), 'la douleur ne signifie pas un dommage, ni pour la mère ni pour l’enfant', '<mark>la douleur ne signifie pas un dommage, ni pour la mère ni pour l’enfant</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qu’on fait' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'l’on travaille les gestes nouveaux du quotidien', 'l’on <mark>travaille les gestes nouveaux du quotidien</mark>')
   WHERE chapter_id = v_ch AND title = 'Après l’accouchement' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

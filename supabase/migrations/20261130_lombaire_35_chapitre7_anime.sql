-- Septième chapitre mis en scène : « Reconnaître une lombalgie
-- inflammatoire » (slug lombalgie-inflammatoire). Voir docs/PARCOURS_ANIMES.md.
--
-- Un personnage par section ; ouverture « Quatre heures du matin » (la guide
-- et le scientifique, sur le rythme inflammatoire) ; un tri « Mécanique ou
-- inflammatoire ? » ; le QCM existant sur les critères ASAS, suivi d'un cas à
-- compter « Combien de critères ? » ; un QCM final « Le bon courrier ».
-- Trait d'union « ce courrier-là », puis mise en évidence du texte, avec
-- vérification que le texte lu ne change pas.
--
-- Le patient jeune de ce chapitre (Thomas, 29 ans) entrera en scène quand sa
-- planche sera livrée ; d'ici là, le chapitre utilise la distribution
-- existante. L'ouverture passera sur le plan ch7-ouverture à sa livraison.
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
   WHERE m.slug = 'lombaire' AND c.slug = 'lombalgie-inflammatoire';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre lombalgie-inflammatoire absent';
  END IF;

  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Ce courrier là', 'Ce courrier-là')
   WHERE chapter_id = v_ch;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Mécanique contre inflammatoire', 'osteo', 'attention',
       'Il se lève à quatre heures pour marcher dans son salon, et ça le soulage : c’est un rythme inflammatoire.'),
      ('Les critères ASAS de lombalgie inflammatoire', 'scientifique', 'presente',
       'Quatre critères sur cinq ne font pas le diagnostic : ils disent où chercher.'),
      ('Ce qu’il faut chercher en plus', 'osteo', 'debout',
       'Un talon douloureux, un psoriasis, un œil rouge : ces questions-là font basculer la suspicion.'),
      ('Fessalgie à bascule', 'bassin', 'perplexe',
       'On me croit bloqué… et si j’étais enflammé ?'),
      ('Ce qu’on écrit au médecin', 'osteo', 'sourire',
       'Des critères nommés, pas une impression : c’est ce courrier-là qui obtient un rendez-vous.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 5 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 5', v_n;
  END IF;

  -- Le QCM existant suit la section sur les critères.
  UPDATE public.region_chapter_activities SET after_section = 1, order_index = 2
   WHERE chapter_id = v_ch AND title = 'Rythme inflammatoire';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'QCM « Rythme inflammatoire » introuvable'; END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Quatre heures du matin', 'Mécanique ou inflammatoire ?', 'Combien de critères ?', 'Le bon courrier');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Quatre heures du matin', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "osteo", "expression": "debout", "texte": "Mon patient de 29 ans se lève à quatre heures du matin pour marcher dans son salon. Il dit que ça le soulage. Bizarre, non ?"},
     {"personnage": "scientifique", "expression": "presente", "texte": "Pas bizarre : inflammatoire. Une douleur mécanique se calme au repos. Celle-là se calme en bougeant."},
     {"personnage": "osteo", "expression": "attention", "texte": "Et sa douleur de fesse, qui passe d’un côté à l’autre ? Mes tests sacro-iliaques étaient positifs."},
     {"personnage": "scientifique", "expression": "presente", "texte": "Peut-être une sacro-iliite. Ce qui tranche, ce n’est pas le test : c’est le rythme, et le terrain."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'tri_drapeaux', 'Mécanique ou inflammatoire ?',
   'Six descriptions de douleur. Quel rythme reconnaissez-vous ?',
   $j${"niveaux": ["Rythme mécanique", "Rythme inflammatoire"], "items": [
     {"label": "Raideur au lever qui passe en dix minutes, douleur qui augmente en fin de journée de travail.", "niveau": "Rythme mécanique",
      "feedback": "Raideur brève, douleur qui suit la charge de la journée : le rythme d’une lombalgie commune."},
     {"label": "Réveillé vers quatre heures du matin, se lève pour marcher dans le salon parce que cela le soulage.", "niveau": "Rythme inflammatoire",
      "feedback": "Douleur maximale en seconde partie de nuit, soulagée par le mouvement : la signature inflammatoire."},
     {"label": "Raideur matinale d’une heure, qui s’améliore après la douche et en bougeant.", "niveau": "Rythme inflammatoire",
      "feedback": "Une raideur qui dure et qui cède à l’activité : orientation inflammatoire."},
     {"label": "Réveillée quand elle se retourne dans son lit, se rendort facilement dans une autre position.", "niveau": "Rythme mécanique",
      "feedback": "Réveil aux changements de position, puis soulagement : c’est mécanique, et banal."},
     {"label": "Mieux après son footing, moins bien après un long week-end au repos.", "niveau": "Rythme inflammatoire",
      "feedback": "Améliorée par l’exercice, pas par le repos : deux critères ASAS à la fois."},
     {"label": "Soulagé allongé, aggravé en portant des charges et en restant penché.", "niveau": "Rythme mécanique",
      "feedback": "Douleur qui augmente à l’effort et cède au repos : rythme mécanique."}
   ]}$j$::jsonb,
   'Le repère le plus simple : une douleur mécanique se calme au repos, une douleur inflammatoire se calme en bougeant.',
   1, 0),

  (v_ch, 'qcm', 'Combien de critères ?',
   'Thomas, 29 ans. Mal au dos depuis cinq mois, apparu sans raison et installé peu à peu vers 27 ans. Il va mieux quand il fait du sport ; le repos ne change rien. Il est réveillé vers cinq heures du matin, et la douleur reste la même une fois levé. Combien de critères ASAS retrouvez-vous ?',
   $j${"options": [
     {"label": "Trois", "correct": false,
      "feedback": "Comptez de nouveau : âge de début, installation progressive, amélioration par l’exercice et absence d’amélioration au repos sont tous présents."},
     {"label": "Quatre", "correct": true,
      "feedback": "Oui : début avant 40 ans, installation progressive, mieux à l’exercice, pas mieux au repos. Il manque le cinquième, puisque la douleur nocturne ne s’améliore pas au lever. Quatre sur cinq : lombalgie inflammatoire selon ASAS."},
     {"label": "Cinq", "correct": false,
      "feedback": "Le critère nocturne exige une amélioration au lever. Ici, la douleur reste la même : il n’est pas rempli."},
     {"label": "Impossible à dire sans imagerie", "correct": false,
      "feedback": "Les critères ASAS sont uniquement cliniques : ils se comptent à l’interrogatoire. L’imagerie vient ensuite, chez le rhumatologue."}
   ], "multiple": false}$j$::jsonb,
   'Les critères s’appliquent à une lombalgie de plus de trois mois. Quatre sur cinq suffisent pour parler de lombalgie inflammatoire et demander un avis.',
   3, 1),

  (v_ch, 'qcm', 'Le bon courrier',
   'Thomas a quatre critères ASAS, une talalgie droite depuis six mois et un oncle spondylarthritique. Quel courrier envoyez-vous à son médecin ?',
   $j${"options": [
     {"label": "« Patient de 29 ans, suspicion de lombalgie inflammatoire, merci de bien vouloir le voir. »", "correct": false,
      "feedback": "Une impression sans critère : ce courrier n’apprend rien au médecin et n’obtient pas de rendez-vous."},
     {"label": "« Patient de 29 ans, lombalgie depuis cinq mois, installation progressive, réveils en seconde partie de nuit, nette amélioration par le sport, aucune par le repos. Talalgie droite depuis six mois, oncle paternel spondylarthritique. Quatre critères ASAS sur cinq. Je vous l’adresse pour avis rhumatologique. »", "correct": true,
      "feedback": "Les critères sont nommés, les éléments associés aussi, et la demande est claire : c’est ce courrier qui obtient un rendez-vous."},
     {"label": "« Patient de 29 ans présentant une spondyloarthrite. Merci de prescrire un HLA-B27 et une IRM des sacro-iliaques. »", "correct": false,
      "feedback": "Vous posez un diagnostic qui ne vous appartient pas et vous dictez les examens. Les critères sélectionnent le patient ; la confirmation revient au rhumatologue."}
   ], "multiple": false}$j$::jsonb,
   NULL,
   4, 4);

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'elle est maximale en seconde partie de nuit et au réveil, elle s’améliore quand le patient bouge', '<mark>elle est maximale en seconde partie de nuit et au réveil, elle s’améliore quand le patient bouge</mark>'), 'Un patient qui se lève à quatre heures du matin pour marcher dans son salon', '<strong>Un patient qui se lève à quatre heures du matin pour marcher dans son salon</strong>')
   WHERE chapter_id = v_ch AND title = 'Mécanique contre inflammatoire' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(replace(replace(replace(body_html, 'plus de trois mois', '<span class="chiffre">plus de trois mois</span>'), 'inférieur à 40 ans', '<span class="chiffre">inférieur à 40 ans</span>'), 'Quatre items sur cinq', '<strong>Quatre items sur cinq</strong>'), '77 %', '<span class="chiffre">77 %</span>'), '91 %', '<span class="chiffre">91 %</span>'), 'Ces critères ne font pas le diagnostic de spondyloarthrite : ils sélectionnent les patients chez qui il faut le chercher', '<mark>Ces critères ne font pas le diagnostic de spondyloarthrite : ils sélectionnent les patients chez qui il faut le chercher</mark>')
   WHERE chapter_id = v_ch AND title = 'Les critères ASAS de lombalgie inflammatoire' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'L’apparition d’une lombalgie chez un patient jeune, avec réveils nocturnes et talalgie, doit déclencher la question', '<mark>L’apparition d’une lombalgie chez un patient jeune, avec réveils nocturnes et talalgie, doit déclencher la question</mark>'), 'La réponse aux anti-inflammatoires non stéroïdiens est un argument fort', '<mark>La réponse aux anti-inflammatoires non stéroïdiens est un argument fort</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qu’il faut chercher en plus' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'régulièrement prise pour un dysfonctionnement sacro-iliaque mécanique', '<span class="alerte">régulièrement prise pour un dysfonctionnement sacro-iliaque mécanique</span>'), 'Ce qui tranche n’est pas le test mais le rythme et le terrain.', '<mark>Ce qui tranche n’est pas le test mais le rythme et le terrain.</mark>')
   WHERE chapter_id = v_ch AND title = 'Fessalgie à bascule' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'nomme les critères retrouvés plutôt que l’impression', '<mark>nomme les critères retrouvés plutôt que l’impression</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qu’on écrit au médecin' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

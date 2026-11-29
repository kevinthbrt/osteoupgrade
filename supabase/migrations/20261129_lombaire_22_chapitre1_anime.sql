-- Premier chapitre mis en scène : « La lombalgie en chiffres, et ce que ces
-- chiffres changent ». Voir docs/PARCOURS_ANIMES.md.
--
-- Le texte des sections ne change pas. On ajoute un personnage par section,
-- une scène d'ouverture en plan illustré, un « Que dites-vous au patient ? »
-- sur la durée d'un épisode, et un vrai-faux sur les trois faits du chapitre.
--
-- L'ouverture est un plan : une scène entière illustrée (plans/ch1-ouverture).
-- À appliquer une fois livrés ce plan et les images dupont/inquiet,
-- scientifique/presente et osteo/attention. Rejouable.

DO $do$
DECLARE
  v_ch UUID;
  v_n INTEGER;
BEGIN
  SELECT c.id INTO v_ch
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE m.slug = 'lombaire' AND c.slug = 'epidemiologie';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre epidemiologie absent';
  END IF;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Le premier problème de santé du monde', 'scientifique', 'presente',
       'Numéro un mondial des années vécues avec incapacité ! Devant la dépression et les céphalées.'),
      ('Ce que devient un épisode', 'dupont', 'soulage',
       'Trois semaines après, je n’ai presque plus mal. C’est vous, ou c’est le temps ?'),
      ('Trois faits qui commandent le reste du parcours', 'disque', 'accuse',
       'Une IRM trouve presque toujours quelque chose. Ça ne veut pas dire que c’est moi !'),
      ('La conséquence pratique', 'osteo', 'attention',
       'Trier d’abord, estimer le risque ensuite. Le nom du tissu, on verra.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 4 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 4', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Le quatrième de la matinée', 'Combien de temps ?', 'Les trois faits');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Le quatrième de la matinée', NULL,
   $j${"plan": "ch1-ouverture", "bulles": "dessous", "repliques": [
     {"personnage": "dupont", "cote": "gauche", "texte": "J’ai mal au dos depuis trois jours. C’est grave, docteur ?"},
     {"personnage": "osteo", "cote": "droite", "texte": "Vous êtes le quatrième ce matin pour le dos. Et c’est justement parce que c’est si fréquent que je sais à quoi m’attendre."},
     {"personnage": "dupont", "cote": "gauche", "texte": "Le quatrième ? Alors je ne suis pas un cas à part…"},
     {"personnage": "osteo", "cote": "droite", "texte": "Non. Et les chiffres vont nous dire quoi surveiller, et ce qu’il ne faut pas craindre."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'que_dire', 'Combien de temps ?',
   'M. Dupont vous pose la question que tous les patients posent. Que lui répondez-vous ?',
   $j${"decor": "cabinet", "personnage": "dupont", "expression": "inquiet",
     "question": "Et ça va durer combien de temps, tout ça ?",
     "options": [
       {"label": "Deux ou trois séances, et ce sera réglé.", "correct": false, "expression": "soulage",
        "reaction": "Parfait ! Et si ça revient, je reviens vous voir.",
        "feedback": "Promettre une guérison rapide et complète, c’est préparer une déception : près de deux tiers des patients déclarent encore une douleur à un an, et les récidives sont fréquentes. Et il retient que la solution, c’est vous."},
       {"label": "La plupart des épisodes s’améliorent nettement en quelques semaines. Il peut rester une gêne, et ça peut revenir : on fait le point dans six semaines, et je vous dis quoi faire si ça recommence.", "correct": true, "expression": "soulage",
        "reaction": "D’accord. Au moins, je sais à quoi m’attendre.",
        "feedback": "Vrai et rassurant : l’amélioration est probable, la gêne résiduelle et la récidive sont annoncées sans dramatiser, et la réévaluation tombe au moment où la trajectoire se joue."},
       {"label": "Avec le dos, on ne sait jamais.", "correct": false, "expression": "douleur",
        "reaction": "Ah… Donc ça pourrait ne jamais passer ?",
        "feedback": "Une incertitude présentée comme une menace nourrit l’inquiétude et l’évitement, alors que l’évolution est le plus souvent favorable."}
     ]}$j$::jsonb,
   NULL, 1, 1),

  (v_ch, 'vrai_faux', 'Les trois faits',
   'Vrai ou faux ? Ces quatre affirmations reprennent les trois faits du chapitre.',
   $j${"statements": [
     {"label": "Chez des quarantenaires sans aucune douleur, l’IRM montre souvent une dégénérescence discale.", "correct": true,
      "feedback": "Vrai : c’est le cas d’une majorité d’entre eux. L’image et la douleur sont faiblement liées."},
     {"label": "La taille d’une hernie prédit mieux l’incapacité à un an que la peur du mouvement.", "correct": false,
      "feedback": "Faux : les facteurs qui prédisent l’incapacité à un an sont surtout psychosociaux, comme la peur du mouvement, le catastrophisme ou une faible attente de guérison."},
     {"label": "La manipulation fait nettement mieux que l’exercice dans la lombalgie commune.", "correct": false,
      "feedback": "Faux : les traitements efficaces ont des effets modestes et comparables entre eux. Le choix du patient à qui on les propose compte davantage."},
     {"label": "Au delà de trois mois, l’amélioration spontanée devient lente.", "correct": true,
      "feedback": "Vrai : l’essentiel de l’amélioration se fait le premier mois, puis la courbe s’aplatit."}
   ]}$j$::jsonb,
   NULL, 2, 2);
END
$do$;

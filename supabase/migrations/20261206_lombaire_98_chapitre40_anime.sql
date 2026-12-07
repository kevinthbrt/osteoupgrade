-- « Réorienter : qui, quand, comment » passe en mode animé (lot 6).
--
-- Thomas, Mme Martin, Mme Lefèvre et M. Dupont : ouverture « Un plateau »,
-- histoire à choix « Demain, sans faute ? », tri « Quel niveau ? », tri
-- « Constat ou impression ? », « Que dites-vous ? » « Vous me laissez
-- tomber ? ». Visuels : les signes du jour même et des quelques jours à
-- cocher, l’avis programmé et les quatre éléments du courrier en cartes, les
-- trois modèles décortiqués, les deux façons de le dire comparées.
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
   WHERE m.slug = 'lombaire' AND c.slug = 'reorientation';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre reorientation absent';
  END IF;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Niveau 1 : le jour même', 'osteo', 'attention',
       'Queue de cheval, déficit qui s’aggrave, anévrisme : les urgences, aujourd’hui.'),
      ('Niveau 2 : sous quelques jours', 'lefevre', 'inquiet',
       'Ce n’est pas urgent, mais il faut voir quelqu’un vite ?'),
      ('Niveau 3 : avis programmé', 'thomas', 'reflechit',
       'Deux mois que ma jambe ne progresse plus…'),
      ('Ce qui fait qu’un courrier fonctionne', 'osteo', 'debout',
       'Des constats, une chronologie, une question, et ce que je continue.'),
      ('Trois modèles', 'osteo', 'sourire',
       'Un modèle par niveau. Les quatre éléments sont dans chacun.'),
      ('Réorienter sans casser la relation', 'dupont', 'inquiet',
       'Vous me laissez tomber ?')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 6 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 6', v_n;
  END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Un plateau', 'Demain, sans faute ?', 'Quel niveau ?', 'Constat ou impression ?', 'Vous me laissez tomber ?');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Un plateau', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "thomas", "expression": "inquiet", "texte": "Huit séances, et ma jambe ne bouge plus depuis trois semaines. Vous allez me lâcher ?"},
     {"personnage": "osteo", "expression": "sourire", "texte": "Non. On a obtenu un vrai mieux, et on est sur un plateau."},
     {"personnage": "osteo", "expression": "attention", "texte": "Il nous manque un avis pour savoir si on continue comme ça ou si on change de stratégie."},
     {"personnage": "thomas", "expression": "reflechit", "texte": "Et vous, vous arrêtez ?"},
     {"personnage": "osteo", "expression": "debout", "texte": "Je continue à vous suivre pendant ce temps. J’écris à votre médecin ce qu’on a fait, ce que ça a donné, et la question qu’on lui pose."},
     {"personnage": "thomas", "expression": "soulage", "texte": "Vu comme ça, c’est une étape, pas un abandon."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'scene', 'Demain, sans faute ?',
   'Mme Martin, lombosciatalgie depuis dix jours. Depuis hier : une zone engourdie au périnée, du mal à uriner, les deux pieds plus faibles.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "martin", "expression": "inquiet", "texte": "Les urgences ? Ce soir, je ne peux pas, j’ai le travail. J’irai demain matin, sans faute."}
       ],
       "choix": [
         {"label": "D’accord, mais demain matin à la première heure.", "vers": "demain"},
         {"label": "Je vous soulage d’abord un peu sur la table, puis vous irez.", "vers": "table"},
         {"label": "Non, c’est aujourd’hui. Je préviens les urgences, je vous écris ce que j’ai trouvé et depuis quand, et vous y allez maintenant.", "vers": "maintenant"}
       ]
     },
     "demain": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Demain matin, alors. Sans faute."},
         {"personnage": "martin", "expression": "soulage", "texte": "Merci, ça m’arrange."}
       ],
       "fin": {"ton": "mal", "titre": "Une orientation conseillée, pas organisée",
               "texte": "Un syndrome de la queue de cheval, même incomplet, relève des urgences le jour même. L’orientation s’organise, elle ne se conseille pas."}
     },
     "table": {
       "repliques": [
         {"personnage": "osteo", "expression": "sourire", "texte": "Allongez-vous, on va relâcher tout ça avant que vous partiez."},
         {"personnage": "martin", "expression": "reflechit", "texte": "Si vous me soignez, c’est que ce n’est pas si grave, alors ?"}
       ],
       "fin": {"ton": "mal", "titre": "Aucun traitement manuel avant avis",
               "texte": "Au niveau 1, on ne traite pas. Le geste retarde la prise en charge et rassure à tort la patiente."}
     },
     "maintenant": {
       "repliques": [
         {"personnage": "osteo", "expression": "attention", "texte": "Ces signes-là ne peuvent pas attendre demain. Voici le courrier : la suspicion, et la chronologie des signes."},
         {"personnage": "martin", "expression": "inquiet", "texte": "D’accord. J’appelle mon mari, j’y vais."}
       ],
       "fin": {"ton": "bien", "titre": "Le jour même, organisé",
               "texte": "Orientation vers les urgences organisée et non simplement conseillée, un courrier qui nomme la suspicion et la chronologie, aucun traitement manuel avant avis."}
     }
   }}$j$::jsonb,
   NULL, 1, 0),

  (v_ch, 'tri_drapeaux', 'Quel niveau ?',
   'Huit patients à réorienter. Quel niveau ?',
   $j${"niveaux": ["Le jour même", "Sous quelques jours", "Avis programmé"], "items": [
     {"label": "Anesthésie en selle et difficulté à uriner depuis hier.", "niveau": "Le jour même",
      "feedback": "Un syndrome de la queue de cheval, même incomplet."},
     {"label": "Antécédent de cancer, lombalgie nouvelle.", "niveau": "Sous quelques jours",
      "feedback": "Courrier au médecin traitant ou au spécialiste, avec les constats et la question posée."},
     {"label": "Douleur lombaire intense avec malaise et pâleur.", "niveau": "Le jour même",
      "feedback": "On pense à une fissuration ou une rupture d’anévrisme aortique."},
     {"label": "Déficit moteur modéré, stable d’une séance à l’autre.", "niveau": "Sous quelques jours",
      "feedback": "Modéré et stable : un avis rapide. Sévère ou rapidement progressif : le jour même."},
     {"label": "Déficit moteur qui s’aggrave d’un jour à l’autre.", "niveau": "Le jour même",
      "feedback": "Un déficit sévère ou rapidement progressif ne peut pas attendre."},
     {"label": "Adolescente gymnaste, lombalgie d’extension depuis un mois.", "niveau": "Sous quelques jours",
      "feedback": "Lombalgie d’extension de plus de deux à trois semaines chez l’adolescent sportif."},
     {"label": "Radiculalgie invalidante, plateau après huit semaines de traitement bien conduit.", "niveau": "Avis programmé",
      "feedback": "Au-delà de six à huit semaines : un avis sur la suite, en poursuivant le suivi."},
     {"label": "Patient à risque élevé, aucune évolution à huit semaines.", "niveau": "Avis programmé",
      "feedback": "Pour un accompagnement psychologique ou un programme pluridisciplinaire."}
   ]}$j$::jsonb,
   NULL, 2, 2),

  (v_ch, 'tri_drapeaux', 'Constat ou impression ?',
   'Six lignes de courrier. Lesquelles aident vraiment le confrère ?',
   $j${"niveaux": ["Un constat utile", "Trop vague"], "items": [
     {"label": "« Extension de l’hallux à 4 sur 5 à droite, réflexe achilléen aboli. »", "niveau": "Un constat utile",
      "feedback": "Un constat précis, que le confrère peut comparer au sien."},
     {"label": "« Déficit neurologique. »", "niveau": "Trop vague",
      "feedback": "Une impression : lequel, de quel côté, de quelle importance ?"},
     {"label": "« Merci de voir. »", "niveau": "Trop vague",
      "feedback": "Pas de question : le confrère ne sait pas ce que vous attendez de lui."},
     {"label": "« Amélioration d’environ 30 %, plateau depuis trois semaines. »", "niveau": "Un constat utile",
      "feedback": "La chronologie : ce qui a été fait, avec quel résultat."},
     {"label": "« Le patient va un peu mieux. »", "niveau": "Trop vague",
      "feedback": "Une impression, sans mesure ni chronologie."},
     {"label": "« Je poursuis le suivi en parallèle. »", "niveau": "Un constat utile",
      "feedback": "Dire ce que vous continuez évite les consignes contradictoires."}
   ]}$j$::jsonb,
   NULL, 3, 3),

  (v_ch, 'que_dire', 'Vous me laissez tomber ?',
   'M. Dupont plafonne depuis plusieurs semaines. Vous lui proposez un avis. Que lui dites-vous ?',
   $j${"decor": "cabinet", "personnage": "dupont", "expression": "inquiet",
     "question": "Un avis ailleurs ? Alors vous me laissez tomber ?",
     "options": [
       {"label": "Je crains de ne plus rien pouvoir pour vous.", "correct": false, "expression": "inquiet",
        "reaction": "Alors c’est sans espoir…",
        "feedback": "C’est précisément la phrase que le patient entend, et qui casse la relation."},
       {"label": "Nous avons obtenu un mieux, nous sommes sur un plateau, et il nous manque un avis pour savoir si on continue comme ça ou si on change de stratégie. Je continue à vous suivre pendant ce temps.", "correct": true, "expression": "soulage",
        "reaction": "D’accord. On continue ensemble, et on demande un avis.",
        "feedback": "Les deux prises en charge peuvent coexister. Et si la date de réévaluation avait été annoncée dès la première séance, ce moment était attendu."},
       {"label": "Allez voir votre médecin, et revenez quand vous aurez sa réponse.", "correct": false, "expression": "reflechit",
        "reaction": "Je ne reviens qu’après, alors ?",
        "feedback": "Réorienter n’interrompt pas nécessairement le suivi : les deux prises en charge peuvent coexister."}
     ]}$j$::jsonb,
   NULL, 4, 5);

  -- Visuels interactifs.
  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"compteur","paragraphe":0,"remplace":true,"titre":"Le jour même ?",
       "intro":"Cochez ce que vous retrouvez.",
       "items":[
         {"label":"Un syndrome de la queue de cheval, même incomplet"},
         {"label":"Un déficit moteur sévère ou rapidement progressif"},
         {"label":"Une suspicion d’infection rachidienne, avec fièvre ou terrain à risque"},
         {"label":"Une suspicion de fissuration ou de rupture d’anévrisme aortique"},
         {"label":"Une douleur abdominale ou lombaire intense, avec malaise, pâleur ou instabilité"}
       ],
       "paliers":[
         {"min":0,"ton":"calme","texte":"Aucun signe du niveau 1."},
         {"min":1,"ton":"alerte","texte":"Les urgences, le jour même. Aucun traitement manuel avant avis."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Niveau 1 : le jour même';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Niveau 1 » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"compteur","paragraphe":0,"remplace":true,"titre":"Sous quelques jours ?",
       "intro":"Aucun signe du niveau 1. Cochez ce que vous retrouvez.",
       "items":[
         {"label":"Un antécédent de cancer avec une lombalgie nouvelle"},
         {"label":"Un faisceau évoquant une fracture vertébrale"},
         {"label":"Quatre critères ASAS sur cinq chez un sujet jeune"},
         {"label":"Un déficit moteur modéré et stable"},
         {"label":"Une douleur non mécanique persistante"},
         {"label":"Une lombalgie fébrile sans signe de gravité immédiate"},
         {"label":"Un adolescent sportif avec une lombalgie d’extension de plus de deux à trois semaines"}
       ],
       "paliers":[
         {"min":0,"ton":"calme","texte":"Aucun signe du niveau 2."},
         {"min":1,"ton":"attention","texte":"Un avis rapide : courrier au médecin traitant ou au spécialiste concerné."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Niveau 2 : sous quelques jours';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Niveau 2 » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"remplace":true,"titre":"L’avis programmé",
       "cartes":[
         {"emoji":"🦵","titre":"Une radiculalgie qui persiste","texte":"Invalidante au-delà de six à huit semaines de traitement bien conduit."},
         {"emoji":"🚶","titre":"Une sténose qui limite","texte":"Un retentissement fonctionnel important malgré le traitement conservateur."},
         {"emoji":"💉","titre":"Un tableau en extension résistant","texte":"Il peut relever d’un bloc diagnostique."},
         {"emoji":"🧠","titre":"Un patient à risque élevé qui n’évolue pas","texte":"À six à huit semaines : un accompagnement psychologique ou un programme pluridisciplinaire."},
         {"emoji":"🩺","titre":"Une cause viscérale ou gynécologique chronique","texte":"Quand on la suspecte."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Niveau 3 : avis programmé';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Niveau 3 » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"cartes","paragraphe":0,"remplace":true,"titre":"Les quatre éléments d’un courrier qui fonctionne",
       "cartes":[
         {"emoji":"🔍","titre":"Des constats, pas des impressions","texte":"« Extension de l’hallux à 4 sur 5 à droite, réflexe achilléen aboli » plutôt que « déficit neurologique »."},
         {"emoji":"🗓️","titre":"Une chronologie","texte":"Depuis quand, comment cela évolue, ce qui a été fait et avec quel résultat."},
         {"emoji":"❓","titre":"Une question précise","texte":"Ce que vous attendez de ce confrère, pas « merci de voir »."},
         {"emoji":"🤝","titre":"Ce que vous continuez à faire","texte":"Cela évite les consignes contradictoires et le patient pris entre deux discours."}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Ce qui fait qu’un courrier fonctionne';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Courrier » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"comparatif","paragraphe":2,"titre":"Les quatre éléments, dans chaque modèle",
       "colonnes":["Urgence","Avis rapide","Avis programmé"],
       "lignes":[
         {"critere":"Les constats","valeurs":["Hypoesthésie périnéale, difficulté à initier la miction, faiblesse bilatérale des releveurs","Antécédent de cancer de la prostate traité en 2019 ; douleur non modifiée par la position, réveils nocturnes non positionnels, pas de déficit","Lasègue positif à 40 degrés, réflexe achilléen diminué, force conservée"]},
         {"critere":"La chronologie","valeurs":["Lombosciatalgie depuis 10 jours, les nouveaux signes depuis hier","Lombalgie nouvelle depuis 5 semaines, d’aggravation progressive","9 semaines ; huit séances, amélioration d’environ 30 %, plateau depuis trois semaines"]},
         {"critere":"La question","valeurs":["Suspicion de syndrome de la queue de cheval : adressée aux urgences ce jour","Avis et discussion d’une imagerie","Avis sur la suite, notamment imagerie et infiltration"]},
         {"critere":"Ce qui se passe ensuite","valeurs":["Elle s’y rend immédiatement","Aucun traitement d’épreuve entrepris","Je poursuis le suivi en parallèle"]}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Trois modèles';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Trois modèles » : % section(s)', v_n; END IF;

  UPDATE public.region_chapter_sections
     SET visuels = $j$[{"type":"comparatif","paragraphe":0,"jusqua":1,"remplace":true,"titre":"Réorienter sans casser la relation",
       "colonnes":["Ce que le patient entend souvent","Ce qu’on peut lui dire"],
       "lignes":[
         {"critere":"La phrase","a":"« Je ne peux plus rien pour vous. »","b":"« Nous avons obtenu X, nous sommes sur un plateau, il nous manque un avis pour savoir si on continue comme ça ou si on change de stratégie. Je continue à vous suivre pendant ce temps. »"},
         {"critere":"Le moment","a":"Vécu comme un abandon","b":"Attendu, si la date de réévaluation a été annoncée dès la première séance"}
       ]}]$j$::jsonb
   WHERE chapter_id = v_ch AND title = 'Réorienter sans casser la relation';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Visuel « Relation » : % section(s)', v_n; END IF;

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html,
       'organisée et non simplement conseillée', '<mark>organisée et non simplement conseillée</mark>'),
       'Aucun traitement manuel avant avis.', '<span class="alerte">Aucun traitement manuel avant avis.</span>')
   WHERE chapter_id = v_ch AND title = 'Niveau 1 : le jour même' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'le dire dans le courrier évite le malentendu', '<mark>le dire dans le courrier évite le malentendu</mark>')
   WHERE chapter_id = v_ch AND title = 'Niveau 2 : sous quelques jours' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(body_html, 'Je poursuis le suivi en parallèle.', '<mark>Je poursuis le suivi en parallèle.</mark>')
   WHERE chapter_id = v_ch AND title = 'Trois modèles' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

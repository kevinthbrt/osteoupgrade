-- Cinquième chapitre mis en scène : « Le syndrome de la queue de cheval »
-- (slug queue-de-cheval). Voir docs/PARCOURS_ANIMES.md.
--
-- Un personnage par section ; ouverture (la guide et le scientifique, sur la
-- rareté et l'enjeu) ; un « Que dites-vous ? » sur la façon de poser la
-- question ; une histoire à choix « Depuis hier » (séance, médecin dans la
-- semaine ou urgences le jour même) ; le vrai-faux existant ferme le chapitre.
-- Mise en évidence du texte, avec vérification que le texte lu ne change
-- pas. L'ouverture passera sur le plan ch5-ouverture quand il sera livré.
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
   WHERE m.slug = 'lombaire' AND c.slug = 'queue-de-cheval';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre queue-de-cheval absent';
  END IF;

  UPDATE public.region_chapters SET anime = true WHERE id = v_ch;

  UPDATE public.region_chapter_sections s
     SET personnage = x.personnage, expression = x.expression, replique = x.replique
    FROM (VALUES
      ('Ce qui se passe', 'scientifique', 'presente',
       'Une grosse hernie médiane comprime toutes les racines à la fois. D’où des signes des deux côtés.'),
      ('Les questions à poser, et comment', 'osteo', 'sourire',
       'Pas « troubles sphinctériens » : « un changement quand vous urinez, même léger ? »'),
      ('Les formes incomplètes sont celles qui comptent', 'osteo', 'attention',
       'N’attendez pas la rétention : à ce stade, on a déjà perdu l’essentiel.'),
      ('Conduite immédiate', 'dupont', 'inquiet',
       'Aux urgences, aujourd’hui ? Pour quelques fourmis ?'),
      ('Le filet de sécurité', 'dupont', 'soulage',
       'C’est noté, et c’est écrit : si j’ai du mal à uriner ou que ça s’engourdit entre les jambes, j’y vais sans attendre.')
    ) AS x(titre, personnage, expression, replique)
   WHERE s.chapter_id = v_ch AND s.title = x.titre;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 5 THEN
    RAISE EXCEPTION 'Personnages : % sections trouvées sur 5', v_n;
  END IF;

  -- Le vrai-faux existant ferme le chapitre.
  UPDATE public.region_chapter_activities SET after_section = 4, order_index = 3
   WHERE chapter_id = v_ch AND title = 'Vrai ou faux';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN RAISE EXCEPTION 'Vrai-faux introuvable'; END IF;

  DELETE FROM public.region_chapter_activities
   WHERE chapter_id = v_ch AND title IN ('Un sur cent mille', 'La bonne question', 'Depuis hier');

  INSERT INTO public.region_chapter_activities (chapter_id, kind, title, prompt, payload, explanation, order_index, after_section) VALUES
  (v_ch, 'scene', 'Un sur cent mille', NULL,
   $j${"decor": "cabinet", "repliques": [
     {"personnage": "osteo", "expression": "debout", "texte": "Le syndrome de la queue de cheval ? Je n’en verrai peut-être jamais un seul."},
     {"personnage": "scientifique", "expression": "presente", "texte": "Un à trois cas pour cent mille par an, c’est rare. Mais ces patients passent souvent par un cabinet comme le vôtre avant d’arriver aux urgences."},
     {"personnage": "osteo", "expression": "attention", "texte": "Et si je passe à côté ?"},
     {"personnage": "scientifique", "expression": "presente", "texte": "Une vessie qui ne récupère pas. Alors on apprend à le chercher chez tous ceux qui ont mal dans la jambe, avec les bons mots."}
   ]}$j$::jsonb,
   NULL, 0, -1),

  (v_ch, 'que_dire', 'La bonne question',
   'M. Dupont a une sciatique depuis quatre jours. Comment vérifiez-vous l’absence de signes de queue de cheval ?',
   $j${"decor": "cabinet", "personnage": "dupont", "expression": "douleur",
     "question": "Ça me lance dans la jambe gauche jusqu’au pied, depuis quatre jours. Vous voulez savoir autre chose ?",
     "options": [
       {"label": "Avez-vous des troubles sphinctériens ?", "correct": false, "expression": "reflechit",
        "reaction": "Des troubles quoi ? Euh… non, je ne crois pas.",
        "feedback": "Le patient ne sait pas ce que le mot désigne et répond non par défaut. Cette formulation produit des réponses négatives à tort."},
       {"label": "Depuis que vous avez mal, avez-vous remarqué un changement quand vous urinez, même léger ? Et quand vous vous essuyez, la sensibilité est-elle la même qu’avant ?", "correct": true, "expression": "inquiet",
        "reaction": "Maintenant que vous le dites… je sens moins bien quand j’urine, depuis hier.",
        "feedback": "Des questions concrètes, dans ses mots à lui, sur ce qui a changé depuis le début de la douleur : c’est ainsi que sortent les signes précoces, jamais rapportés spontanément."},
       {"label": "Pas de souci pour aller aux toilettes ?", "correct": false, "expression": "neutre",
        "reaction": "Non, non, ça va.",
        "feedback": "Trop vague : il pense à la constipation ou à la fréquence, pas à la sensation du passage de l’urine ni à la sensibilité du périnée."}
     ]}$j$::jsonb,
   NULL, 1, 1),

  (v_ch, 'scene', 'Depuis hier',
   'M. Dupont vient de vous dire qu’il sent moins bien quand il urine, depuis hier. À vous de décider.',
   $j${"decor": "cabinet", "debut": "debut", "noeuds": {
     "debut": {
       "repliques": [
         {"personnage": "dupont", "expression": "reflechit", "texte": "Et en m’essuyant, c’est un peu bizarre aussi, comme endormi. Mais c’est surtout la jambe qui me fait mal."},
         {"personnage": "osteo", "expression": "attention", "texte": "Ça a commencé quand, exactement ?"},
         {"personnage": "dupont", "expression": "neutre", "texte": "Hier matin. Je pensais que c’était à cause de la douleur."}
       ],
       "choix": [
         {"label": "On fait une séance douce aujourd’hui, et on voit comment ça évolue d’ici demain.", "vers": "seance"},
         {"label": "Prenez rendez-vous avec votre médecin dans la semaine pour lui en parler.", "vers": "medecin"},
         {"label": "Vous allez aux urgences aujourd’hui. J’écris un courrier, j’appelle pour prévenir, et je vous explique pourquoi.", "vers": "urgences"}
       ]
     },
     "seance": {
       "repliques": [
         {"personnage": "osteo", "expression": "sourire", "texte": "Allongez-vous, on va détendre tout ça en douceur."},
         {"personnage": "dupont", "expression": "soulage", "texte": "Avec plaisir, je ne demande que ça."}
       ],
       "fin": {"ton": "mal", "titre": "Aucune technique en attendant",
               "texte": "Hypoesthésie du périnée et perte de la sensation du passage de l’urine depuis hier : suspicion de queue de cheval incomplète. Aucune manipulation, aucun essai de traitement : la seule action utile est le transfert, le jour même."}
     },
     "medecin": {
       "repliques": [
         {"personnage": "osteo", "expression": "debout", "texte": "Parlez-en à votre médecin, il verra s’il faut faire des examens."},
         {"personnage": "dupont", "expression": "neutre", "texte": "D’accord, je l’appellerai lundi."}
       ],
       "fin": {"ton": "mal", "titre": "Trop tard de quelques jours",
               "texte": "La récupération sphinctérienne est bien meilleure quand la décompression intervient avant la rétention. Conseiller de consulter dans la semaine, c’est laisser passer précisément ce délai."}
     },
     "urgences": {
       "repliques": [
         {"personnage": "dupont", "expression": "inquiet", "texte": "Aux urgences ? Pour quelques fourmis ?"},
         {"personnage": "osteo", "expression": "attention", "texte": "Ces signes veulent dire que des nerfs de la vessie sont comprimés. Pris aujourd’hui, on récupère bien. Attendre, c’est risquer de ne plus la contrôler."},
         {"personnage": "dupont", "expression": "reflechit", "texte": "Alors j’y vais tout de suite. Vous leur avez écrit quoi ?"},
         {"personnage": "osteo", "expression": "debout", "texte": "« Suspicion de syndrome de la queue de cheval », avec la date de chaque signe. Ils sauront tout de suite quoi chercher."}
       ],
       "fin": {"ton": "bien", "titre": "Transfert organisé le jour même",
               "texte": "Urgences le jour même, courrier explicite daté, appel si besoin, et un patient qui a compris pourquoi il n’attend pas : c’est la conduite attendue."}
     }
   }}$j$::jsonb,
   NULL, 2, 3);

  -- Mise en évidence : seules des balises sont ajoutées.
  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_avant
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'un à trois cas pour cent mille par an', '<span class="chiffre">un à trois cas pour cent mille par an</span>'), 'ces patients passent par des cabinets de thérapie manuelle avant d’arriver aux urgences', '<mark>ces patients passent par des cabinets de thérapie manuelle avant d’arriver aux urgences</mark>')
   WHERE chapter_id = v_ch AND title = 'Ce qui se passe' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'obtient des réponses négatives à tort', '<span class="alerte">obtient des réponses négatives à tort</span>'), 'Depuis que vous avez mal, avez-vous remarqué un changement quand vous urinez, même léger', '<mark>Depuis que vous avez mal, avez-vous remarqué un changement quand vous urinez, même léger</mark>')
   WHERE chapter_id = v_ch AND title = 'Les questions à poser, et comment' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html, 'la récupération sphinctérienne est nettement meilleure quand la décompression intervient avant l’installation de la rétention', '<mark>la récupération sphinctérienne est nettement meilleure quand la décompression intervient avant l’installation de la rétention</mark>'), 'la perte de la sensation du passage de l’urine', '<mark>la perte de la sensation du passage de l’urine</mark>')
   WHERE chapter_id = v_ch AND title = 'Les formes incomplètes sont celles qui comptent' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'suspicion de syndrome de la queue de cheval', '<strong>suspicion de syndrome de la queue de cheval</strong>'), 'Aucune manipulation, aucune technique, aucun essai de traitement en attendant.', '<span class="alerte">Aucune manipulation, aucune technique, aucun essai de traitement en attendant.</span>'), 'La seule action utile est le transfert.', '<mark>La seule action utile est le transfert.</mark>')
   WHERE chapter_id = v_ch AND title = 'Conduite immédiate' AND body_html NOT LIKE '%<mark>%';
  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(replace(body_html, 'oralement et par écrit', '<mark>oralement et par écrit</mark>'), 'dix secondes', '<span class="chiffre">dix secondes</span>'), 'aller aux urgences sans attendre le prochain rendez-vous', '<mark>aller aux urgences sans attendre le prochain rendez-vous</mark>')
   WHERE chapter_id = v_ch AND title = 'Le filet de sécurité' AND body_html NOT LIKE '%<mark>%';

  SELECT string_agg(regexp_replace(body_html, '<[^>]+>', '', 'g'), '|' ORDER BY order_index) INTO v_apres
    FROM public.region_chapter_sections WHERE chapter_id = v_ch;
  IF v_avant IS DISTINCT FROM v_apres THEN
    RAISE EXCEPTION 'Le texte lu a changé : mise en évidence annulée';
  END IF;
END
$do$;

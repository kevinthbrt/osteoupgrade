-- Chapitre 14 : la scène d'ouverture « Le verdict » passe sur le plan
-- illustré ch14-ouverture (M. Dupont à gauche, penché pour lire, la guide à
-- droite avec son bloc-notes). Les visages occupent le haut de l'image : les
-- bulles se placent dessous. Rejouable.

DO $do$
DECLARE
  v_n INTEGER;
BEGIN
  UPDATE public.region_chapter_activities a
     SET payload = $j${"plan": "ch14-ouverture", "bulles": "dessous", "repliques": [
       {"personnage": "dupont", "cote": "gauche", "texte": "Alors ? C’est quoi, le verdict ?"},
       {"personnage": "osteo", "cote": "droite", "texte": "Quatre lignes. Un : ça relève de moi, rien de grave à l’examen."},
       {"personnage": "osteo", "cote": "droite", "texte": "Deux : votre douleur vient surtout d’un nerf irrité, donc on dose prudemment. Trois : on commence par calmer."},
       {"personnage": "osteo", "cote": "droite", "texte": "Quatre : un risque moyen que ça traîne, alors on se suit de près, et on parle de ce qui vous inquiète."},
       {"personnage": "dupont", "cote": "gauche", "texte": "Et mon disque, alors ? Vous n’en avez pas parlé."},
       {"personnage": "osteo", "cote": "droite", "texte": "On n’en a pas eu besoin pour décider. C’est tout l’intérêt de la grille."}
     ]}$j$::jsonb
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE a.chapter_id = c.id AND m.slug = 'lombaire' AND c.slug = 'croiser-les-axes'
     AND a.title = 'Le verdict';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Scène « Le verdict » : % trouvée(s) sur 1', v_n;
  END IF;
END
$do$;

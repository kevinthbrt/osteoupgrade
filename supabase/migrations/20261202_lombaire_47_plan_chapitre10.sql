-- Chapitre 10 : la scène d'ouverture « Ça a quitté la cuisse » passe sur le
-- plan illustré ch10-ouverture (Mme Martin à gauche, la guide à droite).
-- Les visages occupent le haut de l'image : les bulles se placent dessous.
-- Rejouable.

DO $do$
DECLARE
  v_n INTEGER;
BEGIN
  UPDATE public.region_chapter_activities a
     SET payload = $j${"plan": "ch10-ouverture", "bulles": "dessous", "repliques": [
       {"personnage": "martin", "cote": "gauche", "texte": "J’ai mal dans le bas du dos, et ça descend dans la fesse et derrière la cuisse."},
       {"personnage": "osteo", "cote": "droite", "texte": "Allongez-vous sur le ventre, et poussez sur vos bras pour vous redresser. Dix fois, tranquillement."},
       {"personnage": "martin", "cote": "gauche", "texte": "Tiens… Ça tire un peu plus dans le bas du dos. Mais la cuisse… je ne la sens plus."},
       {"personnage": "osteo", "cote": "droite", "texte": "La douleur remonte vers la colonne : elle centralise. C’est la meilleure nouvelle que l’examen puisse donner."},
       {"personnage": "martin", "cote": "gauche", "texte": "Alors ce mouvement-là, je peux le refaire chez moi ?"}
     ]}$j$::jsonb
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE a.chapter_id = c.id AND m.slug = 'lombaire' AND c.slug = 'examen-physique'
     AND a.title = 'Ça a quitté la cuisse';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Scène « Ça a quitté la cuisse » : % trouvée(s) sur 1', v_n;
  END IF;
END
$do$;

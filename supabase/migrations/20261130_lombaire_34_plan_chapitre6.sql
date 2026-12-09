-- Chapitre 6 : la scène d'ouverture « Rien ne bouge » passe sur le plan
-- illustré ch6-ouverture (la guide à gauche, M. Dupont à droite). Les
-- visages occupent le haut de l'image : les bulles se placent dessous.
-- Rejouable.

DO $do$
DECLARE
  v_n INTEGER;
BEGIN
  UPDATE public.region_chapter_activities a
     SET payload = $j${"plan": "ch6-ouverture", "bulles": "dessous", "repliques": [
       {"personnage": "osteo", "cote": "gauche", "texte": "Penchez-vous en avant… Et en arrière ? La douleur change ?"},
       {"personnage": "dupont", "cote": "droite", "texte": "Non. Pareil."},
       {"personnage": "osteo", "cote": "gauche", "texte": "Et allongé, quand j’appuie ici, ou quand vous vous tournez ?"},
       {"personnage": "dupont", "cote": "droite", "texte": "Toujours pareil. Elle est là, tout le temps, quoi que je fasse."},
       {"personnage": "osteo", "cote": "gauche", "texte": "Rien ne la modifie… Alors ce n’est peut-être pas votre dos qui parle."}
     ]}$j$::jsonb
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE a.chapter_id = c.id AND m.slug = 'lombaire' AND c.slug = 'douleurs-viscerales-vasculaires'
     AND a.title = 'Rien ne bouge';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Scène « Rien ne bouge » : % trouvée(s) sur 1', v_n;
  END IF;
END
$do$;

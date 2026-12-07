-- Chapitre 15 : la scène d'ouverture « Jusqu'où ? » passe sur le plan
-- illustré ch15-ouverture (Mme Martin à gauche, qui montre sa cuisse au-dessus
-- du genou, la guide à droite). Les visages occupent le haut de l'image : les
-- bulles se placent dessous. Rejouable.

DO $do$
DECLARE
  v_n INTEGER;
BEGIN
  UPDATE public.region_chapter_activities a
     SET payload = $j${"plan": "ch15-ouverture", "bulles": "dessous", "repliques": [
       {"personnage": "martin", "cote": "gauche", "texte": "J’ai une sciatique : ça descend dans la fesse et dans la cuisse."},
       {"personnage": "osteo", "cote": "droite", "texte": "Montrez-moi jusqu’où, avec le doigt."},
       {"personnage": "martin", "cote": "gauche", "texte": "Jusque-là… Ça s’arrête au-dessus du genou. C’est diffus, je ne sais pas trop où."},
       {"personnage": "osteo", "cote": "droite", "texte": "Des fourmillements ? Une zone engourdie ?"},
       {"personnage": "martin", "cote": "gauche", "texte": "Non, rien de tout ça."},
       {"personnage": "osteo", "cote": "droite", "texte": "Alors ce n’est probablement pas une sciatique. C’est une douleur référée, qui vient du dos lui-même. Et ça change ce que je vais vous dire."}
     ]}$j$::jsonb
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE a.chapter_id = c.id AND m.slug = 'lombaire' AND c.slug = 'radiculopathie'
     AND a.title = 'Jusqu’où ?';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Scène « Jusqu’où ? » : % trouvée(s) sur 1', v_n;
  END IF;
END
$do$;

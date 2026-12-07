-- Chapitre 11 : la scène d'ouverture « Ça tire » passe sur le plan illustré
-- ch11-ouverture (Mme Lefèvre à gauche, la guide à droite). Les visages
-- occupent le haut de l'image : les bulles se placent dessous. Rejouable.

DO $do$
DECLARE
  v_n INTEGER;
BEGIN
  UPDATE public.region_chapter_activities a
     SET payload = $j${"plan": "ch11-ouverture", "bulles": "dessous", "repliques": [
       {"personnage": "lefevre", "cote": "gauche", "texte": "Aïe ! Ça tire quand vous levez ma jambe !"},
       {"personnage": "osteo", "cote": "droite", "texte": "Ça tire où ? Derrière la cuisse, ou dans votre douleur habituelle, celle qui descend ?"},
       {"personnage": "lefevre", "cote": "gauche", "texte": "Derrière la cuisse… Comme quand je fais mes étirements, en fait."},
       {"personnage": "osteo", "cote": "droite", "texte": "Et si je relève votre pied, sans bouger la jambe ?"},
       {"personnage": "lefevre", "cote": "gauche", "texte": "Pareil. Ni plus, ni moins."},
       {"personnage": "osteo", "cote": "droite", "texte": "Alors ce sont vos muscles qui tirent, pas votre nerf. Un test qui tire n’est pas un test positif."}
     ]}$j$::jsonb
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE a.chapter_id = c.id AND m.slug = 'lombaire' AND c.slug = 'examen-neurologique'
     AND a.title = 'Ça tire';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Scène « Ça tire » : % trouvée(s) sur 1', v_n;
  END IF;
END
$do$;

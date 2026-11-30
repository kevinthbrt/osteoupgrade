-- Chapitre 5 : la scène d'ouverture « Un sur cent mille » passe sur le plan
-- illustré ch5-ouverture (la guide à gauche, le scientifique à droite). Les
-- visages occupent le haut de l'image : les bulles se placent dessous.
-- Rejouable.

DO $do$
DECLARE
  v_n INTEGER;
BEGIN
  UPDATE public.region_chapter_activities a
     SET payload = $j${"plan": "ch5-ouverture", "bulles": "dessous", "repliques": [
       {"personnage": "osteo", "cote": "gauche", "texte": "Le syndrome de la queue de cheval ? Je n’en verrai peut-être jamais un seul."},
       {"personnage": "scientifique", "cote": "droite", "texte": "Un à trois cas pour cent mille par an, c’est rare. Mais ces patients passent souvent par un cabinet comme le vôtre avant d’arriver aux urgences."},
       {"personnage": "osteo", "cote": "gauche", "texte": "Et si je passe à côté ?"},
       {"personnage": "scientifique", "cote": "droite", "texte": "Une vessie qui ne récupère pas. Alors on apprend à le chercher chez tous ceux qui ont mal dans la jambe, avec les bons mots."}
     ]}$j$::jsonb
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE a.chapter_id = c.id AND m.slug = 'lombaire' AND c.slug = 'queue-de-cheval'
     AND a.title = 'Un sur cent mille';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Scène « Un sur cent mille » : % trouvée(s) sur 1', v_n;
  END IF;
END
$do$;

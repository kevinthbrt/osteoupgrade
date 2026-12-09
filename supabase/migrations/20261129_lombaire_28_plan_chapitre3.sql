-- Chapitre 3 : la scène d'ouverture « Lasègue positif » passe sur le plan
-- illustré ch3-ouverture (la guide à gauche, le scientifique à droite). Les
-- visages occupent le haut de l'image : les bulles se placent dessous.
-- Rejouable.

DO $do$
DECLARE
  v_n INTEGER;
BEGIN
  UPDATE public.region_chapter_activities a
     SET payload = $j${"plan": "ch3-ouverture", "bulles": "dessous", "repliques": [
       {"personnage": "osteo", "cote": "gauche", "texte": "Lasègue positif à 40 degrés ! C’est une hernie, j’en étais sûre."},
       {"personnage": "scientifique", "cote": "droite", "texte": "Positif ? Il l’est chez presque tous ceux qui ont une hernie… et chez beaucoup de ceux qui n’en ont pas."},
       {"personnage": "osteo", "cote": "gauche", "texte": "Alors il ne sert à rien ?"},
       {"personnage": "scientifique", "cote": "droite", "texte": "Il sert énormément… quand il est négatif. Chaque test répond à une seule question. Apprenons laquelle."}
     ]}$j$::jsonb
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE a.chapter_id = c.id AND m.slug = 'lombaire' AND c.slug = 'valeur-des-tests'
     AND a.title = 'Lasègue positif';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Scène « Lasègue positif » : % trouvée(s) sur 1', v_n;
  END IF;
END
$do$;

-- Chapitre 16 : la scène d'ouverture « Le caddie » passe sur le plan illustré
-- ch16-ouverture (M. Dupont à gauche, qui mime son caddie, la guide à droite).
-- Les visages occupent le haut de l'image : les bulles se placent dessous.
-- Rejouable.

DO $do$
DECLARE
  v_n INTEGER;
BEGIN
  UPDATE public.region_chapter_activities a
     SET payload = $j${"plan": "ch16-ouverture", "bulles": "dessous", "repliques": [
       {"personnage": "dupont", "cote": "gauche", "texte": "Je ne fais plus le tour du marché. Au bout de dix minutes, mes jambes sont en plomb."},
       {"personnage": "osteo", "cote": "droite", "texte": "Et quand ça vous prend, vous faites quoi ?"},
       {"personnage": "dupont", "cote": "gauche", "texte": "Je m’assois sur un banc, ou je me penche sur quelque chose. Et au supermarché, avec le caddie, je fais tous les rayons sans problème !"},
       {"personnage": "osteo", "cote": "droite", "texte": "Et à vélo ?"},
       {"personnage": "dupont", "cote": "gauche", "texte": "Aucun souci, je fais vingt kilomètres le dimanche."},
       {"personnage": "osteo", "cote": "droite", "texte": "Le caddie, le banc, le vélo : vos jambes aiment quand vous êtes penché en avant. Je vérifierai vos artères et vos hanches, mais tout pointe vers une sténose."}
     ]}$j$::jsonb
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE a.chapter_id = c.id AND m.slug = 'lombaire' AND c.slug = 'stenose'
     AND a.title = 'Le caddie';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Scène « Le caddie » : % trouvée(s) sur 1', v_n;
  END IF;
END
$do$;

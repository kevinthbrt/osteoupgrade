-- Chapitre 8 : la scène d'ouverture « Ça descend dans la jambe » passe sur
-- le plan illustré ch8-ouverture. Le plan livré montre Thomas (et non
-- M. Dupont) : c'est lui qui parle désormais, à gauche, la guide à droite.
-- Les visages occupent le haut de l'image : les bulles se placent dessous.
-- Rejouable.

DO $do$
DECLARE
  v_n INTEGER;
BEGIN
  UPDATE public.region_chapter_activities a
     SET payload = $j${"plan": "ch8-ouverture", "bulles": "dessous", "repliques": [
       {"personnage": "thomas", "cote": "gauche", "texte": "J’ai une sciatique, ça descend dans la jambe."},
       {"personnage": "osteo", "cote": "droite", "texte": "Montrez-moi avec votre main jusqu’où ça va, au plus loin."},
       {"personnage": "thomas", "cote": "gauche", "texte": "Là. Dans la fesse, et un peu en haut de la cuisse."},
       {"personnage": "osteo", "cote": "droite", "texte": "Ça s’arrête au-dessus du genou ? Alors ce n’est pas la même histoire. On reprend depuis le début, dans l’ordre."}
     ]}$j$::jsonb
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE a.chapter_id = c.id AND m.slug = 'lombaire' AND c.slug = 'anamnese'
     AND a.title = 'Ça descend dans la jambe';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Scène « Ça descend dans la jambe » : % trouvée(s) sur 1', v_n;
  END IF;
END
$do$;

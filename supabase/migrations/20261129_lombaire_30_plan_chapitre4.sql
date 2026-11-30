-- Chapitre 4 : la scène d'ouverture « Trente cases » passe sur le plan
-- illustré ch4-ouverture (la guide à gauche, le scientifique à droite). Les
-- visages occupent le haut de l'image : les bulles se placent dessous.
-- Rejouable.

DO $do$
DECLARE
  v_n INTEGER;
BEGIN
  UPDATE public.region_chapter_activities a
     SET payload = $j${"plan": "ch4-ouverture", "bulles": "dessous", "repliques": [
       {"personnage": "osteo", "cote": "gauche", "texte": "Ma liste des drapeaux rouges : trente items ! Je les coche tous, pour chaque patient."},
       {"personnage": "scientifique", "cote": "droite", "texte": "Dans cette salle d’attente, il y a peut-être un cas grave sur cent. Avec trente cases, vous allez sonner l’alarme toute la journée."},
       {"personnage": "osteo", "cote": "gauche", "texte": "Alors je fais comment ?"},
       {"personnage": "scientifique", "cote": "droite", "texte": "Trois choses déclenchent : un faisceau, un item à forte valeur, ou une évolution qui ne ressemble pas à ce qu’on attend."}
     ]}$j$::jsonb
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE a.chapter_id = c.id AND m.slug = 'lombaire' AND c.slug = 'drapeaux-rouges'
     AND a.title = 'Trente cases';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Scène « Trente cases » : % trouvée(s) sur 1', v_n;
  END IF;
END
$do$;

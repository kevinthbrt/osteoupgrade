-- Chapitre 18 : la scène d'ouverture « Le plan de travail » passe sur le plan
-- illustré ch18-ouverture (Mme Lefèvre à gauche, qui mime le geste vers
-- l'étagère, la guide à droite). Les visages occupent le haut de l'image :
-- les bulles se placent dessous. Rejouable.

DO $do$
DECLARE
  v_n INTEGER;
BEGIN
  UPDATE public.region_chapter_activities a
     SET payload = $j${"plan": "ch18-ouverture", "bulles": "dessous", "repliques": [
       {"personnage": "lefevre", "cote": "gauche", "texte": "Debout à la cuisine, devant le plan de travail, ça me prend en bas du dos, à droite. Je m’assois, et ça passe."},
       {"personnage": "osteo", "cote": "droite", "texte": "Et si vous vous penchez en arrière, pour attraper quelque chose en hauteur ?"},
       {"personnage": "lefevre", "cote": "gauche", "texte": "Là, c’est le pire. Et mon radiologue a écrit « arthrose des facettes ». C’est donc ça ?"},
       {"personnage": "osteo", "cote": "droite", "texte": "À votre âge, presque tout le monde en a sur ses radios, avec ou sans douleur. Ce mot ne me dit pas d’où vient la vôtre."},
       {"personnage": "lefevre", "cote": "gauche", "texte": "Alors on ne sait rien ?"},
       {"personnage": "osteo", "cote": "droite", "texte": "On sait l’essentiel : ce qui l’aggrave, ce qui la soulage. C’est avec ça qu’on va travailler."}
     ]}$j$::jsonb
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE a.chapter_id = c.id AND m.slug = 'lombaire' AND c.slug = 'facettaire'
     AND a.title = 'Le plan de travail';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Scène « Le plan de travail » : % trouvée(s) sur 1', v_n;
  END IF;
END
$do$;

-- Chapitre 13 : la scène d'ouverture « Six semaines » passe sur le plan
-- illustré ch13-ouverture (Mme Martin à gauche, son sac de randonnée sur le
-- dos, la guide à droite). Les visages occupent le haut de l'image : les
-- bulles se placent dessous. Rejouable.

DO $do$
DECLARE
  v_n INTEGER;
BEGIN
  UPDATE public.region_chapter_activities a
     SET payload = $j${"plan": "ch13-ouverture", "bulles": "dessous", "repliques": [
       {"personnage": "martin", "cote": "gauche", "texte": "Semaine 1. Je ne peux même pas me pencher pour mettre mes chaussures."},
       {"personnage": "osteo", "cote": "droite", "texte": "Alors on commence par calmer : les mouvements qui vous soulagent, un peu de travail manuel, des positions adaptées."},
       {"personnage": "martin", "cote": "gauche", "texte": "Semaine 3. Je n’ai presque plus mal, mais je me sens raide, pas sûre de moi."},
       {"personnage": "osteo", "cote": "droite", "texte": "La douleur ne vous bloque plus. On passe à la qualité du mouvement."},
       {"personnage": "martin", "cote": "gauche", "texte": "Semaine 6. Je voudrais reprendre la randonnée, avec mon sac sur le dos."},
       {"personnage": "osteo", "cote": "droite", "texte": "Alors on prépare la randonnée. Même patiente, trois approches : c’est le traitement qui change, pas le diagnostic."}
     ]}$j$::jsonb
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE a.chapter_id = c.id AND m.slug = 'lombaire' AND c.slug = 'profil-reponse'
     AND a.title = 'Six semaines';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Scène « Six semaines » : % trouvée(s) sur 1', v_n;
  END IF;
END
$do$;

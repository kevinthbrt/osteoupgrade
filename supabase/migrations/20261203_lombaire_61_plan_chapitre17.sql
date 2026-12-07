-- Chapitre 17 : la scène d'ouverture « En barre » passe sur le plan illustré
-- ch17-ouverture (Thomas à gauche, la main sur les lombaires, la guide à
-- droite). Les visages occupent le haut de l'image : les bulles se placent
-- dessous. Rejouable.

DO $do$
DECLARE
  v_n INTEGER;
BEGIN
  UPDATE public.region_chapter_activities a
     SET payload = $j${"plan": "ch17-ouverture", "bulles": "dessous", "repliques": [
       {"personnage": "thomas", "cote": "gauche", "texte": "Après une journée assis devant l’écran, j’ai une barre en bas du dos. Et pour me redresser, c’est le pire moment."},
       {"personnage": "osteo", "cote": "droite", "texte": "Et quand vous marchez ?"},
       {"personnage": "thomas", "cote": "gauche", "texte": "Ça passe. Sur internet, ils disent que c’est le disque. C’est ça ?"},
       {"personnage": "osteo", "cote": "droite", "texte": "Peut-être. Personne ne peut l’affirmer à l’examen. Mais on peut trouver le mouvement qui vous soulage. Allongez-vous sur le ventre, et poussez sur vos bras, dix fois."},
       {"personnage": "thomas", "cote": "gauche", "texte": "Tiens… Ça se recentre au milieu, et ça diminue."},
       {"personnage": "osteo", "cote": "droite", "texte": "Voilà ce qui compte : le sens qui vous fait du bien. Lui, on peut le trouver, et il vous dit quoi faire ce soir."}
     ]}$j$::jsonb
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE a.chapter_id = c.id AND m.slug = 'lombaire' AND c.slug = 'discogenique'
     AND a.title = 'En barre';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Scène « En barre » : % trouvée(s) sur 1', v_n;
  END IF;
END
$do$;

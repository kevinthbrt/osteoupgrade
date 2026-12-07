-- Chapitre 2 : la scène d'ouverture « Trois bacs » passe sur le plan illustré
-- ch2-ouverture (M. Dupont à gauche, la guide à droite). Les visages occupent
-- le haut de l'image : les bulles se placent dessous. Rejouable.

DO $do$
DECLARE
  v_n INTEGER;
BEGIN
  UPDATE public.region_chapter_activities a
     SET payload = $j${"plan": "ch2-ouverture", "bulles": "dessous", "repliques": [
       {"personnage": "osteo", "cote": "droite", "texte": "Avant de chercher quel tissu vous fait mal, j’ai une seule question en tête : dans quel bac vous ranger."},
       {"personnage": "dupont", "cote": "gauche", "texte": "Un bac ? Je ne suis pas un dossier !"},
       {"personnage": "osteo", "cote": "droite", "texte": "Trois bacs, pas cinquante. Une maladie à ne pas manquer, un nerf qui souffre, ou un dos douloureux sans cause grave."},
       {"personnage": "dupont", "cote": "gauche", "texte": "Et comment vous savez dans lequel je vais ?"},
       {"personnage": "osteo", "cote": "droite", "texte": "Presque tout se décide pendant que vous me racontez. Allez-y, je vous écoute."}
     ]}$j$::jsonb
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE a.chapter_id = c.id AND m.slug = 'lombaire' AND c.slug = 'classification'
     AND a.title = 'Trois bacs';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Scène « Trois bacs » : % trouvée(s) sur 1', v_n;
  END IF;
END
$do$;

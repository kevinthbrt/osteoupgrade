-- « Grossesse et post-partum » : l’ouverture « C’est normal », racontée par
-- Sophie, passe sur son plan illustré (Sophie à gauche, la guide à droite).
-- Même conversion que la migration 84. Rejouable : ne touche qu’une
-- ouverture encore au format décor.

DO $do$
DECLARE
  v_n INTEGER;
BEGIN
  UPDATE public.region_chapter_activities a
     SET payload = jsonb_build_object(
           'plan', 'ch30-ouverture',
           'bulles', 'dessous',
           'repliques', (
             SELECT jsonb_agg(jsonb_build_object(
                      'personnage', e->>'personnage',
                      'cote', CASE WHEN e->>'personnage' = 'osteo' THEN 'droite' ELSE 'gauche' END,
                      'texte', e->>'texte') ORDER BY i)
               FROM jsonb_array_elements(a.payload->'repliques') WITH ORDINALITY AS t(e, i)))
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE a.chapter_id = c.id AND m.slug = 'lombaire' AND c.slug = 'lombalgie-grossesse'
     AND a.title = 'C’est normal' AND a.after_section = -1
     AND a.payload ? 'decor';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 AND NOT EXISTS (
    SELECT 1 FROM public.region_chapter_activities a
      JOIN public.region_chapters c ON c.id = a.chapter_id
     WHERE c.slug = 'lombalgie-grossesse' AND a.title = 'C’est normal'
       AND a.payload->>'plan' = 'ch30-ouverture') THEN
    RAISE EXCEPTION 'Ouverture « C’est normal » introuvable';
  END IF;
END
$do$;

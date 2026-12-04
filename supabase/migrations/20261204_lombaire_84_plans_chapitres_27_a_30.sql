-- Lot 3 : les scènes d’ouverture des chapitres 27 à 30 passent sur leur plan
-- illustré (patient à gauche, la guide à droite). Les répliques restent
-- celles des chapitres : chacune reçoit son côté, l'expression ne sert plus.
-- Les visages occupent le haut de l'image : les bulles se placent dessous.
-- Rejouable.

DO $do$
DECLARE
  r RECORD;
  v_n INTEGER;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('exercice-mckenzie', 'Lequel je choisis ?', 'ch27-ouverture'),
    ('adjuvants', 'La fenêtre', 'ch28-ouverture'),
    ('education-matching', 'Le dos fragile', 'ch29-ouverture'),
    ('lombalgie-grossesse', 'C’est normal', 'ch30-ouverture')
  ) AS x(chapitre, titre, plan) LOOP
    UPDATE public.region_chapter_activities a
       SET payload = jsonb_build_object(
             'plan', r.plan,
             'bulles', 'dessous',
             'repliques', (
               SELECT jsonb_agg(jsonb_build_object(
                        'personnage', e->>'personnage',
                        'cote', CASE WHEN e->>'personnage' = 'osteo' THEN 'droite' ELSE 'gauche' END,
                        'texte', e->>'texte') ORDER BY i)
                 FROM jsonb_array_elements(a.payload->'repliques') WITH ORDINALITY AS t(e, i)))
      FROM public.region_chapters c
      JOIN public.region_modules m ON m.id = c.module_id
     WHERE a.chapter_id = c.id AND m.slug = 'lombaire' AND c.slug = r.chapitre
       AND a.title = r.titre AND a.after_section = -1;
    GET DIAGNOSTICS v_n = ROW_COUNT;
    IF v_n <> 1 THEN
      RAISE EXCEPTION 'Ouverture % / % : % trouvée(s) sur 1', r.chapitre, r.titre, v_n;
    END IF;
  END LOOP;
END
$do$;

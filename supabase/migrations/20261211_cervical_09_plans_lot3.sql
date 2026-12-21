-- Parcours cervical, lot 3 : plans d'ouverture posés sur les scènes des
-- chapitres 9 à 12, bulles sous l'image.
UPDATE public.region_chapter_activities a
   SET payload = a.payload || jsonb_build_object('plan', p.plan, 'bulles', 'dessous'), updated_at = now()
  FROM public.region_chapters c
  JOIN public.region_modules m ON m.id = c.module_id AND m.slug = 'cervical'
  JOIN (VALUES ('rhumatismes','cervical-ch9-ouverture'),('anamnese','cervical-ch10-ouverture'),
               ('drapeaux-jaunes','cervical-ch11-ouverture'),('examen-physique','cervical-ch12-ouverture')) AS p(slug, plan) ON p.slug = c.slug
 WHERE a.chapter_id = c.id AND a.kind = 'scene' AND a.after_section = -1;

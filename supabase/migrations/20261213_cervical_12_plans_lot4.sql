-- Parcours cervical, lot 4 : plans d'ouverture des chapitres 13 à 16.
UPDATE public.region_chapter_activities a
   SET payload = a.payload || jsonb_build_object('plan', p.plan, 'bulles', 'dessous'), updated_at = now()
  FROM public.region_chapters c
  JOIN public.region_modules m ON m.id = c.module_id AND m.slug = 'cervical'
  JOIN (VALUES ('examen-neurologique','cervical-ch13-ouverture'),
               ('mecanismes-douleur','cervical-ch14-ouverture'),
               ('profil-reponse','cervical-ch15-ouverture'),
               ('croiser-les-axes','cervical-ch16-ouverture')) AS p(slug, plan) ON p.slug = c.slug
 WHERE a.chapter_id = c.id AND a.kind = 'scene' AND a.after_section = -1;

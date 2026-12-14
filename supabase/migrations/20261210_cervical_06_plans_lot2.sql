-- Parcours cervical, lot 2 : les plans d'ouverture livrés sont posés sur les
-- scènes d'ouverture des chapitres 5 à 8.

UPDATE public.region_chapter_activities a
   SET payload = a.payload || jsonb_build_object('plan', p.plan, 'bulles', 'dessous'),
       updated_at = now()
  FROM public.region_chapters c
  JOIN public.region_modules m ON m.id = c.module_id AND m.slug = 'cervical'
  JOIN (VALUES ('traumatisme', 'cervical-ch5-ouverture'),
               ('arteres-cervicales', 'cervical-ch6-ouverture'),
               ('myelopathie', 'cervical-ch7-ouverture'),
               ('douleur-non-cervicale', 'cervical-ch8-ouverture')) AS p(slug, plan) ON p.slug = c.slug
 WHERE a.chapter_id = c.id AND a.kind = 'scene' AND a.after_section = -1;

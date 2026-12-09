-- Le patient des parcours animés s'appelle M. Dupont, comme dans les vidéos
-- OsteoUpgrade. Son identifiant devient `dupont`, pour laisser la place à
-- d'autres patients. L'ancien identifiant `patient` reste accepté par le site
-- (alias dans lib/personnages.ts), cette migration aligne simplement la base.

UPDATE public.region_chapter_sections
   SET personnage = 'dupont'
 WHERE personnage = 'patient';

UPDATE public.region_chapter_activities
   SET payload = replace(payload::text, '"personnage": "patient"', '"personnage": "dupont"')::jsonb
 WHERE payload::text LIKE '%"personnage": "patient"%';

UPDATE public.region_chapter_activities
   SET prompt = replace(prompt, 'M. Bernard', 'M. Dupont')
 WHERE prompt LIKE '%M. Bernard%';

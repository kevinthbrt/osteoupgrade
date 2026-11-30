-- Apostrophes droites restantes dans le texte des sections du parcours
-- lombaire : remplacées par l'apostrophe typographique, uniquement entre deux
-- lettres (les attributs HTML utilisent des guillemets doubles et ne sont
-- pas touchés). Rejouable.

UPDATE public.region_chapter_sections s
   SET body_html = regexp_replace(s.body_html, '([[:alpha:]])''([[:alpha:]])', '\1’\2', 'g'),
       replique = regexp_replace(s.replique, '([[:alpha:]])''([[:alpha:]])', '\1’\2', 'g')
  FROM public.region_chapters c
  JOIN public.region_modules m ON m.id = c.module_id
 WHERE s.chapter_id = c.id AND m.slug = 'lombaire'
   AND (s.body_html ~ '[[:alpha:]]''[[:alpha:]]' OR coalesce(s.replique, '') ~ '[[:alpha:]]''[[:alpha:]]');

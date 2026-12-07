-- Traits d'union manquants dans le parcours lombaire (au-delà, c'est-à-dire,
-- au-dessus, ci-dessous, lui-même, grand-chose…), dans le texte des sections
-- comme dans les activités (consignes, contenus, explications). Les chapitres
-- 2 et 3 avaient déjà été corrigés par la migration 26.
-- Rejouable : une fois corrigé, le motif ne se retrouve plus.

CREATE OR REPLACE FUNCTION pg_temp.traits_union(t TEXT) RETURNS TEXT
LANGUAGE sql IMMUTABLE AS $f$
  SELECT regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(
         regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(
         regexp_replace(regexp_replace(regexp_replace(regexp_replace(regexp_replace(
         t,
         '\m([Aa]u) dessus\M', '\1-dessus', 'g'),
         '\m([Aa]u) dessous\M', '\1-dessous', 'g'),
         '\m([Cc]i) dessous\M', '\1-dessous', 'g'),
         '\m([Cc]i) dessus\M', '\1-dessus', 'g'),
         '\m([Cc]i) après\M', '\1-après', 'g'),
         '\m(lui|elle|soi) même\M', '\1-même', 'g'),
         '\m(eux|elles) mêmes\M', '\1-mêmes', 'g'),
         '\m([Gg]rand) chose\M', '\1-chose', 'g'),
         '\m([Nn]on) malades\M', '\1-malades', 'g'),
         '\m([Ll]à) bas\M', '\1-bas', 'g'),
         '\m([Cc])''est à dire\M', '\1''est-à-dire', 'g'),
         '\m([Cc])’est à dire\M', '\1’est-à-dire', 'g'),
         '\m([Vv]is) à vis\M', '\1-à-vis', 'g'),
         '\m([Aa]u) delà\M', '\1-delà', 'g'),
         '\m([Pp]ar) delà\M', '\1-delà', 'g')
$f$;

UPDATE public.region_chapter_sections s
   SET body_html = pg_temp.traits_union(s.body_html),
       replique = pg_temp.traits_union(s.replique)
  FROM public.region_chapters c
  JOIN public.region_modules m ON m.id = c.module_id
 WHERE s.chapter_id = c.id AND m.slug = 'lombaire'
   AND (s.body_html IS DISTINCT FROM pg_temp.traits_union(s.body_html)
        OR s.replique IS DISTINCT FROM pg_temp.traits_union(s.replique));

UPDATE public.region_chapter_activities a
   SET prompt = pg_temp.traits_union(a.prompt),
       explanation = pg_temp.traits_union(a.explanation),
       payload = pg_temp.traits_union(a.payload::text)::jsonb
  FROM public.region_chapters c
  JOIN public.region_modules m ON m.id = c.module_id
 WHERE a.chapter_id = c.id AND m.slug = 'lombaire'
   AND (a.prompt IS DISTINCT FROM pg_temp.traits_union(a.prompt)
        OR a.explanation IS DISTINCT FROM pg_temp.traits_union(a.explanation)
        OR a.payload::text IS DISTINCT FROM pg_temp.traits_union(a.payload::text));

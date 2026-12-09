-- « Thérapie manuelle lombaire » : le résumé de la revue de Rubinstein
-- (BMJ 2019;364:l689) vérifié sur le texte intégral.
--
-- Contre les traitements recommandés, la revue trouve un soulagement de la
-- douleur similaire à court terme (preuve de qualité modérée) et une petite
-- amélioration de la fonction, cliniquement meilleure (DMS -0,25). Le texte
-- parlait d'une amélioration « modérée » de la fonction et d'un effet « plus
-- faible » sur la douleur. Les effets indésirables observés sont surtout
-- musculosquelettiques, transitoires, d'intensité légère à modérée, et non
-- « mineurs ». Le point clé « supérieur à l'absence de traitement » n'est
-- pas ce que mesure la revue : elle compare la manipulation aux traitements
-- non recommandés, sur lesquels elle fait mieux pour la fonction à court
-- terme. Rejouable.

DO $do$
DECLARE
  v_ch UUID;
  v_n INTEGER;
BEGIN
  SELECT c.id INTO v_ch
    FROM public.region_chapters c
    JOIN public.region_modules m ON m.id = c.module_id
   WHERE m.slug = 'lombaire' AND c.slug = 'therapie-manuelle';
  IF v_ch IS NULL THEN
    RAISE EXCEPTION 'Chapitre therapie-manuelle absent';
  END IF;

  UPDATE public.region_chapter_sections
     SET body_html = replace(replace(body_html,
           ', avec une amélioration modérée de la fonction à court terme et un effet plus faible sur la douleur.',
           ' : un soulagement de la douleur similaire à court terme, et une petite amélioration supplémentaire de la fonction. Face aux interventions non recommandées, la manipulation fait mieux sur la fonction à court terme.'),
           'Les effets indésirables rapportés sont transitoires et mineurs : courbatures, majoration passagère.',
           'Les effets indésirables rapportés sont surtout musculosquelettiques, transitoires, d’intensité légère à modérée : courbatures, raideur, majoration passagère de la douleur.')
   WHERE chapter_id = v_ch AND order_index = 0
     AND body_html LIKE '%amélioration modérée de la fonction%';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 AND NOT EXISTS (
    SELECT 1 FROM public.region_chapter_sections
     WHERE chapter_id = v_ch AND order_index = 0 AND body_html LIKE '%petite amélioration supplémentaire%') THEN
    RAISE EXCEPTION 'Section « Ce que dit la littérature » introuvable';
  END IF;

  UPDATE public.region_chapters
     SET key_points = jsonb_set(key_points, '{0}',
           to_jsonb('La manipulation lombaire produit un effet modeste, comparable à celui des autres traitements recommandés, et meilleur sur la fonction à court terme que les interventions non recommandées.'::text))
   WHERE id = v_ch;
END
$do$;

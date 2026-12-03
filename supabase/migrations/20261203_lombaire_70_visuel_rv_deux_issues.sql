-- Chapitre 3, section « Le rapport de vraisemblance » : le visuel ne place
-- plus RV+ et RV- sur une même échelle. On choisit un test de la
-- plateforme (valeurs de ses fiches) et l'on voit les deux issues côte à
-- côte : RV+ si le test est positif, RV- s'il est négatif. Rejouable.

DO $do$
DECLARE
  v_n INTEGER;
BEGIN
  UPDATE public.region_chapter_sections s
     SET visuels = $j$[{"type":"echelle_rv","paragraphe":0,"titre":"Un test, deux rapports","depart":30,"tests":[
       {"nom":"Lasègue","rv_pos":1.28,"rv_neg":0.29,"note":"très sensible, peu spécifique : parlant surtout quand il est négatif"},
       {"nom":"Lasègue croisé","rv_pos":2.8,"rv_neg":0.8,"note":"spécifique, peu sensible : parlant surtout quand il est positif"},
       {"nom":"Slump test","rv_pos":4.94,"rv_neg":0.19,"note":"utile dans les deux sens"}
     ]}]$j$::jsonb
    FROM public.region_chapters c, public.region_modules m
   WHERE s.chapter_id = c.id AND c.module_id = m.id AND m.slug = 'lombaire'
     AND c.slug = 'valeur-des-tests' AND s.order_index = 1;
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Section introuvable : % ligne(s) sur 1', v_n;
  END IF;
END
$do$;

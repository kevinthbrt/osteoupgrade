-- Parcours lombaire : retrait du chapitre « Cas cliniques intégratifs ».
--
-- Ses six cas reprenaient des tableaux que le simulateur de consultation
-- propose déjà, en interactif et corrigés axe par axe. Le chapitre faisait
-- doublon avec l'épreuve finale du parcours : on le retire, et l'arbre de
-- décision reprend sa place à la suite de « Réorienter ».
--
-- Les sections, références et progressions du chapitre partent avec lui
-- (clés étrangères en cascade).

DO $do$
DECLARE
  v_module UUID;
  v_n INT;
BEGIN
  SELECT id INTO v_module FROM public.region_modules WHERE slug = 'lombaire';
  IF v_module IS NULL THEN
    RAISE EXCEPTION 'Module lombaire absent';
  END IF;

  DELETE FROM public.region_chapters WHERE module_id = v_module AND slug = 'cas-cliniques';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Chapitre cas-cliniques : % ligne(s) supprimée(s), 1 attendue', v_n;
  END IF;

  UPDATE public.region_chapters SET order_index = 40
   WHERE module_id = v_module AND slug = 'arbre-decisionnel';
  GET DIAGNOSTICS v_n = ROW_COUNT;
  IF v_n <> 1 THEN
    RAISE EXCEPTION 'Chapitre arbre-decisionnel introuvable';
  END IF;

  -- Plus aucun trou ni doublon dans la numérotation.
  IF EXISTS (
    SELECT 1 FROM (
      SELECT order_index, row_number() OVER (ORDER BY order_index) - 1 AS rang
        FROM public.region_chapters WHERE module_id = v_module
    ) t WHERE t.order_index <> t.rang
  ) THEN
    RAISE EXCEPTION 'Numérotation des chapitres lombaires discontinue';
  END IF;
END
$do$;

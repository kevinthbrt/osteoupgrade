-- Reprendre un chapitre sur n’importe quel appareil.
--
-- Le lecteur retenait l’étape atteinte dans le navigateur seulement :
-- commencé sur téléphone, un chapitre repartait du début sur l’ordinateur.
-- `region_chapter_lectures` garde déjà l’étape la plus avancée de chaque
-- lecteur, mais la table n’a aucune politique : cette fonction rend à
-- l’utilisateur connecté sa seule ligne pour un chapitre.
--
-- Rejouable.

CREATE OR REPLACE FUNCTION public.ma_lecture_chapitre(p_chapter UUID)
RETURNS TABLE (etape_max INTEGER, etapes INTEGER)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $fn$
  SELECT l.etape_max, l.etapes
    FROM public.region_chapter_lectures l
   WHERE l.user_id = auth.uid() AND l.chapter_id = p_chapter;
$fn$;

REVOKE ALL ON FUNCTION public.ma_lecture_chapitre(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ma_lecture_chapitre(UUID) TO authenticated;

-- Suivi d’utilisation de l’Académie, pour la page /admin/regions/suivi.
--
-- Les chapitres terminés, les réponses aux exercices, les consultations du
-- simulateur et les jours d’étude étaient déjà enregistrés. Il manquait :
--
-- 1. L’ouverture des chapitres et l’étape atteinte dans le lecteur
--    (`region_chapter_lectures`), pour voir qui commence sans finir, et où
--    l’on décroche. Une ligne par utilisateur et par chapitre, alimentée par
--    `noter_lecture_chapitre` : la table n’a aucune politique, seul le rôle
--    de service la lit.
-- 2. Le nombre d’essais par exercice et le résultat du premier
--    (`region_activity_attempts`), qui ne gardait que le dernier état : un
--    exercice toujours réussi au deuxième essai passait pour facile.
--    `noter_tentative` incrémente ; l’ancien enregistrement par upsert
--    continue de fonctionner (les essais restent alors à 1).
--
-- Rejouable.

CREATE TABLE IF NOT EXISTS public.region_chapter_lectures (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  chapter_id UUID NOT NULL REFERENCES public.region_chapters(id) ON DELETE CASCADE,
  premiere_ouverture TIMESTAMPTZ NOT NULL DEFAULT now(),
  derniere_ouverture TIMESTAMPTZ NOT NULL DEFAULT now(),
  derniere_activite TIMESTAMPTZ NOT NULL DEFAULT now(),
  ouvertures INTEGER NOT NULL DEFAULT 1,
  etape_max INTEGER NOT NULL DEFAULT 0,
  etapes INTEGER,
  PRIMARY KEY (user_id, chapter_id)
);

CREATE INDEX IF NOT EXISTS region_chapter_lectures_chapter_idx
  ON public.region_chapter_lectures (chapter_id);

ALTER TABLE public.region_chapter_lectures ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.noter_lecture_chapitre(
  p_chapter UUID,
  p_etape INTEGER DEFAULT NULL,
  p_etapes INTEGER DEFAULT NULL,
  p_ouverture BOOLEAN DEFAULT false
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_user UUID := auth.uid();
BEGIN
  IF v_user IS NULL THEN
    RETURN;
  END IF;

  INSERT INTO public.region_chapter_lectures AS l (user_id, chapter_id, etape_max, etapes)
  VALUES (v_user, p_chapter, GREATEST(COALESCE(p_etape, 0), 0), p_etapes)
  ON CONFLICT (user_id, chapter_id) DO UPDATE
     SET ouvertures = l.ouvertures + CASE WHEN p_ouverture THEN 1 ELSE 0 END,
         derniere_ouverture = CASE WHEN p_ouverture THEN now() ELSE l.derniere_ouverture END,
         derniere_activite = now(),
         etape_max = GREATEST(l.etape_max, COALESCE(p_etape, 0)),
         etapes = COALESCE(p_etapes, l.etapes);
END
$fn$;

REVOKE ALL ON FUNCTION public.noter_lecture_chapitre(UUID, INTEGER, INTEGER, BOOLEAN) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.noter_lecture_chapitre(UUID, INTEGER, INTEGER, BOOLEAN) TO authenticated;

ALTER TABLE public.region_activity_attempts
  ADD COLUMN IF NOT EXISTS essais INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS juste_premier_essai BOOLEAN;

CREATE OR REPLACE FUNCTION public.noter_tentative(p_activity UUID, p_correct BOOLEAN)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $fn$
DECLARE
  v_user UUID := auth.uid();
BEGIN
  IF v_user IS NULL THEN
    RETURN;
  END IF;

  INSERT INTO public.region_activity_attempts AS a (user_id, activity_id, is_correct, answered_at, essais, juste_premier_essai)
  VALUES (v_user, p_activity, p_correct, now(), 1, p_correct)
  ON CONFLICT (user_id, activity_id) DO UPDATE
     SET is_correct = EXCLUDED.is_correct,
         answered_at = now(),
         essais = a.essais + 1;
END
$fn$;

REVOKE ALL ON FUNCTION public.noter_tentative(UUID, BOOLEAN) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.noter_tentative(UUID, BOOLEAN) TO authenticated;

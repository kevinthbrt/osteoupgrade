-- Parcours animés : les jours d'étude, pour la série affichée sur le parcours.
--
-- Une ligne par utilisateur et par jour où il a ouvert un chapitre animé ou
-- reçu un patient au simulateur. Les points et les badges ne demandent pas de
-- table : ils se déduisent des chapitres terminés et des exercices réussis.

CREATE TABLE IF NOT EXISTS public.region_study_days (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, day)
);

COMMENT ON TABLE public.region_study_days IS
  'Jours d’étude dans les parcours régionaux, pour calculer la série de jours consécutifs.';

ALTER TABLE public.region_study_days ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Chacun lit ses jours d’étude" ON public.region_study_days;
CREATE POLICY "Chacun lit ses jours d’étude" ON public.region_study_days
  FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Chacun enregistre ses jours d’étude" ON public.region_study_days;
CREATE POLICY "Chacun enregistre ses jours d’étude" ON public.region_study_days
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Révisions espacées des points clés, sur le tableau de bord.
--
-- Chaque point clé d’un chapitre terminé revient en révision : la carte montre
-- le début du point, l’apprenant se le rappelle, retourne la carte et dit s’il
-- s’en souvenait. Une ligne par utilisateur, chapitre et point (index dans
-- `region_chapters.key_points`). `boite` suit le système de Leitner : réussi,
-- le point monte d’une boîte et revient plus tard (1, 3, 7, 14, 30 puis 60
-- jours) ; à revoir, il retombe en boîte 0 et revient le lendemain.
--
-- Rejouable.

CREATE TABLE IF NOT EXISTS public.region_revisions (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  chapter_id UUID NOT NULL REFERENCES public.region_chapters(id) ON DELETE CASCADE,
  point_index INTEGER NOT NULL,
  boite INTEGER NOT NULL DEFAULT 0,
  a_revoir DATE NOT NULL,
  revisions INTEGER NOT NULL DEFAULT 1,
  derniere_revision TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, chapter_id, point_index)
);

COMMENT ON TABLE public.region_revisions IS
  'Révisions espacées des points clés des parcours régionaux (système de Leitner).';

ALTER TABLE public.region_revisions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Chacun lit ses révisions" ON public.region_revisions;
CREATE POLICY "Chacun lit ses révisions" ON public.region_revisions
  FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Chacun enregistre ses révisions" ON public.region_revisions;
CREATE POLICY "Chacun enregistre ses révisions" ON public.region_revisions
  FOR INSERT WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Chacun met à jour ses révisions" ON public.region_revisions;
CREATE POLICY "Chacun met à jour ses révisions" ON public.region_revisions
  FOR UPDATE USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

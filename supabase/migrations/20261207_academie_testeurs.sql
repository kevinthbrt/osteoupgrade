-- Testeurs de l'Académie : tant qu'aucun parcours n'est publié, l'Académie
-- reste fermée aux abonnés (entrée de menu grisée, « Bientôt »). Les
-- administrateurs et les comptes listés ici voient les parcours en brouillon.
--
-- La liste vit dans sa propre table, écrite par les seuls administrateurs :
-- une colonne de `profiles` serait modifiable par son propriétaire, la
-- politique de mise à jour ne protégeant que `role`.
--
-- Les politiques de lecture des tables region_* passent de « publié ou
-- admin » à « publié ou admin ou testeur ». Rejouable.

CREATE TABLE IF NOT EXISTS public.academie_testeurs (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  note TEXT,
  ajoute_le TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.academie_testeurs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Chacun voit s’il est testeur" ON public.academie_testeurs;
CREATE POLICY "Chacun voit s’il est testeur" ON public.academie_testeurs
  FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Testeurs gérés par les admins" ON public.academie_testeurs;
CREATE POLICY "Testeurs gérés par les admins" ON public.academie_testeurs
  FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE OR REPLACE FUNCTION public.academie_brouillons_visibles()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT public.is_admin()
      OR EXISTS (SELECT 1 FROM public.academie_testeurs t WHERE t.user_id = auth.uid());
$$;

GRANT EXECUTE ON FUNCTION public.academie_brouillons_visibles() TO authenticated;

-- Politiques de lecture : seules celles qui ouvrent les brouillons aux
-- admins (« status = 'published' ... OR is_admin() ») sont élargies.
DO $do$
DECLARE
  p RECORD;
BEGIN
  FOR p IN
    SELECT tablename, policyname, qual
      FROM pg_policies
     WHERE schemaname = 'public'
       AND tablename LIKE 'region%'
       AND cmd = 'SELECT'
       AND qual LIKE '%''published''%'
       AND qual LIKE '%is_admin()%'
  LOOP
    EXECUTE format('ALTER POLICY %I ON public.%I USING (%s)',
                   p.policyname, p.tablename,
                   replace(p.qual, 'is_admin()', 'academie_brouillons_visibles()'));
  END LOOP;
END
$do$;

-- Premier testeur : Guillaume Olivier.
INSERT INTO public.academie_testeurs (user_id, note)
SELECT id, 'Testeur du parcours lombaire'
  FROM public.profiles
 WHERE id = '066af3a3-160f-41aa-92fd-414c56925a89'
ON CONFLICT (user_id) DO NOTHING;

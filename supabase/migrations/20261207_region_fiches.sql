-- Fiches mémoire de l'Académie : une fiche synthétique par pathologie et des
-- antisèches transversales (examen neurologique, drapeaux rouges...), à
-- relire avant une consultation.
--
-- Le contenu d'une fiche est une liste de blocs (jsonb) : bandeau
-- « l'essentiel », listes, tableaux, encarts colorés. Chaque fiche renvoie aux
-- chapitres d'où elle vient (`chapitres`, slugs) et cite ses références.
--
-- Lecture : abonnés OsteoUpgrade et Bundle (et admins) dès que le parcours est
-- publié ; admins et testeurs sur un parcours en brouillon. Écriture : admins.
-- Rejouable.

CREATE TABLE IF NOT EXISTS public.region_fiches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id UUID NOT NULL REFERENCES public.region_modules(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('pathologie', 'antiseche')),
  title TEXT NOT NULL,
  subtitle TEXT,
  personnage TEXT,
  chapitres TEXT[] NOT NULL DEFAULT '{}',
  blocs JSONB NOT NULL DEFAULT '[]',
  references_biblio TEXT[] NOT NULL DEFAULT '{}',
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (module_id, slug)
);

CREATE INDEX IF NOT EXISTS region_fiches_module_idx ON public.region_fiches (module_id, kind, order_index);

ALTER TABLE public.region_fiches ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Lecture des fiches" ON public.region_fiches;
CREATE POLICY "Lecture des fiches" ON public.region_fiches
  FOR SELECT TO authenticated
  USING (
    (SELECT public.academie_brouillons_visibles())
    OR EXISTS (
      SELECT 1 FROM public.region_modules m
       WHERE m.id = region_fiches.module_id
         AND m.status = 'published'
         AND (SELECT public.a_acces_osteoupgrade())
    )
  );

DROP POLICY IF EXISTS "Écriture des fiches réservée aux admins" ON public.region_fiches;
CREATE POLICY "Écriture des fiches réservée aux admins" ON public.region_fiches
  FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

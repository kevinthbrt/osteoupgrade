-- Contenu de l'Académie réservé aux formules OsteoUpgrade et Bundle.
--
-- Jusqu'ici, les politiques de lecture des tables de contenu (sections,
-- activités, tests, techniques, exercices, pathologies, clusters,
-- questionnaires, références) ne vérifiaient que la publication du parcours :
-- l'interface affichait des cadenas, mais un compte gratuit pouvait lire le
-- texte des chapitres publiés par l'API.
--
-- Désormais, un chapitre publié n'est lisible que si le compte a accès à
-- OsteoUpgrade (`a_acces_osteoupgrade()` : admin, formule osteoupgrade ou
-- bundle), ou si le parcours ou le chapitre est en accès libre. Les
-- administrateurs et testeurs voient toujours les brouillons.
--
-- `region_modules` et `region_chapters` restent lisibles de tous les comptes
-- connectés : la carte, les titres et les résumés servent de vitrine aux
-- comptes gratuits. Les fonctions sont appelées dans un sous-select pour
-- n'être évaluées qu'une fois par requête. Rejouable.

DO $do$
DECLARE
  p RECORD;
BEGIN
  FOR p IN
    SELECT tablename, policyname
      FROM pg_policies
     WHERE schemaname = 'public'
       AND tablename LIKE 'region_chapter_%'
       AND tablename NOT IN ('region_chapter_progress')
       AND cmd = 'SELECT'
       AND qual LIKE '%region_chapters c%'
  LOOP
    EXECUTE format(
      'ALTER POLICY %I ON public.%I USING ('
      || '(SELECT public.academie_brouillons_visibles())'
      || ' OR EXISTS (SELECT 1 FROM public.region_chapters c'
      || ' JOIN public.region_modules m ON m.id = c.module_id'
      || ' WHERE c.id = %I.chapter_id AND m.status = ''published'''
      || ' AND (m.is_free_access OR c.is_free_access OR (SELECT public.a_acces_osteoupgrade()))))',
      p.policyname, p.tablename, p.tablename);
  END LOOP;
END
$do$;

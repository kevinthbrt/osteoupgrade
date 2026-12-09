-- Nettoyage après fusion : la version en production ne lit plus les anciens
-- champs, on les retire.
--
-- 1. Arbre de décision : seul `payload.grille` (quatre axes) est lu ; l'ancien
--    arbre (`racine`, `noeuds`) disparaît, avec son composant.
-- 2. Simulateur : la correction se fait sur `expected.axes` et le patient
--    répond depuis la colonne `reponses`. `expected.issue` et la colonne
--    `secret` (dossier du patient pour le modèle de langage) ne servent plus.

UPDATE public.region_chapter_activities
   SET payload = payload - 'racine' - 'noeuds'
 WHERE kind = 'arbre_decision'
   AND payload ? 'grille';

UPDATE public.region_simulation_cases
   SET expected = expected - 'issue'
 WHERE expected ? 'issue';

ALTER TABLE public.region_simulation_cases DROP COLUMN IF EXISTS secret;

COMMENT ON COLUMN public.region_simulation_cases.expected IS
  'Correction : axes (réponses acceptées par axe de l''arbre, la première fait référence), explications, questions_cles.';

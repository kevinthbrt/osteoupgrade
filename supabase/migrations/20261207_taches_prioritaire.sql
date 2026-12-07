-- Espace équipe : une priorité n'expire plus avec la semaine.
--
-- `priorite_semaine` (un lundi) faisait disparaître des priorités une tâche
-- non terminée le lundi suivant. Elle devient un simple marqueur
-- `prioritaire`, sans date : la tâche reste prioritaire jusqu'à ce qu'elle
-- soit cochée ou qu'on retire l'étoile. `priorite_semaine` est conservée,
-- inutilisée, le temps de vérifier.

BEGIN;

ALTER TABLE public.equipe_taches
  ADD COLUMN IF NOT EXISTS prioritaire boolean NOT NULL DEFAULT false;

-- Toute tâche étoilée et pas encore finie reste prioritaire, quelle que soit
-- la semaine où elle l'a été ; les tâches finies le restent aussi, pour le
-- récap de la semaine.
UPDATE public.equipe_taches
   SET prioritaire = true
 WHERE priorite_semaine IS NOT NULL
   AND prioritaire = false;

CREATE INDEX IF NOT EXISTS equipe_taches_prioritaire_idx
  ON public.equipe_taches (assignee_id) WHERE prioritaire;

COMMIT;

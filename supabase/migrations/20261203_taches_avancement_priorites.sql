-- Espace équipe : tâches avec avancement, et priorités = tâches.
--
-- Une priorité de la semaine n'est plus une liste à part : c'est une tâche
-- marquée « prioritaire » pour une semaine (`priorite_semaine`, un lundi).
-- Cocher l'une coche l'autre, puisque c'est la même ligne.
--
-- L'avancement (« chapitre 13 / 43 ») vit sur la tâche : `progress_current`,
-- `progress_total`, `progress_label` (l'unité : chapitres, vidéos…).
--
-- Les priorités déjà saisies dans `equipe_priorites` deviennent des tâches.
-- La table est conservée (lecture seule), la copie est idempotente.

BEGIN;

ALTER TABLE public.equipe_taches
  ADD COLUMN IF NOT EXISTS progress_current integer CHECK (progress_current >= 0),
  ADD COLUMN IF NOT EXISTS progress_total integer CHECK (progress_total > 0),
  ADD COLUMN IF NOT EXISTS progress_label text,
  ADD COLUMN IF NOT EXISTS priorite_semaine date,
  ADD COLUMN IF NOT EXISTS blocage text;

CREATE INDEX IF NOT EXISTS equipe_taches_priorite_idx ON public.equipe_taches (priorite_semaine) WHERE priorite_semaine IS NOT NULL;

-- Priorités liées à une tâche : la tâche devient prioritaire.
UPDATE public.equipe_taches t
   SET priorite_semaine = p.week_start,
       blocage = COALESCE(t.blocage, p.blocage)
  FROM public.equipe_priorites p
 WHERE p.tache_id = t.id
   AND t.priorite_semaine IS NULL;

-- Priorités libres : une tâche par priorité, pour la personne qui l'a posée.
INSERT INTO public.equipe_taches (title, assignee_id, status, month, completed_at, priorite_semaine, blocage, created_by, created_at)
SELECT p.title,
       p.profile_id,
       CASE WHEN p.done THEN 'terminee' ELSE 'a_faire' END,
       date_trunc('month', p.week_start)::date,
       CASE WHEN p.done THEN p.updated_at END,
       p.week_start,
       p.blocage,
       p.profile_id,
       p.created_at
  FROM public.equipe_priorites p
 WHERE p.tache_id IS NULL
   AND NOT EXISTS (
     SELECT 1 FROM public.equipe_taches t
      WHERE t.priorite_semaine = p.week_start
        AND t.assignee_id = p.profile_id
        AND t.title = p.title
   );

COMMIT;

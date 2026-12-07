-- Espace équipe : journal des notifications push.
--
-- Une notification réussie ne laissait aucune trace : impossible de savoir,
-- quand une alerte n'arrive pas, si elle est partie, si le téléphone l'a
-- refusée ou si un réglage l'a retenue. Une ligne par appareil et par envoi,
-- avec son issue. Purgé après 30 jours par la tâche du matin.

BEGIN;

CREATE TABLE IF NOT EXISTS public.equipe_push_journal (
  id bigserial PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  categorie text NOT NULL,
  titre text NOT NULL,
  profile_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  appareil text,
  issue text NOT NULL CHECK (issue IN ('envoyee', 'refusee', 'expiree', 'categorie_coupee', 'silence', 'aucun_appareil', 'cles_absentes')),
  detail text
);
CREATE INDEX IF NOT EXISTS equipe_push_journal_idx ON public.equipe_push_journal (profile_id, created_at DESC);
ALTER TABLE public.equipe_push_journal ENABLE ROW LEVEL SECURITY;

COMMIT;

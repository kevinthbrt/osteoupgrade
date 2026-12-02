-- Espace équipe (equipe.osteoupgrade.fr, servi par /equipe).
--
-- Le cockpit des deux administrateurs : répartition des tâches, priorités de
-- la semaine, boîte à idées, fiches de sortie (chaque contenu livré devient du
-- travail de communication), calendrier éditorial, médiathèque, objectifs du
-- mois, dépenses pour la tenue des comptes, notifications push.
--
-- Comme les autres tables admin : RLS activée sans aucune politique. Tout
-- passe par la clé service-role, derrière `verifyAdmin` / `currentAdmin`.
-- Voir docs/EQUIPE.md.

BEGIN;

CREATE OR REPLACE FUNCTION public.equipe_touch_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

-- ── Fiches de sortie ───────────────────────────────────────────────────────
-- Une fiche = un contenu ou une fonctionnalité livrée, à faire connaître.
-- `source_ref` rend la synchronisation idempotente (changelog, chapitres).

CREATE TABLE IF NOT EXISTS public.equipe_sorties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  product text NOT NULL DEFAULT 'osteoupgrade'
    CHECK (product IN ('osteoupgrade', 'osteoflow', 'les_deux')),
  kind text NOT NULL DEFAULT 'fonctionnalite'
    CHECK (kind IN ('fonctionnalite', 'chapitre', 'video', 'outil', 'offre', 'autre')),
  source text NOT NULL DEFAULT 'manuel'
    CHECK (source IN ('manuel', 'changelog', 'chapitre')),
  source_ref text UNIQUE,
  released_at date,
  -- Kit com, rempli par celui qui a produit le contenu.
  kit_points jsonb NOT NULL DEFAULT '[]'::jsonb,
  kit_message text,
  kit_cible text,
  kit_status text NOT NULL DEFAULT 'a_remplir'
    CHECK (kit_status IN ('a_remplir', 'rempli')),
  com_status text NOT NULL DEFAULT 'jamais'
    CHECK (com_status IN ('jamais', 'planifiee', 'en_cours', 'communiquee', 'ignoree')),
  potentiel smallint NOT NULL DEFAULT 2 CHECK (potentiel BETWEEN 1 AND 3),
  landing_url text,
  owner_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS equipe_sorties_com_idx ON public.equipe_sorties (com_status, potentiel DESC, released_at DESC);
DROP TRIGGER IF EXISTS equipe_sorties_touch ON public.equipe_sorties;
CREATE TRIGGER equipe_sorties_touch BEFORE UPDATE ON public.equipe_sorties
  FOR EACH ROW EXECUTE FUNCTION public.equipe_touch_updated_at();

-- ── Boîte à idées ──────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.equipe_idees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  product text NOT NULL DEFAULT 'osteoupgrade'
    CHECK (product IN ('osteoupgrade', 'osteoflow', 'les_deux')),
  status text NOT NULL DEFAULT 'nouvelle'
    CHECK (status IN ('nouvelle', 'a_etudier', 'planifiee', 'en_cours', 'livree', 'abandonnee')),
  priority text NOT NULL DEFAULT 'moyenne' CHECK (priority IN ('basse', 'moyenne', 'haute')),
  effort text CHECK (effort IN ('petit', 'moyen', 'gros')),
  -- Retours clients rattachés : un email ou un ticket transformé en idée.
  source_email_id uuid REFERENCES public.received_emails(id) ON DELETE SET NULL,
  source_ticket_id uuid REFERENCES public.support_tickets(id) ON DELETE SET NULL,
  requests_count integer NOT NULL DEFAULT 0,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
DROP TRIGGER IF EXISTS equipe_idees_touch ON public.equipe_idees;
CREATE TRIGGER equipe_idees_touch BEFORE UPDATE ON public.equipe_idees
  FOR EACH ROW EXECUTE FUNCTION public.equipe_touch_updated_at();

CREATE TABLE IF NOT EXISTS public.equipe_idee_votes (
  idee_id uuid NOT NULL REFERENCES public.equipe_idees(id) ON DELETE CASCADE,
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (idee_id, profile_id)
);

-- ── Tâches ─────────────────────────────────────────────────────────────────
-- `month` = premier jour du mois de rattachement. `assignee_id` nul : les deux.
-- Une tâche récurrente est un modèle (`recurrence = 'mensuelle'`) dont la
-- tâche quotidienne crée une copie chaque mois (`recurrence_parent_id`).

CREATE TABLE IF NOT EXISTS public.equipe_taches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  assignee_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'a_faire'
    CHECK (status IN ('a_faire', 'en_cours', 'en_revue', 'terminee')),
  product text CHECK (product IN ('osteoupgrade', 'osteoflow', 'les_deux')),
  month date NOT NULL DEFAULT date_trunc('month', now())::date,
  due_date date,
  started_at timestamptz,
  completed_at timestamptz,
  idee_id uuid REFERENCES public.equipe_idees(id) ON DELETE SET NULL,
  sortie_id uuid REFERENCES public.equipe_sorties(id) ON DELETE SET NULL,
  publication_id uuid,
  recurrence text CHECK (recurrence IN ('mensuelle')),
  recurrence_day smallint CHECK (recurrence_day BETWEEN 1 AND 28),
  recurrence_parent_id uuid REFERENCES public.equipe_taches(id) ON DELETE SET NULL,
  due_notified_at timestamptz,
  position integer NOT NULL DEFAULT 0,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS equipe_taches_month_idx ON public.equipe_taches (month, assignee_id);
CREATE UNIQUE INDEX IF NOT EXISTS equipe_taches_recurrence_uniq
  ON public.equipe_taches (recurrence_parent_id, month) WHERE recurrence_parent_id IS NOT NULL;
DROP TRIGGER IF EXISTS equipe_taches_touch ON public.equipe_taches;
CREATE TRIGGER equipe_taches_touch BEFORE UPDATE ON public.equipe_taches
  FOR EACH ROW EXECUTE FUNCTION public.equipe_touch_updated_at();

-- ── Priorités de la semaine ────────────────────────────────────────────────
-- Trois par personne, choisies le lundi, cochées le vendredi. On voit
-- l'avancée, jamais les heures.

CREATE TABLE IF NOT EXISTS public.equipe_priorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  week_start date NOT NULL,
  position smallint NOT NULL CHECK (position BETWEEN 1 AND 3),
  title text NOT NULL,
  done boolean NOT NULL DEFAULT false,
  blocage text,
  tache_id uuid REFERENCES public.equipe_taches(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (profile_id, week_start, position)
);
DROP TRIGGER IF EXISTS equipe_priorites_touch ON public.equipe_priorites;
CREATE TRIGGER equipe_priorites_touch BEFORE UPDATE ON public.equipe_priorites
  FOR EACH ROW EXECUTE FUNCTION public.equipe_touch_updated_at();

-- ── Calendrier éditorial ───────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.equipe_publications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sortie_id uuid REFERENCES public.equipe_sorties(id) ON DELETE SET NULL,
  channel text NOT NULL
    CHECK (channel IN ('instagram', 'tiktok', 'linkedin', 'newsletter', 'email', 'autre')),
  format text NOT NULL DEFAULT 'post'
    CHECK (format IN ('post', 'carrousel', 'reel', 'story', 'video', 'article', 'email')),
  title text NOT NULL,
  body text,
  scheduled_at timestamptz,
  status text NOT NULL DEFAULT 'brouillon'
    CHECK (status IN ('idee', 'brouillon', 'pret', 'publie', 'annule')),
  assignee_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  link_url text,
  utm_campaign text,
  published_at timestamptz,
  published_url text,
  reminder_sent_at timestamptz,
  ai_generated boolean NOT NULL DEFAULT false,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS equipe_publications_date_idx ON public.equipe_publications (scheduled_at);
DROP TRIGGER IF EXISTS equipe_publications_touch ON public.equipe_publications;
CREATE TRIGGER equipe_publications_touch BEFORE UPDATE ON public.equipe_publications
  FOR EACH ROW EXECUTE FUNCTION public.equipe_touch_updated_at();

ALTER TABLE public.equipe_taches
  DROP CONSTRAINT IF EXISTS equipe_taches_publication_fk;
ALTER TABLE public.equipe_taches
  ADD CONSTRAINT equipe_taches_publication_fk
  FOREIGN KEY (publication_id) REFERENCES public.equipe_publications(id) ON DELETE SET NULL;

-- ── Médiathèque ────────────────────────────────────────────────────────────
-- Fichiers sur Vercel Blob (envoi direct du navigateur, gros fichiers
-- acceptés). `url` est l'adresse du blob, `pathname` sert à le supprimer.

CREATE TABLE IF NOT EXISTS public.equipe_medias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  url text NOT NULL,
  pathname text NOT NULL,
  filename text NOT NULL,
  mime text,
  size_bytes bigint,
  width integer,
  height integer,
  duration_seconds numeric,
  kind text NOT NULL DEFAULT 'autre' CHECK (kind IN ('image', 'video', 'autre')),
  status text NOT NULL DEFAULT 'brut' CHECK (status IN ('brut', 'a_monter', 'pret', 'publie')),
  title text,
  notes text,
  sortie_id uuid REFERENCES public.equipe_sorties(id) ON DELETE SET NULL,
  uploaded_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS equipe_medias_sortie_idx ON public.equipe_medias (sortie_id);
DROP TRIGGER IF EXISTS equipe_medias_touch ON public.equipe_medias;
CREATE TRIGGER equipe_medias_touch BEFORE UPDATE ON public.equipe_medias
  FOR EACH ROW EXECUTE FUNCTION public.equipe_touch_updated_at();

CREATE TABLE IF NOT EXISTS public.equipe_publication_medias (
  publication_id uuid NOT NULL REFERENCES public.equipe_publications(id) ON DELETE CASCADE,
  media_id uuid NOT NULL REFERENCES public.equipe_medias(id) ON DELETE CASCADE,
  position integer NOT NULL DEFAULT 0,
  PRIMARY KEY (publication_id, media_id)
);

-- ── Commentaires (idées, tâches, sorties, médias, publications, conversations)

CREATE TABLE IF NOT EXISTS public.equipe_commentaires (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL
    CHECK (entity_type IN ('idee', 'tache', 'sortie', 'media', 'publication', 'conversation')),
  entity_id uuid NOT NULL,
  author_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS equipe_commentaires_entity_idx
  ON public.equipe_commentaires (entity_type, entity_id, created_at);

-- ── Objectifs du mois ──────────────────────────────────────────────────────
-- Clés mesurées automatiquement : essais, conversions, ventes_eur,
-- publications, contenus_livres. Toute autre clé se met à jour à la main.

CREATE TABLE IF NOT EXISTS public.equipe_objectifs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  month date NOT NULL,
  key text NOT NULL,
  label text NOT NULL,
  target numeric NOT NULL,
  manual_value numeric,
  owner_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (month, key)
);

-- ── Dépenses (tenue des comptes) ───────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.equipe_depenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  spent_on date NOT NULL,
  label text NOT NULL,
  category text NOT NULL DEFAULT 'outils'
    CHECK (category IN ('outils', 'hebergement', 'ia', 'publicite', 'prestataire', 'materiel', 'autre')),
  amount_cents integer NOT NULL CHECK (amount_cents >= 0),
  product text CHECK (product IN ('osteoupgrade', 'osteoflow', 'les_deux')),
  -- Dépense mensuelle : recopiée chaque mois par la tâche quotidienne.
  recurring boolean NOT NULL DEFAULT false,
  recurring_parent_id uuid REFERENCES public.equipe_depenses(id) ON DELETE SET NULL,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS equipe_depenses_date_idx ON public.equipe_depenses (spent_on);
CREATE UNIQUE INDEX IF NOT EXISTS equipe_depenses_recurrence_uniq
  ON public.equipe_depenses (recurring_parent_id, date_trunc('month', spent_on::timestamp))
  WHERE recurring_parent_id IS NOT NULL;

-- ── Notifications push ─────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.equipe_push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  endpoint text NOT NULL UNIQUE,
  p256dh text NOT NULL,
  auth text NOT NULL,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_used_at timestamptz
);

-- Préférences par administrateur. `categories` : liste des catégories
-- coupées (email, vente, alerte, support, relance, tache, idee, publication,
-- recap). Heures de silence en heure de Paris.
CREATE TABLE IF NOT EXISTS public.equipe_preferences (
  profile_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  muted_categories text[] NOT NULL DEFAULT '{}',
  quiet_start smallint DEFAULT 21 CHECK (quiet_start BETWEEN 0 AND 23),
  quiet_end smallint DEFAULT 8 CHECK (quiet_end BETWEEN 0 AND 23),
  role_title text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ── Réglages de l'espace (ligne unique) ────────────────────────────────────

CREATE TABLE IF NOT EXISTS public.equipe_reglages (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  guide_ton text,
  ai_enabled boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.equipe_reglages (id, guide_ton) VALUES (true,
$guide$Public : ostéopathes en exercice et étudiants en ostéopathie, en France.
Ton : confraternel, concret, jamais commercial ni racoleur. On parle de pratique de cabinet, de patients, de temps gagné.
Vouvoiement sur LinkedIn et dans les emails, tutoiement possible sur Instagram et TikTok.
Toujours un bénéfice concret pour le praticien avant la fonctionnalité.
Pas de tiret cadratin ni demi-cadratin. Guillemets français « ». Pas de promesse thérapeutique.
Appel à l'action : l'essai gratuit de 7 jours, sauf mention contraire.$guide$)
ON CONFLICT (id) DO NOTHING;

-- ── Boîte mail : attribution des conversations ─────────────────────────────

ALTER TABLE public.received_emails
  ADD COLUMN IF NOT EXISTS assigned_to uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS assigned_at timestamptz;

-- ── RLS : aucune politique, accès par service-role uniquement ──────────────

ALTER TABLE public.equipe_sorties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipe_idees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipe_idee_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipe_taches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipe_priorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipe_publications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipe_medias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipe_publication_medias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipe_commentaires ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipe_objectifs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipe_depenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipe_push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipe_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.equipe_reglages ENABLE ROW LEVEL SECURITY;

COMMIT;

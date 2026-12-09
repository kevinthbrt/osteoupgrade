-- Partenaires apporteurs : des abonnés qui recommandent OsteoUpgrade et
-- MyOsteoflow contre une commission, au titre d'un contrat d'apporteur
-- d'affaires (20 % du montant HT encaissé pendant les 12 premiers mois de
-- chaque client apporté, acquise 30 jours après l'encaissement).
--
-- Le rattachement d'un client repose sur le code de parrainage existant
-- (referral_codes) : la commission remplace le mois offert du parrain, le
-- filleul garde le sien. Les commissions ne sont pas stockées : elles sont
-- recalculées à la demande depuis les factures Stripe (lib/apporteurs.ts).
-- Seuls les versements, les prospects signalés et la fiche de l'apporteur
-- sont enregistrés ici.
--
-- Aucune politique RLS : tout passe par la clé service-role, côté serveur,
-- derrière la garde admin (espace équipe) ou la vérification que l'appelant
-- est bien l'apporteur concerné (/api/apporteur).

CREATE TABLE IF NOT EXISTS public.apporteurs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE RESTRICT,
  taux_pct numeric(5,2) NOT NULL DEFAULT 20 CHECK (taux_pct > 0 AND taux_pct <= 100),
  duree_mois integer NOT NULL DEFAULT 12 CHECK (duree_mois > 0),
  contrat_signe_le date,
  fin_contrat_le date,
  -- Fin pour manquement grave (article 10) : les paiements encaissés après
  -- la date de fin n'ouvrent plus droit à commission. Sinon, les clients déjà
  -- apportés continuent d'en générer jusqu'au terme de leurs 12 mois.
  fin_pour_manquement boolean NOT NULL DEFAULT false,
  -- Sous franchise, l'apporteur facture sans TVA ; assujetti, il ajoute 20 %.
  regime_tva text NOT NULL DEFAULT 'franchise' CHECK (regime_tva IN ('franchise', 'assujetti')),
  siret text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Prospects signalés à l'avance par l'apporteur (article 2 du contrat) : un
-- prospect qui s'abonne sans le code dans les 60 jours lui est rattaché.
CREATE TABLE IF NOT EXISTS public.apporteur_prospects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  apporteur_id uuid NOT NULL REFERENCES public.apporteurs(id) ON DELETE CASCADE,
  nom text NOT NULL,
  email text NOT NULL,
  signale_le date NOT NULL DEFAULT (now() AT TIME ZONE 'Europe/Paris')::date,
  -- Rempli par l'équipe quand le prospect s'abonne sans code : ses factures
  -- entrent alors dans le calcul des commissions.
  stripe_customer_id text,
  statut text NOT NULL DEFAULT 'en_attente' CHECK (statut IN ('en_attente', 'rattache', 'refuse')),
  motif_refus text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS apporteur_prospects_email_unique
  ON public.apporteur_prospects (lower(email))
  WHERE statut <> 'refuse';

-- Virements faits à l'apporteur, sur présentation de sa facture.
CREATE TABLE IF NOT EXISTS public.apporteur_versements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  apporteur_id uuid NOT NULL REFERENCES public.apporteurs(id) ON DELETE CASCADE,
  -- Premier jour du trimestre civil couvert par le relevé.
  trimestre date NOT NULL,
  montant_ht_cents integer NOT NULL CHECK (montant_ht_cents >= 0),
  tva_cents integer NOT NULL DEFAULT 0 CHECK (tva_cents >= 0),
  facture_ref text,
  paye_le date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS apporteur_prospects_apporteur_idx ON public.apporteur_prospects (apporteur_id);
CREATE INDEX IF NOT EXISTS apporteur_versements_apporteur_idx ON public.apporteur_versements (apporteur_id);

ALTER TABLE public.apporteurs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.apporteur_prospects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.apporteur_versements ENABLE ROW LEVEL SECURITY;

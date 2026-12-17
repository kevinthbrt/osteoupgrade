-- Suivi des mails automatiques, et leur place dans la fiche client
--
-- Les séquences envoyaient (398 mails en un an) sans qu'on puisse savoir si un
-- seul avait été lu. Le suivi Resend fonctionnait pourtant : le webhook
-- `/api/emails/events` ne cherchait le message que dans `customer_emails`, et
-- l'envoi automatique ne conservait pas l'identifiant Resend. Chaque ouverture,
-- chaque clic d'un mail de séquence repartait « unknown message ».
--
-- `mail_events` reçoit donc les colonnes de suivi que porte déjà
-- `customer_emails`, et l'envoi automatique y range l'identifiant.
--
-- La vue de synthèse les lit à part, et c'est voulu : un mail de séquence
-- n'est PAS un contact. Il n'entre ni dans `emails_sent` ni dans
-- `last_contact_at`, sans quoi il éteindrait un signal (« essai bientôt fini »,
-- « payé, jamais ouvert ») au moment exact où un mot personnel compte, au
-- motif qu'un message générique est parti. Il renseigne la fiche, il ne
-- remplace pas le travail.
--
-- `auto_unengaged_streak` compte les mails de séquence mesurables reçus depuis
-- la dernière ouverture ou le dernier clic d'un mail de séquence : c'est ce qui
-- dit « la séquence ne l'atteint pas ». Seuls les mails dont on a l'identifiant
-- Resend comptent : un mail parti avant ce suivi n'est pas un mail ignoré, c'est
-- un mail dont on ne sait rien. Les rejets (bounce, plainte) non plus : un mail
-- jamais reçu n'a pas pu être ignoré.

ALTER TABLE public.mail_events
  ADD COLUMN IF NOT EXISTS status text,
  ADD COLUMN IF NOT EXISTS delivered_at timestamptz,
  ADD COLUMN IF NOT EXISTS opened_at timestamptz,
  ADD COLUMN IF NOT EXISTS clicked_at timestamptz,
  ADD COLUMN IF NOT EXISTS open_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS click_count integer NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS mail_events_provider_message_id_idx
  ON public.mail_events (provider_message_id)
  WHERE provider_message_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS mail_events_contact_sent_idx
  ON public.mail_events (contact_id, created_at DESC)
  WHERE event_type = 'automation_sent';

-- Colonnes ajoutées en fin de vue : CREATE OR REPLACE conserve les droits.
CREATE OR REPLACE VIEW public.admin_customer_overview AS
SELECT
  p.id, p.email, p.full_name, p.role, p.plan, p.subscription_status,
  p.subscription_start_date, p.subscription_end_date, p.commitment_end_date,
  p.trial_used_at, p.trial_ends_at, p.is_founding_member, p.is_complimentary,
  p.partner_discount_name, p.newsletter_opt_in, p.admin_tags,
  p.stripe_customer_id, p.stripe_subscription_id, p.created_at,

  CASE
    WHEN p.role = 'admin' THEN 'admin'
    WHEN p.subscription_status = 'trialing' THEN 'essai_en_cours'
    WHEN p.subscription_status = 'past_due' THEN 'impaye'
    WHEN p.plan <> 'free' THEN 'abonne'
    WHEN ev.canceled_at IS NOT NULL THEN 'resilie'
    WHEN ev.trial_canceled_at IS NOT NULL OR p.trial_used_at IS NOT NULL THEN 'essai_termine'
    ELSE 'inscrit'
  END AS lifecycle_stage,

  (p.trial_used_at IS NOT NULL) AS has_trialed,
  ev.first_subscribed_at, ev.canceled_at, ev.trial_canceled_at,
  ev.last_payment_failed_at, ev.churn_reason, ev.churn_comment,
  ev.last_event_at, COALESCE(ev.event_count, 0) AS event_count,

  em.emails_sent, em.emails_tracked, em.emails_failed, em.emails_opened,
  em.emails_clicked, em.last_email_at, em.last_open_at,
  GREATEST(em.last_email_at, ev.last_manual_contact_at) AS last_contact_at,

  COALESCE(nt.notes_count, 0) AS notes_count,
  COALESCE(sv.surveys_sent, 0) AS surveys_sent,
  COALESCE(sv.surveys_answered, 0) AS surveys_answered,
  sv.last_answer_at, sv.last_rating,

  g.last_login_date, g.total_xp, g.current_streak,
  fl.osteoflow_last_active_at,
  COALESCE(fl.osteoflow_devices, 0) AS osteoflow_devices,
  GREATEST(g.last_login_date::timestamptz, fl.osteoflow_last_active_at) AS last_activity_at,
  t.open_tickets,

  -- Mails de séquence : à part des contacts, cf. en-tête.
  COALESCE(am.auto_emails_sent, 0) AS auto_emails_sent,
  COALESCE(am.auto_emails_tracked, 0) AS auto_emails_tracked,
  COALESCE(am.auto_emails_opened, 0) AS auto_emails_opened,
  COALESCE(am.auto_emails_clicked, 0) AS auto_emails_clicked,
  am.auto_last_sent_at,
  am.auto_last_engaged_at,
  COALESCE(am.auto_unengaged_streak, 0) AS auto_unengaged_streak
FROM public.profiles p

LEFT JOIN LATERAL (
  SELECT
    count(*) AS event_count,
    max(e.occurred_at) AS last_event_at,
    min(e.occurred_at) FILTER (WHERE e.event_type IN ('subscribed', 'trial_converted')) AS first_subscribed_at,
    max(e.occurred_at) FILTER (WHERE e.event_type = 'canceled') AS canceled_at,
    max(e.occurred_at) FILTER (WHERE e.event_type = 'trial_canceled') AS trial_canceled_at,
    max(e.occurred_at) FILTER (WHERE e.event_type = 'payment_failed') AS last_payment_failed_at,
    max(e.occurred_at) FILTER (WHERE e.event_type = 'other' AND e.metadata ? 'canal') AS last_manual_contact_at,
    (array_agg(e.reason ORDER BY e.occurred_at DESC)
       FILTER (WHERE e.event_type IN ('canceled', 'trial_canceled') AND e.reason IS NOT NULL))[1] AS churn_reason,
    (array_agg(e.comment ORDER BY e.occurred_at DESC)
       FILTER (WHERE e.event_type IN ('canceled', 'trial_canceled') AND e.comment IS NOT NULL))[1] AS churn_comment
  FROM public.customer_events e
  WHERE e.user_id = p.id OR e.email = p.email::citext
) ev ON true

LEFT JOIN LATERAL (
  SELECT
    count(*) FILTER (WHERE c.status <> 'failed') AS emails_sent,
    count(*) FILTER (WHERE c.status <> 'failed' AND c.provider IS DISTINCT FROM 'manuel') AS emails_tracked,
    count(*) FILTER (WHERE c.status = 'failed') AS emails_failed,
    count(*) FILTER (WHERE c.opened_at IS NOT NULL) AS emails_opened,
    count(*) FILTER (WHERE c.clicked_at IS NOT NULL) AS emails_clicked,
    max(c.sent_at) FILTER (WHERE c.status <> 'failed') AS last_email_at,
    max(c.opened_at) AS last_open_at
  FROM public.customer_emails c
  WHERE c.user_id = p.id OR c.email = p.email::citext
) em ON true

LEFT JOIN LATERAL (
  SELECT count(*) AS notes_count
  FROM public.customer_notes n
  WHERE n.user_id = p.id OR n.email = p.email::citext
) nt ON true

LEFT JOIN LATERAL (
  SELECT
    count(*) AS surveys_sent,
    count(*) FILTER (WHERE s.responded_at IS NOT NULL) AS surveys_answered,
    max(s.responded_at) AS last_answer_at,
    (array_agg(s.rating ORDER BY s.responded_at DESC NULLS LAST)
       FILTER (WHERE s.rating IS NOT NULL))[1] AS last_rating
  FROM public.customer_surveys s
  WHERE s.user_id = p.id OR s.email = p.email::citext
) sv ON true

LEFT JOIN public.user_gamification_stats g ON g.user_id = p.id

LEFT JOIN LATERAL (
  SELECT max(s.last_active_at) AS osteoflow_last_active_at,
         count(DISTINCT s.device_id) AS osteoflow_devices
  FROM public.osteoflow_sessions s
  WHERE s.user_id = p.id
) fl ON true

LEFT JOIN LATERAL (
  SELECT count(*) AS open_tickets
  FROM public.support_tickets st
  WHERE st.user_email = p.email AND st.status <> 'resolved'
) t ON true

LEFT JOIN LATERAL (
  SELECT
    a.auto_emails_sent, a.auto_emails_tracked, a.auto_emails_opened,
    a.auto_emails_clicked, a.auto_last_sent_at, a.auto_last_engaged_at,
    (
      SELECT count(*)
      FROM public.mail_events m2
      JOIN public.mail_contacts c2 ON c2.id = m2.contact_id
      WHERE c2.email = p.email::citext
        AND m2.event_type = 'automation_sent'
        AND m2.provider_message_id IS NOT NULL
        AND m2.status IS DISTINCT FROM 'bounced'
        AND m2.status IS DISTINCT FROM 'complained'
        AND m2.created_at > COALESCE(a.auto_last_engaged_at, '-infinity'::timestamptz)
    ) AS auto_unengaged_streak
  FROM (
    SELECT
      count(*) AS auto_emails_sent,
      count(*) FILTER (WHERE m.provider_message_id IS NOT NULL) AS auto_emails_tracked,
      count(*) FILTER (WHERE m.opened_at IS NOT NULL) AS auto_emails_opened,
      count(*) FILTER (WHERE m.clicked_at IS NOT NULL) AS auto_emails_clicked,
      max(m.created_at) AS auto_last_sent_at,
      GREATEST(max(m.opened_at), max(m.clicked_at)) AS auto_last_engaged_at
    FROM public.mail_events m
    JOIN public.mail_contacts c ON c.id = m.contact_id
    WHERE c.email = p.email::citext AND m.event_type = 'automation_sent'
  ) a
) am ON true;

REVOKE ALL ON public.admin_customer_overview FROM anon, authenticated;

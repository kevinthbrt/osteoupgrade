# Partenaires apporteurs

Des abonnés qui recommandent OsteoUpgrade et MyOsteoflow contre une commission,
au titre d'un contrat d'apporteur d'affaires validé par l'expert-comptable.

## Règles du contrat

- Rattachement : abonnement souscrit avec le code de l'apporteur (son code de
  parrainage), ou prospect signalé à l'avance puis rattaché à la main par
  l'équipe s'il s'abonne sans code dans les 60 jours.
- Commission : 20 % du montant HT encaissé pendant les 12 mois qui suivent le
  premier paiement effectif. Les prix sont TTC : la TVA est retirée.
- Acquisition : 30 jours après l'encaissement, si le paiement n'a été ni
  remboursé ni contesté. Ensuite, elle est définitive.
- La commission remplace le mois offert du parrain. Le filleul garde le sien.
- Relevé trimestriel envoyé dans les 15 jours après la fin du trimestre ;
  l'apporteur facture, la société paie sous 30 jours. Sous 30 €, report.
- DAS2 au-delà de 2 400 € versés sur l'année à un même apporteur.

## Où c'est dans le code

- Tables : `apporteurs`, `apporteur_prospects`, `apporteur_versements`
  (`supabase/migrations/20261209_apporteurs.sql`). Pas de politique RLS : tout
  passe par la clé service-role.
- Calcul : `lib/apporteurs.ts`. Rien n'est stocké, les commissions sont
  recalculées depuis les factures Stripe à chaque affichage.
- Équipe : `/equipe/apporteurs` (rubrique Chiffres), API `/api/equipe/apporteurs`.
- Apporteur : `/apporteur`, API `/api/apporteur`. Lien depuis `/parrainage`.
- Webhook : `creditReferral` ne crédite pas le mois offert d'un apporteur
  actif et ne lui envoie pas l'email « 1 mois offert ».

## Ajouter un apporteur

Une fois le contrat signé : espace équipe, Chiffres, Apporteurs, « Nouvel
apporteur », avec l'email de son compte. Son code de parrainage est activé (y
compris s'il est Membre Fondateur) et devient son code d'apporteur.

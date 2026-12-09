/**
 * Tenue des comptes de l'espace équipe : ce que Stripe a encaissé sur un
 * mois, réparti par produit, moins les frais, les remboursements et les
 * dépenses saisies à la main.
 *
 * MyOsteoflow et OsteoUpgrade partagent le même compte Stripe : la
 * répartition se fait par identifiant de prix (STRIPE_PLANS). Un prix
 * inconnu (ancien tarif, facture manuelle) tombe dans « Autre ».
 */

import { stripe, STRIPE_PLANS } from '@/lib/stripe'
import { supabaseAdmin } from '@/lib/supabase-server'
import { ajouterMois } from '@/lib/equipe'

export type LigneProduit = 'premium' | 'osteoflow' | 'osteoupgrade' | 'autre'
export const LIGNE_LABELS: Record<LigneProduit, string> = {
  premium: 'Premium (les deux)',
  osteoflow: 'MyOsteoflow',
  osteoupgrade: 'OsteoUpgrade',
  autre: 'Autre',
}

function produitDuPrix(priceId: string | null | undefined): LigneProduit {
  if (!priceId) return 'autre'
  for (const plan of Object.values(STRIPE_PLANS)) {
    if (plan.priceId && plan.priceId === priceId) {
      if (plan.plan === 'osteoflow') return 'osteoflow'
      if (plan.plan === 'osteoupgrade') return 'osteoupgrade'
      return 'premium'
    }
  }
  return 'autre'
}

function bornes(mois: string): { gte: number; lt: number } {
  // Mois civil à Paris : minuit à Paris ≈ 23 h UTC la veille (22 h en été).
  // Une heure d'écart sur une borne n'a pas d'effet comptable sensible ; on
  // retient minuit UTC, plus simple à vérifier dans le tableau de bord Stripe.
  const gte = Math.floor(new Date(`${mois}T00:00:00Z`).getTime() / 1000)
  const lt = Math.floor(new Date(`${ajouterMois(mois, 1)}T00:00:00Z`).getTime() / 1000)
  return { gte, lt }
}

export type ComptaMois = {
  mois: string
  stripeDisponible: boolean
  ventes: { total: number; parProduit: Record<LigneProduit, number>; factures: number; nouveaux: number; renouvellements: number }
  remboursements: number
  frais: number
  depenses: { total: number; lignes: any[] }
  net: number
  mrr: number
  abonnesActifs: number
  resiliations: number
  dernieresVentes: { date: string; montant: number; produit: LigneProduit; client: string | null; motif: string | null }[]
}

/** Revenu mensuel récurrent : abonnements actifs ramenés au mois. */
async function mrrActuel(): Promise<{ mrr: number; actifs: number }> {
  let mrr = 0
  let actifs = 0
  for await (const sub of stripe.subscriptions.list({ status: 'active', limit: 100 })) {
    actifs++
    for (const item of sub.items.data) {
      const prix: any = item.price
      const montant = (prix.unit_amount || 0) * (item.quantity || 1)
      const interval = prix.recurring?.interval
      const nb = prix.recurring?.interval_count || 1
      mrr += interval === 'year' ? montant / (12 * nb) : interval === 'month' ? montant / nb : 0
    }
  }
  return { mrr: Math.round(mrr), actifs }
}

export async function comptaDuMois(mois: string, options: { mrr?: boolean } = {}): Promise<ComptaMois> {
  const { gte, lt } = bornes(mois)
  const parProduit: Record<LigneProduit, number> = { premium: 0, osteoflow: 0, osteoupgrade: 0, autre: 0 }
  let total = 0
  let factures = 0
  let nouveaux = 0
  let renouvellements = 0
  let remboursements = 0
  let frais = 0
  const dernieresVentes: ComptaMois['dernieresVentes'] = []
  let stripeDisponible = Boolean(process.env.STRIPE_SECRET_KEY)
  let mrr = 0
  let abonnesActifs = 0

  if (stripeDisponible) {
    try {
      for await (const inv of stripe.invoices.list({ status: 'paid', created: { gte, lt }, limit: 100 })) {
        if (!inv.amount_paid) continue
        factures++
        total += inv.amount_paid
        if (inv.billing_reason === 'subscription_create') nouveaux++
        else if (inv.billing_reason === 'subscription_cycle') renouvellements++

        // Répartition au prorata des lignes : une facture de passage
        // mensuel → annuel peut mêler un crédit et un débit.
        const lignes = inv.lines.data.filter((l: any) => (l.amount || 0) > 0)
        const somme = lignes.reduce((n: number, l: any) => n + l.amount, 0) || 1
        let produitPrincipal: LigneProduit = 'autre'
        let plusGros = -1
        for (const l of lignes as any[]) {
          const priceId = l.pricing?.price_details?.price || l.price?.id
          const p = produitDuPrix(typeof priceId === 'string' ? priceId : priceId?.id)
          const part = Math.round((inv.amount_paid * l.amount) / somme)
          parProduit[p] += part
          if (l.amount > plusGros) {
            plusGros = l.amount
            produitPrincipal = p
          }
        }
        if (!lignes.length) parProduit.autre += inv.amount_paid

        dernieresVentes.push({
          date: new Date((inv.status_transitions?.paid_at || inv.created) * 1000).toISOString(),
          montant: inv.amount_paid,
          produit: produitPrincipal,
          client: inv.customer_email || inv.customer_name || null,
          motif:
            inv.billing_reason === 'subscription_create'
              ? 'Nouvel abonnement'
              : inv.billing_reason === 'subscription_cycle'
                ? 'Renouvellement'
                : inv.billing_reason === 'subscription_update'
                  ? 'Changement d’offre'
                  : 'Facture',
        })
      }

      for await (const r of stripe.refunds.list({ created: { gte, lt }, limit: 100 })) {
        if (r.status === 'succeeded') remboursements += r.amount
      }

      for await (const bt of stripe.balanceTransactions.list({ created: { gte, lt }, limit: 100 })) {
        frais += bt.fee || 0
      }

      if (options.mrr) {
        const m = await mrrActuel()
        mrr = m.mrr
        abonnesActifs = m.actifs
      }
    } catch (err) {
      console.error('Compta Stripe indisponible:', err)
      stripeDisponible = false
    }
  }

  const { data: depenses } = await supabaseAdmin
    .from('equipe_depenses')
    .select('*')
    .gte('spent_on', mois)
    .lt('spent_on', ajouterMois(mois, 1))
    .order('spent_on')
  const totalDepenses = (depenses || []).reduce((n: number, d: any) => n + d.amount_cents, 0)

  const { count: resiliations } = await supabaseAdmin
    .from('admin_customer_overview')
    .select('id', { count: 'exact', head: true })
    .gte('canceled_at', `${mois}T00:00:00Z`)
    .lt('canceled_at', `${ajouterMois(mois, 1)}T00:00:00Z`)

  dernieresVentes.sort((a, b) => b.date.localeCompare(a.date))

  return {
    mois,
    stripeDisponible,
    ventes: { total, parProduit, factures, nouveaux, renouvellements },
    remboursements,
    frais,
    depenses: { total: totalDepenses, lignes: depenses || [] },
    net: total - remboursements - frais - totalDepenses,
    mrr,
    abonnesActifs,
    resiliations: resiliations || 0,
    dernieresVentes: dernieresVentes.slice(0, 50),
  }
}

/** Ventes encaissées du mois, sans le détail (tableau de bord, objectifs). */
export async function ventesDuMois(mois: string): Promise<number | null> {
  if (!process.env.STRIPE_SECRET_KEY) return null
  try {
    const { gte, lt } = bornes(mois)
    let total = 0
    for await (const inv of stripe.invoices.list({ status: 'paid', created: { gte, lt }, limit: 100 })) total += inv.amount_paid
    return total
  } catch {
    return null
  }
}

/** Export CSV (séparateur point-virgule, lisible par Excel en français). */
export function comptaEnCsv(c: ComptaMois): string {
  const e = (cents: number) => (cents / 100).toFixed(2).replace('.', ',')
  const lignes = [
    ['Rubrique', 'Détail', 'Montant (€)'],
    ...Object.entries(c.ventes.parProduit).map(([p, v]) => ['Ventes', LIGNE_LABELS[p as LigneProduit], e(v)]),
    ['Ventes', 'Total encaissé', e(c.ventes.total)],
    ['Remboursements', '', e(-c.remboursements)],
    ['Frais Stripe', '', e(-c.frais)],
    ...c.depenses.lignes.map((d: any) => ['Dépense', `${d.spent_on} ${d.label}`, e(-d.amount_cents)]),
    ['Résultat', '', e(c.net)],
  ]
  return lignes.map((l) => l.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(';')).join('\n')
}

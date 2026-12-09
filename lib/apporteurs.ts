/**
 * Partenaires apporteurs : calcul des commissions dues au titre du contrat
 * d'apporteur d'affaires.
 *
 * Règles du contrat (articles 2 à 4 et 10) :
 * - un client est rattaché à l'apporteur s'il s'est abonné avec son code
 *   (metadata `referrer_user_id` de l'abonnement Stripe), ou s'il a été
 *   signalé à l'avance puis rattaché à la main par l'équipe ;
 * - commission = taux (20 %) du montant HT encaissé, pendant les 12 mois qui
 *   suivent le premier paiement effectif du client ;
 * - elle est acquise 30 jours après l'encaissement, si le paiement n'a été ni
 *   remboursé ni contesté dans ce délai ; ensuite, elle est définitive ;
 * - l'essai gratuit et le mois offert (crédit de solde) ne rapportent rien :
 *   seul `amount_paid` compte ;
 * - un client qui s'abonne après la fin du contrat n'est pas rattaché ; après
 *   une fin pour manquement grave, les paiements postérieurs ne comptent plus.
 *
 * Rien n'est stocké : tout est recalculé depuis Stripe à chaque affichage.
 * Le volume (quelques dizaines de factures par apporteur) le permet.
 */

import type Stripe from 'stripe'
import { stripe, STRIPE_PLANS } from '@/lib/stripe'
import { supabaseAdmin } from '@/lib/supabase-server'

export const DELAI_ACQUISITION_JOURS = 30
export const DELAI_SIGNALEMENT_JOURS = 60
/** Seuil de déclaration DAS2 : sommes versées à un même bénéficiaire sur l'année. */
export const SEUIL_DAS2_CENTS = 240000
/** En dessous, le montant d'un trimestre est reporté au suivant (article 4). */
export const MINIMUM_VERSEMENT_CENTS = 3000

export type ApporteurFiche = {
  id: string
  profile_id: string
  taux_pct: number
  duree_mois: number
  contrat_signe_le: string | null
  fin_contrat_le: string | null
  fin_pour_manquement: boolean
  regime_tva: 'franchise' | 'assujetti'
  siret: string | null
  notes: string | null
}

export type StatutCommission = 'en_attente' | 'acquise' | 'annulee'

export type LigneCommission = {
  factureId: string
  numero: string | null
  client: string
  offre: string
  payeLe: string
  acquiseLe: string
  /** Premier jour du trimestre civil où la commission est acquise. */
  trimestre: string
  encaisseTtc: number
  encaisseHt: number
  rembourse: number
  commission: number
  statut: StatutCommission
}

export type Filleul = {
  customerId: string
  client: string
  source: 'code' | 'signalement'
  premierPaiement: string | null
  finCommission: string | null
  commissionTotale: number
}

export type Versement = {
  id: string
  trimestre: string
  montant_ht_cents: number
  tva_cents: number
  facture_ref: string | null
  paye_le: string
}

export type Trimestre = { trimestre: string; acquis: number; verse: number }

export type CalculApporteur = {
  stripeDisponible: boolean
  code: string | null
  codeActif: boolean
  filleuls: Filleul[]
  lignes: LigneCommission[]
  versements: Versement[]
  trimestres: Trimestre[]
  totaux: { acquis: number; enAttente: number; verse: number; resteDu: number }
  /** Versé par année civile, pour la DAS2. */
  parAnnee: { annee: number; verse: number; depasseSeuil: boolean }[]
}

// ── Dates ───────────────────────────────────────────────────────────────────

const JOUR_MS = 24 * 3600 * 1000

function dateParis(ms: number): string {
  return new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms))
}

export function trimestreDe(jour: string): string {
  const [a, m] = jour.split('-').map(Number)
  const debut = Math.floor((m - 1) / 3) * 3 + 1
  return `${a}-${String(debut).padStart(2, '0')}-01`
}

export function libelleTrimestre(trimestre: string): string {
  const [a, m] = trimestre.split('-').map(Number)
  return `T${Math.floor((m - 1) / 3) + 1} ${a}`
}

function ajouterMoisMs(ms: number, n: number): number {
  const d = new Date(ms)
  d.setUTCMonth(d.getUTCMonth() + n)
  return d.getTime()
}

function finDeJourneeParis(jour: string): number {
  // Une date de fin de contrat couvre toute la journée : on prend minuit UTC
  // le lendemain, l'heure d'écart avec Paris est sans effet pratique.
  return new Date(`${jour}T00:00:00Z`).getTime() + JOUR_MS
}

// ── Stripe ──────────────────────────────────────────────────────────────────

function offreDeFacture(inv: Stripe.Invoice): string {
  for (const l of inv.lines.data as any[]) {
    const priceId = l.pricing?.price_details?.price || l.price?.id
    const id = typeof priceId === 'string' ? priceId : priceId?.id
    const plan = Object.values(STRIPE_PLANS).find((p) => p.priceId && p.priceId === id)
    if (plan) return plan.name
  }
  return inv.lines.data[0]?.description || 'Abonnement'
}

/**
 * Part hors taxes d'un paiement. Les prix sont TTC : avec Stripe Tax, la TVA
 * figure sur la facture (`total_taxes`) et on la retire au prorata du montant
 * payé. Les factures antérieures à l'activation de Stripe Tax ne portent pas
 * de TVA alors qu'elle était due : on l'extrait au taux de 20 %.
 */
function partHt(inv: Stripe.Invoice): number {
  const paye = inv.amount_paid || 0
  if (!paye) return 0
  const taxes = (inv.total_taxes || []).reduce((n, t) => n + (t.amount || 0), 0)
  if (inv.automatic_tax?.enabled) {
    if (!inv.total) return paye
    return Math.round((paye * (inv.total - taxes)) / inv.total)
  }
  return Math.round(paye / 1.2)
}

/** Montant remboursé ou contesté dans les 30 jours suivant le paiement. */
async function rembourseDansLeDelai(inv: Stripe.Invoice, payeLeMs: number): Promise<number> {
  const limite = Math.floor((payeLeMs + DELAI_ACQUISITION_JOURS * JOUR_MS) / 1000)
  let total = 0
  const paiements = await stripe.invoicePayments.list({ invoice: inv.id!, limit: 10 })
  for (const p of paiements.data) {
    const pi = p.payment?.payment_intent
    const piId = typeof pi === 'string' ? pi : pi?.id
    if (!piId) continue
    const [remboursements, litiges] = await Promise.all([
      stripe.refunds.list({ payment_intent: piId, limit: 100 }),
      stripe.disputes.list({ payment_intent: piId, limit: 100 }),
    ])
    for (const r of remboursements.data) {
      if (r.status !== 'failed' && r.status !== 'canceled' && r.created <= limite) total += r.amount
    }
    for (const d of litiges.data) {
      if (d.created <= limite && d.status !== 'won') total += d.amount
    }
  }
  return Math.min(total, inv.amount_paid || 0)
}

/** Clients Stripe rattachés à l'apporteur, avec leur origine. */
async function clientsRattaches(fiche: ApporteurFiche): Promise<Map<string, 'code' | 'signalement'>> {
  const clients = new Map<string, 'code' | 'signalement'>()

  // Abonnements souscrits avec son code : le checkout recopie l'identifiant
  // du parrain dans les metadata de l'abonnement.
  try {
    const recherche = stripe.subscriptions.search({ query: `metadata['referrer_user_id']:'${fiche.profile_id}'`, limit: 100 })
    for await (const sub of recherche) {
      if (sub.metadata?.userId === fiche.profile_id) continue
      clients.set(typeof sub.customer === 'string' ? sub.customer : sub.customer.id, 'code')
    }
  } catch (err) {
    // Recherche indisponible : l'historique des parrainages ci-dessous suffit.
    console.error('Apporteurs : recherche Stripe indisponible')
  }

  // La recherche Stripe a quelques secondes de retard sur les écritures : on
  // complète avec l'historique des parrainages, écrit par le webhook.
  const { data: transactions } = await supabaseAdmin
    .from('referral_transactions')
    .select('stripe_subscription_id')
    .eq('referrer_id', fiche.profile_id)
  for (const t of transactions || []) {
    if (!t.stripe_subscription_id) continue
    try {
      const sub = await stripe.subscriptions.retrieve(t.stripe_subscription_id)
      const id = typeof sub.customer === 'string' ? sub.customer : sub.customer.id
      if (!clients.has(id)) clients.set(id, 'code')
    } catch {
      // Abonnement supprimé côté Stripe : rien à compter.
    }
  }

  const { data: prospects } = await supabaseAdmin
    .from('apporteur_prospects')
    .select('stripe_customer_id')
    .eq('apporteur_id', fiche.id)
    .eq('statut', 'rattache')
  for (const p of prospects || []) {
    if (p.stripe_customer_id && !clients.has(p.stripe_customer_id)) clients.set(p.stripe_customer_id, 'signalement')
  }

  return clients
}

// ── Calcul ──────────────────────────────────────────────────────────────────

export async function calculerApporteur(fiche: ApporteurFiche, maintenant = Date.now()): Promise<CalculApporteur> {
  const [{ data: code }, { data: versementsBruts }] = await Promise.all([
    supabaseAdmin.from('referral_codes').select('referral_code, is_active').eq('user_id', fiche.profile_id).maybeSingle(),
    supabaseAdmin
      .from('apporteur_versements')
      .select('id, trimestre, montant_ht_cents, tva_cents, facture_ref, paye_le')
      .eq('apporteur_id', fiche.id)
      .order('trimestre', { ascending: true }),
  ])
  const versements = (versementsBruts || []) as Versement[]

  const lignes: LigneCommission[] = []
  const filleuls: Filleul[] = []
  const stripeDisponible = Boolean(process.env.STRIPE_SECRET_KEY)
  const finContratMs = fiche.fin_contrat_le ? finDeJourneeParis(fiche.fin_contrat_le) : null

  if (stripeDisponible) {
    const clients = await clientsRattaches(fiche)
    for (const [customerId, source] of clients) {
      const factures: Stripe.Invoice[] = []
      for await (const inv of stripe.invoices.list({ customer: customerId, status: 'paid', limit: 100 })) {
        if ((inv.amount_paid || 0) > 0) factures.push(inv)
      }
      const payeLe = (inv: Stripe.Invoice) => (inv.status_transitions?.paid_at || inv.created) * 1000
      factures.sort((a, b) => payeLe(a) - payeLe(b))

      const premiere = factures[0]
      const nomClient = premiere?.customer_name || premiere?.customer_email || customerId
      const filleul: Filleul = { customerId, client: nomClient, source, premierPaiement: null, finCommission: null, commissionTotale: 0 }
      filleuls.push(filleul)
      if (!premiere) continue

      const debut = payeLe(premiere)
      // Abonné après la fin du contrat : le code était désactivé, pas de rattachement.
      if (finContratMs && debut >= finContratMs) continue
      const fin = ajouterMoisMs(debut, fiche.duree_mois)
      filleul.premierPaiement = dateParis(debut)
      filleul.finCommission = dateParis(fin - JOUR_MS)

      for (const inv of factures) {
        const t = payeLe(inv)
        if (t >= fin) break
        if (fiche.fin_pour_manquement && finContratMs && t >= finContratMs) break

        const ttc = inv.amount_paid
        const ht = partHt(inv)
        const rembourse = await rembourseDansLeDelai(inv, t)
        const htNet = ttc ? Math.round((ht * (ttc - rembourse)) / ttc) : 0
        const commission = Math.round((htNet * fiche.taux_pct) / 100)
        const acquiseMs = t + DELAI_ACQUISITION_JOURS * JOUR_MS
        const acquiseLe = dateParis(acquiseMs)
        const statut: StatutCommission = commission <= 0 ? 'annulee' : maintenant >= acquiseMs ? 'acquise' : 'en_attente'

        lignes.push({
          factureId: inv.id!,
          numero: inv.number,
          client: inv.customer_name || inv.customer_email || nomClient,
          offre: offreDeFacture(inv),
          payeLe: dateParis(t),
          acquiseLe,
          trimestre: trimestreDe(acquiseLe),
          encaisseTtc: ttc,
          encaisseHt: ht,
          rembourse,
          commission: statut === 'annulee' ? 0 : commission,
          statut,
        })
        if (statut !== 'annulee') filleul.commissionTotale += commission
      }
    }
  }

  lignes.sort((a, b) => a.payeLe.localeCompare(b.payeLe))

  const parTrimestre = new Map<string, Trimestre>()
  const trimestre = (cle: string) => {
    if (!parTrimestre.has(cle)) parTrimestre.set(cle, { trimestre: cle, acquis: 0, verse: 0 })
    return parTrimestre.get(cle)!
  }
  let acquis = 0
  let enAttente = 0
  for (const l of lignes) {
    if (l.statut === 'acquise') {
      acquis += l.commission
      trimestre(l.trimestre).acquis += l.commission
    } else if (l.statut === 'en_attente') {
      enAttente += l.commission
    }
  }
  let verse = 0
  const parAnnee = new Map<number, number>()
  for (const v of versements) {
    verse += v.montant_ht_cents
    trimestre(v.trimestre).verse += v.montant_ht_cents
    const annee = Number(v.paye_le.slice(0, 4))
    // La DAS2 porte sur les sommes versées, TVA comprise.
    parAnnee.set(annee, (parAnnee.get(annee) || 0) + v.montant_ht_cents + v.tva_cents)
  }

  return {
    stripeDisponible,
    code: code?.referral_code || null,
    codeActif: Boolean(code?.is_active),
    filleuls,
    lignes,
    versements,
    trimestres: [...parTrimestre.values()].sort((a, b) => a.trimestre.localeCompare(b.trimestre)),
    totaux: { acquis, enAttente, verse, resteDu: Math.max(0, acquis - verse) },
    parAnnee: [...parAnnee.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([annee, v]) => ({ annee, verse: v, depasseSeuil: v > SEUIL_DAS2_CENTS })),
  }
}

/** Fiche d'apporteur d'un profil, ou null s'il n'en est pas un. */
export async function ficheDuProfil(profileId: string): Promise<ApporteurFiche | null> {
  const { data } = await supabaseAdmin.from('apporteurs').select('*').eq('profile_id', profileId).maybeSingle()
  return (data as ApporteurFiche) || null
}

/** Vrai si le profil a un contrat d'apporteur en cours : son mois offert de parrain est alors remplacé par la commission. */
export async function estApporteurActif(profileId: string): Promise<boolean> {
  const fiche = await ficheDuProfil(profileId)
  if (!fiche) return false
  if (!fiche.fin_contrat_le) return true
  return Date.now() < finDeJourneeParis(fiche.fin_contrat_le)
}

/** Relevé trimestriel au format CSV (article 4), commissions acquises sur le trimestre. */
export function releveCsv(calcul: CalculApporteur, trimestre: string): string {
  const euros = (c: number) => (c / 100).toFixed(2).replace('.', ',')
  const lignes = calcul.lignes.filter((l) => l.statut === 'acquise' && l.trimestre === trimestre)
  const entete = ['Client', 'Offre', 'Facture', 'Payé le', 'Acquise le', 'Encaissé TTC', 'Encaissé HT', 'Remboursé', 'Commission HT']
  const corps = lignes.map((l) =>
    [l.client, l.offre, l.numero || '', l.payeLe, l.acquiseLe, euros(l.encaisseTtc), euros(l.encaisseHt), euros(l.rembourse), euros(l.commission)]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(';'),
  )
  const total = lignes.reduce((n, l) => n + l.commission, 0)
  return [entete.join(';'), ...corps, '', `"Total ${libelleTrimestre(trimestre)}";;;;;;;;"${euros(total)}"`].join('\n')
}

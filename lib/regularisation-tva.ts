/**
 * Régularisation de la TVA sur les factures d'abonnement émises sans TVA
 * entre juillet et décembre 2026, avant l'activation de Stripe Tax.
 *
 * Validé par l'expert-comptable (décembre 2026) :
 * - chaque facture est annulée par un avoir, puis remplacée par une nouvelle
 *   facture du même montant TTC, TVA à 20 % incluse : les prix affichés
 *   étaient des prix finaux, le client ne paie rien de plus ;
 * - la nouvelle facture est datée du jour (chronologie des numéros et des
 *   dates) et mentionne la facture annulée ;
 * - les deux factures hors Union européenne (0003 Canada, 0017 Malaisie)
 *   restent telles quelles ;
 * - aucun email automatique : avoir créé avec `email_type: 'none'`, facture
 *   marquée payée hors Stripe (pas de prélèvement, pas de reçu).
 *
 * L'opération est rejouable : la facture d'origine reçoit en metadata
 * l'identifiant de sa remplaçante, et chaque étape vérifie ce qui existe
 * déjà avant de créer quoi que ce soit.
 */

import type Stripe from 'stripe'
import { stripe } from '@/lib/stripe'

/** La liste validée par l'expert-comptable : 23 factures, clients en France. */
export const FACTURES_A_REGULARISER = [
  'EMJKBUFR-0001', 'EMJKBUFR-0002', 'EMJKBUFR-0005', 'EMJKBUFR-0007', 'EMJKBUFR-0015',
  'EMJKBUFR-0018', 'EMJKBUFR-0019', 'EMJKBUFR-0020', 'EMJKBUFR-0021', 'EMJKBUFR-0022',
  'EMJKBUFR-0024', 'EMJKBUFR-0026', 'EMJKBUFR-0027', 'EMJKBUFR-0028', 'EMJKBUFR-0029',
  'EMJKBUFR-0030', 'EMJKBUFR-0032', 'EMJKBUFR-0034', 'EMJKBUFR-0035', 'EMJKBUFR-0036',
  'EMJKBUFR-0037', 'EMJKBUFR-0038', 'EMJKBUFR-0040',
] as const

const MARQUEUR = 'regularisation_tva_2026'

export type EtatFacture = {
  numero: string
  factureId: string | null
  client: string | null
  date: string | null
  ttc: number
  ht: number
  tva: number
  avoir: string | null
  remplacante: string | null
  statut: 'a_faire' | 'faite' | 'introuvable' | 'anomalie'
  detail?: string
}

const dateFr = (s: number) =>
  new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(s * 1000))

function montants(ttc: number) {
  const ht = Math.round(ttc / 1.2)
  return { ttc, ht, tva: ttc - ht }
}

async function factureParNumero(numero: string): Promise<Stripe.Invoice | null> {
  const r = await stripe.invoices.search({ query: `number:'${numero}'`, limit: 1 })
  return r.data[0] || null
}

/** Taux de TVA à 20 % inclus, créé une fois et réutilisé. */
async function tauxTva(): Promise<string> {
  for await (const t of stripe.taxRates.list({ active: true, limit: 100 })) {
    if (t.metadata?.usage === MARQUEUR) return t.id
  }
  const t = await stripe.taxRates.create({
    display_name: 'TVA',
    description: 'TVA France 20 % (régularisation 2026)',
    percentage: 20,
    inclusive: true,
    country: 'FR',
    jurisdiction: 'FR',
    tax_type: 'vat',
    metadata: { usage: MARQUEUR },
  })
  return t.id
}

async function avoirExistant(invoiceId: string): Promise<Stripe.CreditNote | null> {
  const r = await stripe.creditNotes.list({ invoice: invoiceId, limit: 10 })
  return r.data.find((c) => c.metadata?.usage === MARQUEUR && c.status !== 'void') || null
}

async function remplacanteExistante(origine: Stripe.Invoice): Promise<Stripe.Invoice | null> {
  const id = origine.metadata?.remplacee_par
  if (id) return stripe.invoices.retrieve(id)
  const customer = typeof origine.customer === 'string' ? origine.customer : origine.customer!.id
  for await (const inv of stripe.invoices.list({ customer, limit: 100 })) {
    if (inv.metadata?.remplace === origine.id && inv.status !== 'void') return inv
  }
  return null
}

/** État de chaque facture de la liste, sans rien modifier. */
export async function etatRegularisation(): Promise<EtatFacture[]> {
  const etats: EtatFacture[] = []
  for (const numero of FACTURES_A_REGULARISER) {
    const inv = await factureParNumero(numero)
    if (!inv) {
      etats.push({ numero, factureId: null, client: null, date: null, ttc: 0, ht: 0, tva: 0, avoir: null, remplacante: null, statut: 'introuvable' })
      continue
    }
    const m = montants(inv.amount_paid)
    const base = {
      numero,
      factureId: inv.id!,
      client: inv.customer_name || inv.customer_email,
      date: dateFr(inv.status_transitions?.paid_at || inv.created),
      ...m,
    }
    if (inv.status !== 'paid' || inv.total !== inv.amount_paid || (inv.total_taxes || []).length) {
      etats.push({ ...base, avoir: null, remplacante: null, statut: 'anomalie', detail: 'Facture non payée, partiellement payée ou déjà taxée : à traiter à la main.' })
      continue
    }
    const [avoir, remplacante] = await Promise.all([avoirExistant(inv.id!), remplacanteExistante(inv)])
    const faite = Boolean(avoir && remplacante && remplacante.status === 'paid')
    etats.push({ ...base, avoir: avoir?.number || null, remplacante: remplacante?.number || null, statut: faite ? 'faite' : 'a_faire' })
  }
  return etats
}

/** Régularise une facture : avoir, nouvelle facture avec TVA, marquage. */
export async function regulariser(numero: string): Promise<EtatFacture> {
  if (!(FACTURES_A_REGULARISER as readonly string[]).includes(numero)) throw new Error(`${numero} ne fait pas partie de la liste validée.`)
  const inv = await factureParNumero(numero)
  if (!inv) throw new Error(`${numero} introuvable.`)
  if (inv.status !== 'paid' || inv.total !== inv.amount_paid || (inv.total_taxes || []).length) {
    throw new Error(`${numero} : facture non payée, partiellement payée ou déjà taxée.`)
  }
  const customer = typeof inv.customer === 'string' ? inv.customer : inv.customer!.id
  const datePaiement = dateFr(inv.status_transitions?.paid_at || inv.created)
  const { ttc, ht, tva } = montants(inv.amount_paid)

  // 1. L'avoir, réglé « hors Stripe » : rien n'est remboursé, rien n'est envoyé.
  let avoir = await avoirExistant(inv.id!)
  if (!avoir) {
    avoir = await stripe.creditNotes.create({
      invoice: inv.id!,
      amount: ttc,
      out_of_band_amount: ttc,
      email_type: 'none',
      memo: `Annulation pour régularisation de la TVA : la facture ${numero} est remplacée par une nouvelle facture du même montant, TVA à 20 % incluse.`,
      metadata: { usage: MARQUEUR },
    })
  }

  // 2. La facture de remplacement, datée du jour, même montant TTC.
  let nouvelle = await remplacanteExistante(inv)
  if (!nouvelle) {
    const taux = await tauxTva()
    nouvelle = await stripe.invoices.create({
      customer,
      collection_method: 'charge_automatically',
      auto_advance: false,
      pending_invoice_items_behavior: 'exclude',
      currency: inv.currency,
      custom_fields: [{ name: 'Remplace la facture', value: numero }],
      footer:
        `Facture établie en remplacement de la facture ${numero} du ${datePaiement}, annulée par l'avoir ${avoir.number}, ` +
        'pour faire apparaître la TVA. Le montant est inchangé et a déjà été réglé.',
      metadata: { usage: MARQUEUR, remplace: inv.id!, remplace_numero: numero },
    })
    for (const ligne of inv.lines.data) {
      await stripe.invoiceItems.create({
        customer,
        invoice: nouvelle.id!,
        currency: inv.currency,
        amount: ligne.amount,
        description: ligne.description || 'Abonnement',
        period: ligne.period ? { start: ligne.period.start, end: ligne.period.end } : undefined,
        tax_rates: [taux],
        metadata: { usage: MARQUEUR },
      })
    }
  }

  // 3. Finalisation sans prélèvement, puis paiement constaté hors Stripe.
  if (nouvelle.status === 'draft') nouvelle = await stripe.invoices.finalizeInvoice(nouvelle.id!, { auto_advance: false })
  if (nouvelle.total !== ttc) throw new Error(`${numero} : la facture de remplacement fait ${nouvelle.total} centimes au lieu de ${ttc}. Rien n'a été marqué payé.`)
  if (nouvelle.status === 'open') nouvelle = await stripe.invoices.pay(nouvelle.id!, { paid_out_of_band: true })

  // 4. Lien retour sur la facture d'origine, qui sert aussi de garde-fou.
  if (inv.metadata?.remplacee_par !== nouvelle.id) {
    await stripe.invoices.update(inv.id!, { metadata: { remplacee_par: nouvelle.id!, avoir: avoir.id } })
  }

  return {
    numero,
    factureId: inv.id!,
    client: inv.customer_name || inv.customer_email,
    date: datePaiement,
    ttc,
    ht,
    tva,
    avoir: avoir.number,
    remplacante: nouvelle.number,
    statut: nouvelle.status === 'paid' ? 'faite' : 'anomalie',
  }
}

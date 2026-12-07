import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin } from '@/lib/equipe-server'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

/**
 * GET ?campagne=… : ce qu'a rapporté une campagne (le `utm_campaign` des
 * liens d'une fiche de sortie), par réseau.
 *
 * Les abonnements Stripe portent l'attribution dans leurs metadata (posée au
 * paiement depuis le cookie de premier contact) ; les inscriptions aux
 * funnels la portent dans `funnel_leads.utm`.
 */
export async function GET(request: Request) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const campagne = new URL(request.url).searchParams.get('campagne') || ''
  if (!/^[a-z0-9-]{1,60}$/.test(campagne)) return erreur('Campagne invalide')

  const parSource: Record<string, { essais: number; abonnes: number; leads: number }> = {}
  const ligne = (s: string) => (parSource[s] ||= { essais: 0, abonnes: 0, leads: 0 })

  try {
    const res = await stripe.subscriptions.search({ query: `metadata['utm_campaign']:'${campagne}'`, limit: 100 })
    for (const sub of res.data) {
      const l = ligne(sub.metadata?.utm_source || 'inconnu')
      if (sub.trial_start) l.essais++
      if (sub.status === 'active' || sub.status === 'past_due') l.abonnes++
    }
  } catch (err) {
    console.error('Résultats de campagne (Stripe):', err)
  }

  const { data: leads } = await supabaseAdmin.from('funnel_leads').select('utm').eq('utm->>utm_campaign', campagne)
  for (const lead of leads || []) ligne((lead as any).utm?.utm_source || 'inconnu').leads++

  const total = Object.values(parSource).reduce(
    (t, l) => ({ essais: t.essais + l.essais, abonnes: t.abonnes + l.abonnes, leads: t.leads + l.leads }),
    { essais: 0, abonnes: 0, leads: 0 }
  )
  return NextResponse.json({ campagne, total, parSource })
}

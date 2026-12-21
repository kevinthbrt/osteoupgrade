import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createRouteHandlerClient } from '@/lib/supabase-server-helpers'
import { supabaseAdmin } from '@/lib/supabase-server'
import { notifyAdmin } from '@/lib/admin-notify'
import { calculerApporteur, ficheDuProfil, DELAI_SIGNALEMENT_JOURS } from '@/lib/apporteurs'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

/**
 * Espace du partenaire apporteur : ses commissions, ses filleuls, ses
 * relevés, et le signalement préalable d'un prospect (article 2 du contrat).
 * Réservé au titulaire de la fiche : un autre compte reçoit un 404.
 */
async function ficheCourante() {
  const supabase = createRouteHandlerClient({ cookies })
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { user: null, fiche: null }
  return { user, fiche: await ficheDuProfil(user.id) }
}

export async function GET() {
  const { user, fiche } = await ficheCourante()
  if (!user) return NextResponse.json({ error: 'Non connecté' }, { status: 401 })
  if (!fiche) return NextResponse.json({ error: 'Pas de contrat d’apporteur' }, { status: 404 })

  const [calcul, { data: prospects }] = await Promise.all([
    calculerApporteur(fiche),
    supabaseAdmin
      .from('apporteur_prospects')
      .select('id, nom, email, signale_le, statut, motif_refus')
      .eq('apporteur_id', fiche.id)
      .order('signale_le', { ascending: false }),
  ])

  return NextResponse.json({
    fiche: {
      taux_pct: fiche.taux_pct,
      duree_mois: fiche.duree_mois,
      contrat_signe_le: fiche.contrat_signe_le,
      fin_contrat_le: fiche.fin_contrat_le,
      regime_tva: fiche.regime_tva,
    },
    calcul,
    prospects: prospects || [],
    delaiSignalementJours: DELAI_SIGNALEMENT_JOURS,
  })
}

export async function POST(request: Request) {
  const { user, fiche } = await ficheCourante()
  if (!user) return NextResponse.json({ error: 'Non connecté' }, { status: 401 })
  if (!fiche) return NextResponse.json({ error: 'Pas de contrat d’apporteur' }, { status: 404 })
  if (fiche.fin_contrat_le && fiche.fin_contrat_le < new Date().toISOString().slice(0, 10)) {
    return NextResponse.json({ error: 'Votre contrat a pris fin.' }, { status: 403 })
  }

  const body = await request.json().catch(() => ({}))
  const nom = String(body.nom || '').trim()
  const email = String(body.email || '').trim().toLowerCase()
  if (!nom || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: 'Indiquez le nom et un email valide.' }, { status: 400 })
  }
  // Article 8 : les coordonnées ne sont transmises qu'avec l'accord du prospect.
  if (body.consentement !== true) {
    return NextResponse.json({ error: 'Confirmez que votre confrère a accepté que vous nous transmettiez ses coordonnées.' }, { status: 400 })
  }

  // Article 2 : le signalement est sans effet pour un client existant.
  const { data: compte } = await supabaseAdmin.from('profiles').select('plan').ilike('email', email).maybeSingle()
  if (compte && compte.plan && compte.plan !== 'free') {
    return NextResponse.json({ error: 'Cette personne est déjà abonnée : le signalement ne peut pas être pris en compte.' }, { status: 409 })
  }

  const { error } = await supabaseAdmin.from('apporteur_prospects').insert({ apporteur_id: fiche.id, nom, email })
  if (error) {
    if (error.code === '23505') {
      return NextResponse.json({ error: 'Ce confrère a déjà été signalé.' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Le signalement n’a pas pu être enregistré.' }, { status: 500 })
  }

  await notifyAdmin('referral', 'Apporteur : nouveau prospect signalé', `${nom} (${email})`)
  return NextResponse.json({ ok: true })
}

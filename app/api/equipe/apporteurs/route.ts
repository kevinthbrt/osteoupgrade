import { NextResponse } from 'next/server'
import { erreur, exigerAdmin } from '@/lib/equipe-server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { stripe } from '@/lib/stripe'
import { calculerApporteur, releveCsv, trimestreDe, type ApporteurFiche } from '@/lib/apporteurs'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

/**
 * Partenaires apporteurs, côté équipe.
 *
 * GET                         la liste des apporteurs
 * GET ?id=…                   le détail : commissions, filleuls, prospects, versements
 * GET ?id=…&releve=AAAA-MM-01 le relevé trimestriel en CSV
 * POST { action, … }          création, modification, versements, prospects
 */
export async function GET(request: Request) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const url = new URL(request.url)
  const id = url.searchParams.get('id')

  if (!id) {
    const { data } = await supabaseAdmin
      .from('apporteurs')
      .select('*, profile:profiles!apporteurs_profile_id_fkey(full_name, email)')
      .order('created_at', { ascending: true })
    return NextResponse.json({ apporteurs: data || [] })
  }

  const { data: fiche } = await supabaseAdmin
    .from('apporteurs')
    .select('*, profile:profiles!apporteurs_profile_id_fkey(full_name, email)')
    .eq('id', id)
    .maybeSingle()
  if (!fiche) return erreur('Apporteur introuvable', 404)

  const calcul = await calculerApporteur(fiche as ApporteurFiche)

  const releve = url.searchParams.get('releve')
  if (releve) {
    const nom = ((fiche as any).profile?.full_name || 'apporteur').normalize('NFD').replace(/[^a-zA-Z0-9]+/g, '-')
    return new NextResponse('﻿' + releveCsv(calcul, releve), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="releve-${nom}-${releve.slice(0, 7)}.csv"`,
      },
    })
  }

  const { data: prospects } = await supabaseAdmin
    .from('apporteur_prospects')
    .select('*')
    .eq('apporteur_id', id)
    .order('signale_le', { ascending: false })

  return NextResponse.json({ fiche, calcul, prospects: prospects || [] })
}

const CHAMPS_FICHE = ['taux_pct', 'duree_mois', 'contrat_signe_le', 'fin_contrat_le', 'fin_pour_manquement', 'regime_tva', 'siret', 'notes'] as const

function champsFiche(body: any) {
  const out: Record<string, any> = {}
  for (const c of CHAMPS_FICHE) {
    if (body[c] === undefined) continue
    out[c] = body[c] === '' ? null : body[c]
  }
  return out
}

/** Code de parrainage actif pour le profil : c'est le code de l'apporteur. */
async function activerCode(profileId: string) {
  const { data: existant } = await supabaseAdmin.from('referral_codes').select('id, is_active').eq('user_id', profileId).maybeSingle()
  if (existant) {
    if (!existant.is_active) await supabaseAdmin.from('referral_codes').update({ is_active: true }).eq('id', existant.id)
    return
  }
  const code = profileId.replace(/-/g, '').slice(0, 8).toUpperCase()
  await supabaseAdmin.from('referral_codes').insert({ user_id: profileId, referral_code: code, is_active: true })
}

export async function POST(request: Request) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const body = await request.json().catch(() => ({}))

  switch (body.action) {
    case 'creer': {
      const email = String(body.email || '').trim().toLowerCase()
      if (!email) return erreur('Indiquez l’email du compte de l’apporteur.')
      const { data: profil } = await supabaseAdmin
        .from('profiles')
        .select('id, is_founding_member')
        .ilike('email', email)
        .maybeSingle()
      if (!profil) return erreur('Aucun compte OsteoUpgrade avec cet email.')
      const { data, error } = await supabaseAdmin
        .from('apporteurs')
        .insert({ profile_id: profil.id, ...champsFiche(body) })
        .select('id')
        .single()
      if (error) return erreur(error.code === '23505' ? 'Ce compte est déjà apporteur.' : error.message)
      await activerCode(profil.id)
      return NextResponse.json({ id: data.id, fondateur: Boolean(profil.is_founding_member) })
    }

    case 'modifier': {
      if (!body.id) return erreur('Apporteur manquant.')
      const { error } = await supabaseAdmin
        .from('apporteurs')
        .update({ ...champsFiche(body), updated_at: new Date().toISOString() })
        .eq('id', body.id)
      if (error) return erreur(error.message)
      return NextResponse.json({ ok: true })
    }

    case 'versement': {
      const montant = Math.round(Number(body.montant_ht_cents))
      if (!body.apporteur_id || !body.paye_le || !Number.isFinite(montant) || montant < 0) {
        return erreur('Indiquez le montant HT et la date du virement.')
      }
      const { error } = await supabaseAdmin.from('apporteur_versements').insert({
        apporteur_id: body.apporteur_id,
        trimestre: trimestreDe(body.trimestre || body.paye_le),
        montant_ht_cents: montant,
        tva_cents: Math.max(0, Math.round(Number(body.tva_cents) || 0)),
        facture_ref: body.facture_ref || null,
        paye_le: body.paye_le,
      })
      if (error) return erreur(error.message)
      return NextResponse.json({ ok: true })
    }

    case 'supprimer_versement': {
      if (!body.id) return erreur('Versement manquant.')
      await supabaseAdmin.from('apporteur_versements').delete().eq('id', body.id)
      return NextResponse.json({ ok: true })
    }

    case 'prospect': {
      if (!body.id || !['en_attente', 'rattache', 'refuse'].includes(body.statut)) return erreur('Prospect ou statut manquant.')
      const maj: Record<string, any> = { statut: body.statut, motif_refus: body.statut === 'refuse' ? body.motif_refus || null : null }
      if (body.statut === 'rattache') {
        const { data: prospect } = await supabaseAdmin.from('apporteur_prospects').select('email').eq('id', body.id).single()
        // L'abonné peut avoir payé avec une autre adresse : l'équipe peut
        // alors donner l'email utilisé, ou l'identifiant client Stripe.
        let customerId: string | null = body.stripe_customer_id || null
        if (!customerId) {
          const email = String(body.email_client || prospect?.email || '').trim()
          const clients = email ? await stripe.customers.list({ email, limit: 1 }) : null
          customerId = clients?.data[0]?.id || null
        }
        if (!customerId) return erreur('Aucun client Stripe avec cet email : indiquez l’email utilisé pour l’abonnement.')
        maj.stripe_customer_id = customerId
      }
      const { error } = await supabaseAdmin.from('apporteur_prospects').update(maj).eq('id', body.id)
      if (error) return erreur(error.message)
      return NextResponse.json({ ok: true })
    }

    default:
      return erreur('Action inconnue.')
  }
}

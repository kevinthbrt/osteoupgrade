import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin } from '@/lib/equipe-server'
import { ajouterMois, aujourdhuiParis, debutMois, OBJECTIFS_AUTO, slugifier } from '@/lib/equipe'
import { objectifsDuMois } from '@/lib/equipe-objectifs'

export const dynamic = 'force-dynamic'

/** GET ?mois=… : les objectifs du mois et leur avancée. */
export async function GET(request: Request) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const mois = new URL(request.url).searchParams.get('mois') || debutMois(aujourdhuiParis())
  return NextResponse.json({ mois, objectifs: await objectifsDuMois(mois) })
}

/**
 * POST { mois, key?, label, target, owner_id?, manual_value? } : crée ou met
 * à jour un objectif. `copier_depuis_precedent` reprend les objectifs du
 * mois précédent (mêmes cibles).
 */
export async function POST(request: Request) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const b = await request.json().catch(() => ({}))
  const mois = b.mois || debutMois(aujourdhuiParis())

  if (b.copier_depuis_precedent) {
    const { data } = await supabaseAdmin.from('equipe_objectifs').select('key, label, target, owner_id').eq('month', ajouterMois(mois, -1))
    if (data?.length) {
      await supabaseAdmin
        .from('equipe_objectifs')
        .upsert(data.map((o: any) => ({ ...o, month: mois })), { onConflict: 'month,key', ignoreDuplicates: true })
    }
    return NextResponse.json({ objectifs: await objectifsDuMois(mois) })
  }

  const label = String(b.label || OBJECTIFS_AUTO[b.key] || '').trim()
  const target = Number(b.target)
  if (!label || !Number.isFinite(target)) return erreur('Libellé et cible obligatoires')
  const key = b.key || slugifier(label)
  const { error } = await supabaseAdmin.from('equipe_objectifs').upsert(
    {
      month: mois,
      key,
      label,
      target,
      owner_id: b.owner_id || null,
      manual_value: b.manual_value === '' || b.manual_value == null ? null : Number(b.manual_value),
    },
    { onConflict: 'month,key' }
  )
  if (error) return erreur(error.message, 500)
  return NextResponse.json({ objectifs: await objectifsDuMois(mois) })
}

export async function DELETE(request: Request) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const id = new URL(request.url).searchParams.get('id')
  if (!id) return erreur('id manquant')
  await supabaseAdmin.from('equipe_objectifs').delete().eq('id', id)
  return NextResponse.json({ ok: true })
}

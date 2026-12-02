import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin } from '@/lib/equipe-server'
import { aujourdhuiParis, lundiDe } from '@/lib/equipe'

export const dynamic = 'force-dynamic'

/** GET ?semaine=AAAA-MM-JJ (un lundi) : les priorités des deux administrateurs. */
export async function GET(request: Request) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const semaine = lundiDe(new URL(request.url).searchParams.get('semaine') || aujourdhuiParis())
  const { data, error } = await supabaseAdmin
    .from('equipe_priorites')
    .select('*')
    .eq('week_start', semaine)
    .order('position')
  if (error) return erreur(error.message, 500)
  return NextResponse.json({ semaine, priorites: data || [] })
}

/**
 * PUT : enregistre une priorité de l'appelant (position 1 à 3). Un titre vide
 * la retire. On ne modifie que ses propres priorités.
 */
export async function PUT(request: Request) {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  const b = await request.json().catch(() => ({}))
  const semaine = lundiDe(b.week_start || aujourdhuiParis())
  const position = Number(b.position)
  if (![1, 2, 3].includes(position)) return erreur('Position 1, 2 ou 3')
  const title = String(b.title ?? '').trim()

  if (!title) {
    await supabaseAdmin.from('equipe_priorites').delete().match({ profile_id: admin.id, week_start: semaine, position })
    return NextResponse.json({ ok: true })
  }

  const { data, error } = await supabaseAdmin
    .from('equipe_priorites')
    .upsert(
      {
        profile_id: admin.id,
        week_start: semaine,
        position,
        title,
        done: Boolean(b.done),
        blocage: b.blocage ? String(b.blocage) : null,
        tache_id: b.tache_id || null,
      },
      { onConflict: 'profile_id,week_start,position' }
    )
    .select()
    .single()
  if (error) return erreur(error.message, 500)
  return NextResponse.json({ priorite: data })
}

import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin } from '@/lib/equipe-server'

export const dynamic = 'force-dynamic'

/**
 * PATCH { recurring } : arrête (ou relance) la recopie mensuelle d'une
 * dépense. Les mois déjà passés gardent leur ligne.
 */
export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const b = await request.json().catch(() => ({}))
  const { data, error } = await supabaseAdmin
    .from('equipe_depenses')
    .update({ recurring: Boolean(b.recurring) })
    .eq('id', params.id)
    .select()
    .single()
  if (error) return erreur(error.message, 500)
  return NextResponse.json({ depense: data })
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const { error } = await supabaseAdmin.from('equipe_depenses').delete().eq('id', params.id)
  if (error) return erreur(error.message, 500)
  return NextResponse.json({ ok: true })
}

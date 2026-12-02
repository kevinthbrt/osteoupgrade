import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin } from '@/lib/equipe-server'
import { EFFORTS, IDEE_STATUTS, PRIORITES, PRODUITS } from '@/lib/equipe'

export const dynamic = 'force-dynamic'

/** PATCH : modifie une idée. `incrementer_demandes` ajoute un client demandeur. */
export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const b = await request.json().catch(() => ({}))
  const maj: Record<string, any> = {}
  if (typeof b.title === 'string' && b.title.trim()) maj.title = b.title.trim()
  if ('description' in b) maj.description = b.description || null
  if (PRODUITS.includes(b.product)) maj.product = b.product
  if (IDEE_STATUTS.includes(b.status)) maj.status = b.status
  if (PRIORITES.includes(b.priority)) maj.priority = b.priority
  if ('effort' in b) maj.effort = EFFORTS.includes(b.effort) ? b.effort : null
  if (typeof b.requests_count === 'number') maj.requests_count = Math.max(0, Math.round(b.requests_count))

  if (b.incrementer_demandes) {
    const { data } = await supabaseAdmin.from('equipe_idees').select('requests_count').eq('id', params.id).single()
    maj.requests_count = (data?.requests_count || 0) + 1
  }

  const { data, error } = await supabaseAdmin.from('equipe_idees').update(maj).eq('id', params.id).select().single()
  if (error) return erreur(error.message, 500)
  return NextResponse.json({ idee: data })
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  await supabaseAdmin.from('equipe_commentaires').delete().match({ entity_type: 'idee', entity_id: params.id })
  const { error } = await supabaseAdmin.from('equipe_idees').delete().eq('id', params.id)
  if (error) return erreur(error.message, 500)
  return NextResponse.json({ ok: true })
}

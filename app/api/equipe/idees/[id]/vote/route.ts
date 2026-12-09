import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { exigerAdmin } from '@/lib/equipe-server'

export const dynamic = 'force-dynamic'

/** POST : ajoute ou retire le vote de l'appelant. */
export async function POST(_request: Request, { params }: { params: { id: string } }) {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  const cle = { idee_id: params.id, profile_id: admin.id }
  const { data } = await supabaseAdmin.from('equipe_idee_votes').select('idee_id').match(cle).maybeSingle()
  if (data) await supabaseAdmin.from('equipe_idee_votes').delete().match(cle)
  else await supabaseAdmin.from('equipe_idee_votes').insert(cle)
  return NextResponse.json({ a_vote: !data })
}

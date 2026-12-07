import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin } from '@/lib/equipe-server'

export const dynamic = 'force-dynamic'

/**
 * GET : les dernières notifications destinées à l'appelant, appareil par
 * appareil, avec leur issue (envoyée, refusée, retenue par un réglage).
 */
export async function GET() {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  const { data, error } = await supabaseAdmin
    .from('equipe_push_journal')
    .select('id, created_at, categorie, titre, appareil, issue, detail')
    .or(`profile_id.eq.${admin.id},profile_id.is.null`)
    .order('created_at', { ascending: false })
    .limit(40)
  if (error) return erreur(error.message, 500)
  return NextResponse.json({ journal: data || [] })
}

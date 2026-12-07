import { NextResponse } from 'next/server'
import { del } from '@vercel/blob'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin } from '@/lib/equipe-server'
import { MEDIA_STATUTS } from '@/lib/equipe'

export const dynamic = 'force-dynamic'

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const b = await request.json().catch(() => ({}))
  const maj: Record<string, any> = {}
  for (const k of ['title', 'notes', 'sortie_id']) if (k in b) maj[k] = b[k] === '' ? null : b[k]
  if (MEDIA_STATUTS.includes(b.status)) maj.status = b.status
  const { data, error } = await supabaseAdmin.from('equipe_medias').update(maj).eq('id', params.id).select().single()
  if (error) return erreur(error.message, 500)
  return NextResponse.json({ media: data })
}

/** DELETE : retire le média et supprime le fichier sur Vercel Blob. */
export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const { data } = await supabaseAdmin.from('equipe_medias').select('url').eq('id', params.id).maybeSingle()
  if (!data) return erreur('Média introuvable', 404)
  try {
    await del(data.url)
  } catch (err) {
    console.error('Suppression du blob impossible:', err)
  }
  await supabaseAdmin.from('equipe_commentaires').delete().match({ entity_type: 'media', entity_id: params.id })
  const { error } = await supabaseAdmin.from('equipe_medias').delete().eq('id', params.id)
  if (error) return erreur(error.message, 500)
  return NextResponse.json({ ok: true })
}

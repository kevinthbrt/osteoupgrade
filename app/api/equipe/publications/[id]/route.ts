import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin } from '@/lib/equipe-server'
import { CANAUX, FORMATS, PUBLICATION_STATUTS } from '@/lib/equipe'

export const dynamic = 'force-dynamic'

/**
 * PATCH : modifie une publication. `media_ids` remplace la liste des médias.
 * Passer à « publié » horodate, termine la tâche liée, passe les médias en
 * « publié » et fait avancer la fiche de sortie.
 */
export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const b = await request.json().catch(() => ({}))
  const { data: avant } = await supabaseAdmin.from('equipe_publications').select('*').eq('id', params.id).maybeSingle()
  if (!avant) return erreur('Publication introuvable', 404)

  const maj: Record<string, any> = {}
  for (const k of ['title', 'body', 'scheduled_at', 'assignee_id', 'link_url', 'published_url', 'sortie_id']) {
    if (k in b) maj[k] = b[k] === '' ? null : b[k]
  }
  if (CANAUX.includes(b.channel)) maj.channel = b.channel
  if (FORMATS.includes(b.format)) maj.format = b.format
  if (PUBLICATION_STATUTS.includes(b.status)) maj.status = b.status
  if ('scheduled_at' in maj) maj.reminder_sent_at = null
  if (maj.status === 'publie' && avant.status !== 'publie') maj.published_at = new Date().toISOString()
  if (maj.status && maj.status !== 'publie') maj.published_at = null

  const { data, error } = await supabaseAdmin.from('equipe_publications').update(maj).eq('id', params.id).select().single()
  if (error) return erreur(error.message, 500)

  if (Array.isArray(b.media_ids)) {
    await supabaseAdmin.from('equipe_publication_medias').delete().eq('publication_id', params.id)
    if (b.media_ids.length) {
      await supabaseAdmin
        .from('equipe_publication_medias')
        .insert(b.media_ids.map((m: string, i: number) => ({ publication_id: params.id, media_id: m, position: i })))
    }
  }

  // La tâche liée suit la date et l'état de la publication.
  const tache: Record<string, any> = {}
  if ('scheduled_at' in maj && maj.scheduled_at) {
    tache.due_date = String(maj.scheduled_at).slice(0, 10)
    tache.month = `${tache.due_date.slice(0, 7)}-01`
  }
  if ('assignee_id' in maj) tache.assignee_id = maj.assignee_id
  if (maj.status === 'publie') {
    tache.status = 'terminee'
    tache.completed_at = new Date().toISOString()
  }
  if (maj.status === 'annule') tache.status = 'terminee'
  if (Object.keys(tache).length) await supabaseAdmin.from('equipe_taches').update(tache).eq('publication_id', params.id)

  if (maj.status === 'publie') {
    const { data: liens } = await supabaseAdmin.from('equipe_publication_medias').select('media_id').eq('publication_id', params.id)
    if (liens?.length) {
      await supabaseAdmin.from('equipe_medias').update({ status: 'publie' }).in('id', liens.map((l: any) => l.media_id))
    }
    if (data.sortie_id) {
      const { data: restantes } = await supabaseAdmin
        .from('equipe_publications')
        .select('id')
        .eq('sortie_id', data.sortie_id)
        .not('status', 'in', '(publie,annule)')
      await supabaseAdmin
        .from('equipe_sorties')
        .update({ com_status: restantes?.length ? 'en_cours' : 'communiquee' })
        .eq('id', data.sortie_id)
    }
  }
  return NextResponse.json({ publication: data })
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  await supabaseAdmin.from('equipe_taches').delete().eq('publication_id', params.id).neq('status', 'terminee')
  await supabaseAdmin.from('equipe_commentaires').delete().match({ entity_type: 'publication', entity_id: params.id })
  const { error } = await supabaseAdmin.from('equipe_publications').delete().eq('id', params.id)
  if (error) return erreur(error.message, 500)
  return NextResponse.json({ ok: true })
}

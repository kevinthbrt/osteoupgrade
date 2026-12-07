import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin } from '@/lib/equipe-server'
import { CANAUX, FORMATS, lienSuivi, PUBLICATION_STATUTS, slugifier } from '@/lib/equipe'

export const dynamic = 'force-dynamic'

const SITE = process.env.NEXT_PUBLIC_APP_URL || 'https://www.osteo-upgrade.fr'

/**
 * GET ?de=ISO&a=ISO : les publications de la période (calendrier), plus
 * celles sans date (« à caler »).
 */
export async function GET(request: Request) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const url = new URL(request.url)
  const de = url.searchParams.get('de')
  const a = url.searchParams.get('a')

  const champs = '*, sortie:equipe_sorties(id, title, product), medias:equipe_publication_medias(position, media:equipe_medias(id, url, filename, kind, mime, width, height, status))'
  let requete = supabaseAdmin.from('equipe_publications').select(champs).order('scheduled_at')
  if (de) requete = requete.gte('scheduled_at', de)
  if (a) requete = requete.lt('scheduled_at', a)
  const [{ data, error }, { data: sansDate }] = await Promise.all([
    requete,
    supabaseAdmin.from('equipe_publications').select(champs).is('scheduled_at', null).neq('status', 'annule').order('created_at'),
  ])
  if (error) return erreur(error.message, 500)
  return NextResponse.json({ publications: data || [], sansDate: sansDate || [] })
}

/** POST : nouvelle publication. Le lien suivi est construit si absent. */
export async function POST(request: Request) {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  const b = await request.json().catch(() => ({}))
  const title = String(b.title || '').trim()
  if (!title) return erreur('Titre obligatoire')
  if (!CANAUX.includes(b.channel)) return erreur('Canal inconnu')

  const campagne = b.utm_campaign || slugifier(title).slice(0, 40)
  const { data, error } = await supabaseAdmin
    .from('equipe_publications')
    .insert({
      sortie_id: b.sortie_id || null,
      channel: b.channel,
      format: FORMATS.includes(b.format) ? b.format : 'post',
      title,
      body: b.body || null,
      scheduled_at: b.scheduled_at || null,
      status: PUBLICATION_STATUTS.includes(b.status) ? b.status : 'brouillon',
      assignee_id: b.assignee_id || null,
      utm_campaign: campagne,
      link_url: b.link_url || lienSuivi(SITE, b.channel, campagne),
      ai_generated: Boolean(b.ai_generated),
      created_by: admin.id,
    })
    .select()
    .single()
  if (error) return erreur(error.message, 500)

  if (Array.isArray(b.media_ids) && b.media_ids.length) {
    await supabaseAdmin
      .from('equipe_publication_medias')
      .insert(b.media_ids.map((m: string, i: number) => ({ publication_id: data.id, media_id: m, position: i })))
  }
  return NextResponse.json({ publication: data })
}

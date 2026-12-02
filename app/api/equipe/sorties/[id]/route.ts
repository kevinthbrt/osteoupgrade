import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin, envoyerPush, prenomAdmin } from '@/lib/equipe-server'
import { COM_STATUTS, PRODUITS, SORTIE_KINDS } from '@/lib/equipe'

export const dynamic = 'force-dynamic'

/** GET : la fiche, ses publications, ses médias et ses tâches. */
export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const [{ data: sortie }, { data: publications }, { data: medias }, { data: taches }] = await Promise.all([
    supabaseAdmin.from('equipe_sorties').select('*').eq('id', params.id).maybeSingle(),
    supabaseAdmin
      .from('equipe_publications')
      .select('*, medias:equipe_publication_medias(media_id, position)')
      .eq('sortie_id', params.id)
      .order('scheduled_at', { ascending: true, nullsFirst: false }),
    supabaseAdmin.from('equipe_medias').select('*').eq('sortie_id', params.id).order('created_at', { ascending: false }),
    supabaseAdmin.from('equipe_taches').select('id, title, status, assignee_id, due_date').eq('sortie_id', params.id),
  ])
  if (!sortie) return erreur('Fiche introuvable', 404)
  return NextResponse.json({ sortie, publications: publications || [], medias: medias || [], taches: taches || [] })
}

/**
 * PATCH : modifie la fiche. Quand le kit com passe à « rempli », l'autre
 * administrateur est prévenu : il a de quoi écrire.
 */
export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  const b = await request.json().catch(() => ({}))
  const { data: avant } = await supabaseAdmin.from('equipe_sorties').select('kit_status, title').eq('id', params.id).maybeSingle()
  if (!avant) return erreur('Fiche introuvable', 404)

  const maj: Record<string, any> = {}
  for (const k of ['title', 'description', 'kit_message', 'kit_cible', 'landing_url', 'released_at', 'owner_id']) {
    if (k in b) maj[k] = b[k] === '' ? null : b[k]
  }
  if (Array.isArray(b.kit_points)) maj.kit_points = b.kit_points.map((p: any) => String(p).trim()).filter(Boolean).slice(0, 8)
  if (b.kit_status === 'rempli' || b.kit_status === 'a_remplir') maj.kit_status = b.kit_status
  if (COM_STATUTS.includes(b.com_status)) maj.com_status = b.com_status
  if (PRODUITS.includes(b.product)) maj.product = b.product
  if (SORTIE_KINDS.includes(b.kind)) maj.kind = b.kind
  if ([1, 2, 3].includes(Number(b.potentiel))) maj.potentiel = Number(b.potentiel)

  const { data, error } = await supabaseAdmin.from('equipe_sorties').update(maj).eq('id', params.id).select().single()
  if (error) return erreur(error.message, 500)

  if (maj.kit_status === 'rempli' && avant.kit_status !== 'rempli') {
    const prenom = await prenomAdmin(admin.id)
    await envoyerPush(
      'publication',
      { title: `Kit com prêt : ${data.title}`, body: `${prenom} a rempli le kit. Les brouillons peuvent être générés.`, url: `/equipe/sorties/${data.id}` },
      { sauf: admin.id }
    )
  }
  return NextResponse.json({ sortie: data })
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  await supabaseAdmin.from('equipe_commentaires').delete().match({ entity_type: 'sortie', entity_id: params.id })
  const { error } = await supabaseAdmin.from('equipe_sorties').delete().eq('id', params.id)
  if (error) return erreur(error.message, 500)
  return NextResponse.json({ ok: true })
}

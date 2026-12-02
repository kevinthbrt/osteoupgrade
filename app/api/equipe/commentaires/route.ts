import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin, notifierCommentaire } from '@/lib/equipe-server'

export const dynamic = 'force-dynamic'

const TYPES = ['idee', 'tache', 'sortie', 'media', 'publication', 'conversation']

/** GET ?type=idee&id=… : le fil de commentaires d'un élément. */
export async function GET(request: Request) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const url = new URL(request.url)
  const type = url.searchParams.get('type') || ''
  const id = url.searchParams.get('id') || ''
  if (!TYPES.includes(type) || !id) return erreur('Paramètres manquants')
  const { data, error } = await supabaseAdmin
    .from('equipe_commentaires')
    .select('*, auteur:profiles(id, full_name, email)')
    .match({ entity_type: type, entity_id: id })
    .order('created_at')
  if (error) return erreur(error.message, 500)
  return NextResponse.json({ commentaires: data || [] })
}

/**
 * POST : ajoute un commentaire et prévient l'autre administrateur. Sur un
 * média, `creer_tache` transforme la remarque en tâche pour l'auteur du
 * fichier (« recadre en 9:16 » devient quelque chose à faire, pas un
 * message qu'on oublie).
 */
export async function POST(request: Request) {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  const b = await request.json().catch(() => ({}))
  const body = String(b.body || '').trim()
  if (!TYPES.includes(b.entity_type) || !b.entity_id || !body) return erreur('Commentaire incomplet')

  const { data, error } = await supabaseAdmin
    .from('equipe_commentaires')
    .insert({ entity_type: b.entity_type, entity_id: b.entity_id, author_id: admin.id, body })
    .select('*, auteur:profiles(id, full_name, email)')
    .single()
  if (error) return erreur(error.message, 500)

  if (b.entity_type === 'media' && b.creer_tache) {
    const { data: media } = await supabaseAdmin
      .from('equipe_medias')
      .select('id, filename, title, uploaded_by, sortie_id')
      .eq('id', b.entity_id)
      .maybeSingle()
    if (media) {
      await supabaseAdmin.from('equipe_taches').insert({
        title: `Média « ${media.title || media.filename} » : ${body.slice(0, 120)}`,
        description: body,
        assignee_id: media.uploaded_by,
        sortie_id: media.sortie_id,
        created_by: admin.id,
      })
    }
  }

  await notifierCommentaire({ entityType: b.entity_type, entityId: b.entity_id, auteur: admin, extrait: body })
  return NextResponse.json({ commentaire: data })
}

import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin, envoyerPush, prenomAdmin } from '@/lib/equipe-server'
import { lundiDe, PRODUITS, TACHE_STATUTS, TACHE_STATUT_LABELS, type TacheStatut } from '@/lib/equipe'
import { champsAvancement } from '@/lib/equipe-taches'

export const dynamic = 'force-dynamic'

const MODIFIABLES = ['title', 'description', 'assignee_id', 'status', 'product', 'month', 'due_date', 'position', 'recurrence_day', 'sortie_id', 'idee_id', 'blocage']

/** PATCH : modifie une tâche. Le passage de statut horodate début et fin. */
export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  const b = await request.json().catch(() => ({}))

  const { data: avant } = await supabaseAdmin.from('equipe_taches').select('*').eq('id', params.id).maybeSingle()
  if (!avant) return erreur('Tâche introuvable', 404)

  const maj: Record<string, any> = {}
  for (const k of MODIFIABLES) if (k in b) maj[k] = b[k] === '' ? null : b[k]
  if ('status' in maj && !TACHE_STATUTS.includes(maj.status)) return erreur('Statut inconnu')
  if ('product' in maj && maj.product && !PRODUITS.includes(maj.product)) return erreur('Produit inconnu')
  if ('priorite_semaine' in b) maj.priorite_semaine = b.priorite_semaine ? lundiDe(b.priorite_semaine) : null
  Object.assign(maj, champsAvancement(b))
  // Avancer une tâche, c'est l'avoir commencée ; atteindre le total, c'est
  // l'avoir finie (on peut toujours la rouvrir).
  const total = 'progress_total' in maj ? maj.progress_total : avant.progress_total
  if ('progress_current' in maj && !('status' in maj)) {
    if (total && maj.progress_current >= total) maj.status = 'terminee'
    else if (maj.progress_current > 0 && (avant.status === 'a_faire' || avant.status === 'terminee')) maj.status = 'en_cours'
  }
  if (maj.status && maj.status !== avant.status) {
    if (maj.status === 'terminee') maj.completed_at = new Date().toISOString()
    else maj.completed_at = null
    if (maj.status === 'en_cours' && !avant.started_at) maj.started_at = new Date().toISOString()
  }
  if ('due_date' in maj) maj.due_notified_at = null

  const { data, error } = await supabaseAdmin.from('equipe_taches').update(maj).eq('id', params.id).select().single()
  if (error) return erreur(error.message, 500)

  const prenom = await prenomAdmin(admin.id)
  // Nouvelle personne responsable : elle est prévenue.
  if (maj.assignee_id && maj.assignee_id !== avant.assignee_id && maj.assignee_id !== admin.id) {
    await envoyerPush(
      'tache',
      { title: `${prenom} vous confie une tâche`, body: data.title, url: `/equipe/taches?id=${data.id}`, tag: `tache-${data.id}` },
      { a: [maj.assignee_id] }
    )
  }
  // Une tâche passe en revue ou se termine : l'autre le sait, sans avoir à demander.
  if (maj.status && maj.status !== avant.status && (maj.status === 'en_revue' || maj.status === 'terminee')) {
    await envoyerPush(
      'tache',
      {
        title: `${prenom} : ${TACHE_STATUT_LABELS[maj.status as TacheStatut].label.toLowerCase()}`,
        body: data.title,
        url: `/equipe/taches?id=${data.id}`,
        tag: `tache-${data.id}`,
      },
      { sauf: admin.id }
    )
  }
  return NextResponse.json({ tache: data })
}

/** DELETE : supprime une tâche (un modèle récurrent garde ses occurrences passées). */
export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const { error } = await supabaseAdmin.from('equipe_taches').delete().eq('id', params.id)
  if (error) return erreur(error.message, 500)
  return NextResponse.json({ ok: true })
}

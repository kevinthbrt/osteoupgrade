import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin, envoyerPush, prenomAdmin } from '@/lib/equipe-server'
import { EFFORTS, PRIORITES, PRODUITS } from '@/lib/equipe'

export const dynamic = 'force-dynamic'

/** GET : toutes les idées, avec votes, nombre de commentaires et tâches liées. */
export async function GET() {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  const [{ data: idees, error }, { data: votes }, { data: comms }, { data: taches }] = await Promise.all([
    supabaseAdmin
      .from('equipe_idees')
      .select('*, email:received_emails(id, subject, from_email), ticket:support_tickets(id, title, source)')
      .order('created_at', { ascending: false }),
    supabaseAdmin.from('equipe_idee_votes').select('idee_id, profile_id'),
    supabaseAdmin.from('equipe_commentaires').select('entity_id').eq('entity_type', 'idee'),
    supabaseAdmin.from('equipe_taches').select('id, idee_id, status, title').not('idee_id', 'is', null),
  ])
  if (error) return erreur(error.message, 500)

  const lignes = (idees || []).map((i: any) => {
    const v = (votes || []).filter((x: any) => x.idee_id === i.id)
    return {
      ...i,
      votes: v.map((x: any) => x.profile_id),
      a_vote: v.some((x: any) => x.profile_id === admin.id),
      commentaires: (comms || []).filter((c: any) => c.entity_id === i.id).length,
      taches: (taches || []).filter((t: any) => t.idee_id === i.id),
    }
  })
  return NextResponse.json({ idees: lignes })
}

/** POST : nouvelle idée. Prévient l'autre administrateur. */
export async function POST(request: Request) {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  const b = await request.json().catch(() => ({}))
  const title = String(b.title || '').trim()
  if (!title) return erreur('Titre obligatoire')

  const { data, error } = await supabaseAdmin
    .from('equipe_idees')
    .insert({
      title,
      description: b.description || null,
      product: PRODUITS.includes(b.product) ? b.product : 'osteoupgrade',
      priority: PRIORITES.includes(b.priority) ? b.priority : 'moyenne',
      effort: EFFORTS.includes(b.effort) ? b.effort : null,
      source_email_id: b.source_email_id || null,
      source_ticket_id: b.source_ticket_id || null,
      requests_count: b.source_email_id || b.source_ticket_id ? 1 : 0,
      created_by: admin.id,
    })
    .select()
    .single()
  if (error) return erreur(error.message, 500)

  // L'auteur vote d'office pour son idée.
  await supabaseAdmin.from('equipe_idee_votes').insert({ idee_id: data.id, profile_id: admin.id })

  const prenom = await prenomAdmin(admin.id)
  await envoyerPush(
    'idee',
    { title: `Nouvelle idée de ${prenom}`, body: data.title, url: `/equipe/idees?id=${data.id}`, tag: `idee-${data.id}` },
    { sauf: admin.id }
  )
  return NextResponse.json({ idee: data })
}

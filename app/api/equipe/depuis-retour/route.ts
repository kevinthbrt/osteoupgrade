import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin, envoyerPush, prenomAdmin } from '@/lib/equipe-server'

export const dynamic = 'force-dynamic'

/**
 * POST { email_id? , ticket_id?, idee_id? } : transforme un retour client en
 * idée, ou l'ajoute à une idée existante (le compteur de demandes monte).
 * Le lien vers le message reste sur l'idée.
 */
export async function POST(request: Request) {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  const b = await request.json().catch(() => ({}))

  if (b.idee_id) {
    const { data: idee } = await supabaseAdmin.from('equipe_idees').select('id, requests_count').eq('id', b.idee_id).maybeSingle()
    if (!idee) return erreur('Idée introuvable', 404)
    await supabaseAdmin.from('equipe_idees').update({ requests_count: (idee.requests_count || 0) + 1 }).eq('id', idee.id)
    const lien = b.email_id ? `email ${b.email_id}` : `ticket ${b.ticket_id}`
    await supabaseAdmin
      .from('equipe_commentaires')
      .insert({ entity_type: 'idee', entity_id: idee.id, author_id: admin.id, body: `Nouvelle demande client rattachée (${lien}).` })
    return NextResponse.json({ idee_id: idee.id })
  }

  let title = ''
  let description = ''
  let product = 'osteoupgrade'
  if (b.email_id) {
    const { data: m } = await supabaseAdmin
      .from('received_emails')
      .select('subject, from_email, from_name, text_content, ai_summary')
      .eq('id', b.email_id)
      .maybeSingle()
    if (!m) return erreur('Email introuvable', 404)
    title = m.subject || 'Demande client'
    description = `Demande de ${m.from_name || m.from_email}.\n\n${m.ai_summary || (m.text_content || '').slice(0, 800)}`
    if (/osteoflow/i.test(`${m.subject} ${m.text_content}`)) product = 'osteoflow'
  } else if (b.ticket_id) {
    const { data: t } = await supabaseAdmin
      .from('support_tickets')
      .select('title, message, source, user_email, license_email')
      .eq('id', b.ticket_id)
      .maybeSingle()
    if (!t) return erreur('Ticket introuvable', 404)
    title = t.title
    description = `Ticket de ${t.license_email || t.user_email}.\n\n${(t.message || '').slice(0, 800)}`
    product = t.source === 'osteoflow' ? 'osteoflow' : 'osteoupgrade'
  } else {
    return erreur('email_id ou ticket_id attendu')
  }

  const { data, error } = await supabaseAdmin
    .from('equipe_idees')
    .insert({
      title: title.slice(0, 200),
      description,
      product,
      source_email_id: b.email_id || null,
      source_ticket_id: b.ticket_id || null,
      requests_count: 1,
      created_by: admin.id,
    })
    .select()
    .single()
  if (error) return erreur(error.message, 500)
  await supabaseAdmin.from('equipe_idee_votes').insert({ idee_id: data.id, profile_id: admin.id })

  const prenom = await prenomAdmin(admin.id)
  await envoyerPush(
    'idee',
    { title: `${prenom} a transformé un retour client en idée`, body: data.title, url: `/equipe/idees?id=${data.id}` },
    { sauf: admin.id }
  )
  return NextResponse.json({ idee_id: data.id })
}

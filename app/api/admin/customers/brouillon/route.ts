import { NextResponse } from 'next/server'
import { verifyAdmin } from '@/lib/api-guards'
import { supabaseAdmin } from '@/lib/supabase-server'
import { planLabel, planOf } from '@/lib/entitlements'
import {
  EVENT_LABELS,
  SURVEY_DEFINITIONS,
  churnReasonLabel,
  lifecycleLabel,
  signauxDe,
  type CustomerEventType,
  type SurveyKind,
} from '@/lib/customer-tracking'
import { iaRelanceDisponible, redigerRelance } from '@/lib/relance-ia'
import { GET as usageContenus } from '@/app/api/admin/content-usage/[userId]/route'

export const dynamic = 'force-dynamic'
export const maxDuration = 90

/**
 * POST /api/admin/customers/brouillon
 * { userId, mode?: 'message' | 'enquete', surveyKind?, consigne? }
 *
 * Fait rédiger par Claude un brouillon de relance pour un client, à partir de
 * sa fiche complète. Rien n'est envoyé : le brouillon remplit le composeur.
 *
 * La fiche est mise en texte ici plutôt que confiée brute au modèle : on
 * choisit ce qui compte (le signal, ce que le client a fait, ce qu'on lui a
 * déjà écrit et s'il l'a lu) et on laisse de côté ce qui n'aide pas à écrire.
 */
export async function POST(request: Request) {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  if (!iaRelanceDisponible()) {
    return NextResponse.json({ error: 'ANTHROPIC_API_KEY non configurée' }, { status: 503 })
  }

  const body = await request.json().catch(() => ({}))
  const userId = typeof body.userId === 'string' ? body.userId : null
  const mode: 'message' | 'enquete' = body.mode === 'enquete' ? 'enquete' : 'message'
  if (!userId) return NextResponse.json({ error: 'userId manquant' }, { status: 400 })

  const { data: client } = await supabaseAdmin
    .from('admin_customer_overview')
    .select('*')
    .eq('id', userId)
    .maybeSingle()
  if (!client) return NextResponse.json({ error: 'Introuvable' }, { status: 404 })

  const email = client.email as string
  const parIdOuEmail = `user_id.eq.${userId},email.eq."${email.replace(/"/g, '')}"`

  const { data: contacts } = await supabaseAdmin.from('mail_contacts').select('id').eq('email', email)
  const contactIds = (contacts || []).map((c: any) => c.id)

  const [evenements, emails, notes, enquetes, recus, tickets, auto, usage] = await Promise.all([
    supabaseAdmin
      .from('customer_events')
      .select('event_type, occurred_at, plan, previous_plan, reason, comment, metadata')
      .or(parIdOuEmail)
      .order('occurred_at', { ascending: false })
      .limit(25),
    supabaseAdmin
      .from('customer_emails')
      .select('subject, sent_at, status, provider, html, opened_at, clicked_at')
      .or(parIdOuEmail)
      .order('sent_at', { ascending: false })
      .limit(8),
    supabaseAdmin
      .from('customer_notes')
      .select('body, created_at')
      .or(parIdOuEmail)
      .order('created_at', { ascending: false })
      .limit(10),
    supabaseAdmin
      .from('customer_surveys')
      .select('kind, question, choice, rating, answer, sent_at, responded_at')
      .or(parIdOuEmail)
      .order('sent_at', { ascending: false })
      .limit(6),
    supabaseAdmin
      .from('received_emails')
      .select('subject, text_content, received_at')
      .eq('from_email', email)
      .order('received_at', { ascending: false })
      .limit(3),
    supabaseAdmin
      .from('support_tickets')
      .select('title, status, created_at')
      .eq('user_email', email)
      .order('created_at', { ascending: false })
      .limit(5),
    contactIds.length
      ? supabaseAdmin
          .from('mail_events')
          .select('created_at, payload, provider_message_id, status, opened_at, clicked_at, automation:mail_automations(name)')
          .in('contact_id', contactIds)
          .eq('event_type', 'automation_sent')
          .order('created_at', { ascending: false })
          .limit(12)
      : Promise.resolve({ data: [] as any[] }),
    // Même logique que l'onglet « Contenus » de la fiche, sans la dupliquer.
    usageContenus(new Request('http://interne'), { params: { userId } })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null),
  ])

  const jour = (d?: string | null) => (d ? new Date(d).toLocaleDateString('fr-FR') : 'jamais')
  const texte = (html?: string | null) =>
    (html || '')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()

  const signaux = signauxDe(client)
  const lignes: string[] = []

  lignes.push(`Prénom et nom : ${client.full_name || '(inconnu)'}`)
  lignes.push(`Offre : ${planLabel(planOf(client))}${client.is_founding_member ? ' (membre Fondateur)' : ''}`)
  lignes.push(`Étape : ${lifecycleLabel(client.lifecycle_stage).label}`)
  lignes.push(`Inscrit le : ${jour(client.created_at)}`)
  if (client.trial_ends_at) lignes.push(`Fin d'essai : ${jour(client.trial_ends_at)}`)
  if (client.churn_reason || client.churn_comment)
    lignes.push(`Motif de départ : ${churnReasonLabel(client.churn_reason) || ''} ${client.churn_comment ? `« ${client.churn_comment} »` : ''}`)
  lignes.push(`Dernière visite du site OsteoUpgrade : ${jour(client.last_login_date)}`)
  lignes.push(`Dernière utilisation du logiciel MyOsteoflow : ${jour(client.osteoflow_last_active_at)}`)

  lignes.push('')
  lignes.push('Signaux (pourquoi on le relance) :')
  lignes.push(signaux.length ? signaux.map((s) => `- ${s.label} : ${s.raison}`).join('\n') : '- aucun signal actif, relance libre')

  if (usage) {
    // Seules les formations commencées : la liste complète du catalogue
    // noierait ce qui compte.
    const formations = (usage.formations || [])
      .filter((f: any) => f.validees > 0)
      .slice(0, 8)
      .map(
        (f: any) =>
          `- ${f.titre} : ${f.avancement} % (${f.validees}/${f.sousParties}), dernière activité ${jour(f.derniereActivite)}`
      )
    lignes.push('')
    lignes.push('Usage des contenus :')
    lignes.push(
      `Actions sur 30 jours : ${usage.synthese?.actions30 ?? 0}, au total : ${usage.synthese?.actionsTotal ?? 0}, dernière : ${jour(usage.synthese?.derniereActivite)}`
    )
    lignes.push(formations.length ? formations.join('\n') : '- aucune formation commencée')
    lignes.push(
      `Vidéos de pratique vues : ${usage.pratique?.vues ?? 0}, tests consultés : ${usage.tests?.total ?? 0}, révisions de flashcards : ${usage.flashcards?.revisions ?? 0}`
    )
  }

  const evts = evenements.data || []
  if (evts.length) {
    lignes.push('')
    lignes.push('Chronologie (du plus récent au plus ancien) :')
    for (const e of evts) {
      const libelle = EVENT_LABELS[e.event_type as CustomerEventType] || e.event_type
      const detail = [
        e.plan ? planLabel(e.plan) : null,
        e.reason ? churnReasonLabel(e.reason) : null,
        e.comment ? `« ${String(e.comment).slice(0, 200)} »` : null,
        e.metadata?.objet ? String(e.metadata.objet) : null,
      ]
        .filter(Boolean)
        .join(', ')
      lignes.push(`- ${jour(e.occurred_at)} : ${libelle}${detail ? ` (${detail})` : ''}`)
    }
  }

  const persos = emails.data || []
  lignes.push('')
  lignes.push('Emails personnels déjà envoyés par l’équipe :')
  if (!persos.length) lignes.push('- aucun')
  persos.forEach((e: any, i: number) => {
    const lu = e.provider === 'manuel' ? 'envoyé hors outil' : e.clicked_at ? 'cliqué' : e.opened_at ? 'ouvert' : 'pas ouvert'
    lignes.push(`- ${jour(e.sent_at)} « ${e.subject} » (${lu})${i < 3 && e.html ? ` : ${texte(e.html).slice(0, 500)}` : ''}`)
  })

  const mailsAuto = (auto as any).data || []
  lignes.push('')
  lignes.push('Mails automatiques reçus (séquences) :')
  if (!mailsAuto.length) lignes.push('- aucun')
  for (const m of mailsAuto) {
    const sequence = (Array.isArray(m.automation) ? m.automation[0] : m.automation)?.name
    const lu = !m.provider_message_id ? 'lecture non mesurée' : m.clicked_at ? 'cliqué' : m.opened_at ? 'ouvert' : 'ni ouvert ni cliqué'
    lignes.push(`- ${jour(m.created_at)} « ${m.payload?.subject || '?'} »${sequence ? ` [${sequence}]` : ''} (${lu})`)
  }

  const reponses = (enquetes.data || []).filter((s: any) => s.responded_at)
  if (reponses.length) {
    lignes.push('')
    lignes.push('Réponses aux enquêtes :')
    for (const s of reponses)
      lignes.push(
        `- ${jour(s.responded_at)} « ${s.question} » : ${[s.choice, s.rating ? `${s.rating}/5` : null, s.answer ? `« ${String(s.answer).slice(0, 400)} »` : null].filter(Boolean).join(', ')}`
      )
  }

  if ((recus.data || []).length) {
    lignes.push('')
    lignes.push('Derniers emails reçus de sa part :')
    for (const r of recus.data || [])
      lignes.push(`- ${jour(r.received_at)} « ${r.subject || ''} » : ${String(r.text_content || '').replace(/\s+/g, ' ').slice(0, 500)}`)
  }

  if ((tickets.data || []).length) {
    lignes.push('')
    lignes.push('Tickets support :')
    for (const t of tickets.data || []) lignes.push(`- ${jour(t.created_at)} ${t.title} (${t.status})`)
  }

  if ((notes.data || []).length) {
    lignes.push('')
    lignes.push('Notes internes de l’équipe :')
    for (const n of notes.data || []) lignes.push(`- ${jour(n.created_at)} : ${String(n.body).slice(0, 400)}`)
  }

  const surveyKind = body.surveyKind as SurveyKind | undefined
  const question =
    mode === 'enquete' && surveyKind && SURVEY_DEFINITIONS[surveyKind]
      ? body.question?.trim() || SURVEY_DEFINITIONS[surveyKind].question
      : null

  try {
    const brouillon = await redigerRelance({
      fiche: lignes.join('\n'),
      mode,
      question,
      consigne: typeof body.consigne === 'string' ? body.consigne.slice(0, 500) : null,
    })
    return NextResponse.json({ brouillon })
  } catch (error: any) {
    console.error('[brouillon-relance]', error?.message || error)
    return NextResponse.json({ error: error?.message || 'Brouillon impossible' }, { status: 500 })
  }
}

import { NextResponse } from 'next/server'
import { Webhook } from 'svix'
import { supabaseAdmin } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

/**
 * POST /api/emails/events
 *
 * Webhook d'événements Resend (délivré, ouvert, cliqué, rejeté, plainte).
 * À configurer sur https://resend.com/webhooks (cf. docs/SUIVI_CLIENTS.md).
 *
 * Sans lui, le module de suivi saurait qu'un email a été envoyé, jamais s'il
 * a été lu : c'est pourtant la différence entre « il ignore la relance » et
 * « il n'a rien reçu ».
 *
 * Deux tables portent des envois suivis : `customer_emails` (écrits depuis la
 * fiche client) et `mail_events` (étapes de séquence automatique). Le message
 * est cherché dans la première, puis dans la seconde. Un événement qui ne
 * correspond à aucune ligne (mail de connexion, newsletter) est ignoré sans
 * erreur, pour ne pas faire réessayer Resend indéfiniment.
 */
export async function POST(request: Request) {
  const payload = await request.text()

  const svixId = request.headers.get('svix-id')
  const svixTimestamp = request.headers.get('svix-timestamp')
  const svixSignature = request.headers.get('svix-signature')

  // Resend attribue un secret de signature PROPRE À CHAQUE point de
  // terminaison : celui de la réception (`RESEND_WEBHOOK_SECRET`) ne signe pas
  // les événements d'envoi. D'où une variable dédiée, avec repli sur l'ancienne
  // pour le cas où les deux jeux d'événements finiraient sur la même URL.
  // Sans cette distinction, toute livraison serait rejetée en 401, et le
  // symptôme serait un suivi d'ouverture définitivement vide, sans erreur
  // visible côté application.
  const secrets = Array.from(
    new Set(
      [process.env.RESEND_EVENTS_WEBHOOK_SECRET, process.env.RESEND_WEBHOOK_SECRET]
        .map((s) => s?.trim())
        .filter((s): s is string => Boolean(s))
    )
  )

  if (!secrets.length) {
    console.error('RESEND_EVENTS_WEBHOOK_SECRET non configuré')
    return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 })
  }
  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json({ error: 'Missing Svix headers' }, { status: 400 })
  }

  const entetes = {
    'svix-id': svixId,
    'svix-timestamp': svixTimestamp,
    'svix-signature': svixSignature,
  }

  const signatureValide = secrets.some((secret) => {
    try {
      new Webhook(secret).verify(payload, entetes)
      return true
    } catch {
      return false
    }
  })

  if (!signatureValide) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 })
  }

  let event: any
  try {
    event = JSON.parse(payload)
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const messageId: string | undefined = event?.data?.email_id || event?.data?.id
  if (!messageId) return NextResponse.json({ received: true, ignored: 'no email id' })

  const maintenant = new Date(event?.created_at || Date.now()).toISOString()

  const { data: ligne } = await supabaseAdmin
    .from('customer_emails')
    .select('id, status, open_count, click_count, opened_at, clicked_at')
    .eq('provider_message_id', messageId)
    .maybeSingle()

  if (ligne) {
    const patch = patchSuivi(ligne, event, maintenant)
    if (patch === null) return NextResponse.json({ received: true, ignored: event.type })
    if (Object.keys(patch).length) {
      const { error } = await supabaseAdmin.from('customer_emails').update(patch).eq('id', ligne.id)
      if (error) console.error('[resend-events] update failed:', error.message)
    }
    return NextResponse.json({ received: true })
  }

  const { data: etape } = await supabaseAdmin
    .from('mail_events')
    .select('id, status, open_count, click_count, opened_at, clicked_at')
    .eq('provider_message_id', messageId)
    .eq('event_type', 'automation_sent')
    .maybeSingle()

  if (!etape) return NextResponse.json({ received: true, ignored: 'unknown message' })

  const patch = patchSuivi(etape, event, maintenant)
  if (patch === null) return NextResponse.json({ received: true, ignored: event.type })
  // `mail_events` n'a pas de colonne d'erreur : le motif de rejet reste dans Resend.
  delete patch.error
  if (Object.keys(patch).length) {
    const { error } = await supabaseAdmin.from('mail_events').update(patch).eq('id', etape.id)
    if (error) console.error('[resend-events] automation update failed:', error.message)
  }
  return NextResponse.json({ received: true })
}

type LigneSuivie = {
  status: string | null
  open_count: number | null
  click_count: number | null
  opened_at: string | null
  clicked_at: string | null
}

/**
 * Colonnes à mettre à jour pour un événement Resend, ou `null` si l'événement
 * n'est pas suivi. Le statut ne recule jamais : un email déjà ouvert ne
 * redevient pas « seulement délivré », les événements pouvant arriver
 * désordonnés.
 */
function patchSuivi(ligne: LigneSuivie, event: any, maintenant: string): Record<string, any> | null {
  const statut = ligne.status || 'sent'
  const patch: Record<string, any> = {}

  switch (event.type) {
    case 'email.delivered':
      if (statut === 'sent') {
        patch.delivered_at = maintenant
        patch.status = 'delivered'
      }
      break
    case 'email.opened':
      patch.open_count = (ligne.open_count || 0) + 1
      patch.opened_at = ligne.opened_at || maintenant
      if (statut === 'sent' || statut === 'delivered') patch.status = 'opened'
      break
    case 'email.clicked':
      patch.click_count = (ligne.click_count || 0) + 1
      patch.clicked_at = ligne.clicked_at || maintenant
      if (statut !== 'bounced' && statut !== 'complained') patch.status = 'clicked'
      break
    case 'email.bounced':
      patch.status = 'bounced'
      patch.error = event?.data?.reason || 'Rejeté par le serveur destinataire'
      break
    case 'email.complained':
      patch.status = 'complained'
      break
    default:
      return null
  }

  return patch
}

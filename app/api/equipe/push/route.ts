import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin, pushDisponible } from '@/lib/equipe-server'

export const dynamic = 'force-dynamic'

/** GET : la clé publique VAPID et le nombre d'appareils abonnés de l'appelant. */
export async function GET() {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  const { data } = await supabaseAdmin
    .from('equipe_push_subscriptions')
    .select('id, user_agent, created_at, last_used_at, endpoint')
    .eq('profile_id', admin.id)
  return NextResponse.json({
    disponible: pushDisponible(),
    cle: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || null,
    appareils: (data || []).map((a: any) => ({ ...a, endpoint: undefined, fin: a.endpoint.slice(-12) })),
  })
}

/** POST : enregistre l'abonnement push de cet appareil. */
export async function POST(request: Request) {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  const b = await request.json().catch(() => ({}))
  const endpoint = b?.endpoint
  const p256dh = b?.keys?.p256dh
  const auth = b?.keys?.auth
  if (typeof endpoint !== 'string' || !endpoint.startsWith('https://') || !p256dh || !auth) return erreur('Abonnement invalide')
  const { error } = await supabaseAdmin.from('equipe_push_subscriptions').upsert(
    {
      profile_id: admin.id,
      endpoint,
      p256dh,
      auth,
      user_agent: (request.headers.get('user-agent') || '').slice(0, 300),
    },
    { onConflict: 'endpoint' }
  )
  if (error) return erreur(error.message, 500)
  return NextResponse.json({ ok: true })
}

/** DELETE { endpoint } : désabonne cet appareil. */
export async function DELETE(request: Request) {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  const b = await request.json().catch(() => ({}))
  if (!b.endpoint) return erreur('endpoint manquant')
  await supabaseAdmin.from('equipe_push_subscriptions').delete().match({ endpoint: b.endpoint, profile_id: admin.id })
  return NextResponse.json({ ok: true })
}

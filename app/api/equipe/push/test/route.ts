import { NextResponse } from 'next/server'
import { exigerAdmin, envoyerPush, pushDisponible } from '@/lib/equipe-server'

export const dynamic = 'force-dynamic'

/** POST : notification d'essai sur les appareils de l'appelant (ignore les heures de silence). */
export async function POST() {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  if (!pushDisponible()) return NextResponse.json({ envoyes: 0, raison: 'Clés VAPID absentes sur le serveur' })
  const envoyes = await envoyerPush(
    'tache',
    { title: 'Notifications activées', body: 'C’est ici que l’espace équipe vous préviendra.', url: '/equipe/reglages', tag: 'test' },
    { a: [admin.id], urgent: true }
  )
  return NextResponse.json({ envoyes })
}

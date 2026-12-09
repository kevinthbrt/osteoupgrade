import { supabaseAdmin } from './supabase-server'

type NotifType = 'bug_report' | 'new_subscription' | 'referral' | 'signup' | 'partner_discount' | 'inbox' | 'other'

export async function notifyAdmin(type: NotifType, title: string, body?: string) {
  try {
    await supabaseAdmin.from('admin_notifications').insert({ type, title, body: body ?? null })
  } catch (err) {
    console.error('notifyAdmin failed:', err)
  }

  // Relais vers les téléphones et ordinateurs de l'équipe (espace équipe).
  // Import dynamique : `web-push` n'est chargé que par les routes qui
  // notifient, et une panne du push ne remonte jamais à l'appelant.
  try {
    const { envoyerPush, categorieAlerte } = await import('./equipe-server')
    const { categorie, url } = categorieAlerte(type, title)
    await envoyerPush(categorie, { title, body: body?.slice(0, 180), url, tag: `${type}-${Date.now()}` })
  } catch (err) {
    console.error('notifyAdmin push failed:', err)
  }
}

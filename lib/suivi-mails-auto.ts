import { supabaseAdmin } from '@/lib/supabase-server'

/**
 * Suivi des mails de séquence : lecture et rattrapage de l'historique.
 *
 * Les envois antérieurs au suivi n'ont pas gardé leur identifiant Resend ;
 * Resend, lui, conserve chaque email avec son dernier statut. Le rattrapage
 * parcourt sa liste et rapproche chaque envoi par destinataire, heure (à dix
 * minutes près) et objet.
 *
 * Il tourne seul, chaque nuit (`/api/automations/suivi/rattrapage`), jusqu'à
 * épuisement : quand il a remonté tout l'historique Resend, les envois qu'il
 * n'a pas retrouvés (trop anciens, adresse modifiée depuis) sont marqués
 * `payload.suivi_introuvable` et ne sont plus cherchés. Ensuite, chaque
 * passage ne coûte qu'une requête.
 *
 * Resend ne donne que le DERNIER événement de chaque email, pas sa date : une
 * ouverture rattrapée est datée de l'envoi. Les lignes concernées portent
 * `payload.suivi_rattrape = true`.
 */

export type Envoi = {
  id: string
  automation_id: string | null
  contact_id: string | null
  created_at: string
  payload: any
  provider_message_id: string | null
  status: string | null
  opened_at: string | null
  clicked_at: string | null
}

export async function tousLesEnvois(): Promise<Envoi[]> {
  const lignes: Envoi[] = []
  for (let debut = 0; ; debut += 1000) {
    const { data, error } = await supabaseAdmin
      .from('mail_events')
      .select('id, automation_id, contact_id, created_at, payload, provider_message_id, status, opened_at, clicked_at')
      .eq('event_type', 'automation_sent')
      .order('created_at', { ascending: true })
      .range(debut, debut + 999)
    if (error) throw new Error(error.message)
    lignes.push(...((data as Envoi[]) || []))
    if (!data || data.length < 1000) break
  }
  return lignes
}

/** Envoi encore à rattraper : sans identifiant, et pas déjà cherché en vain. */
export function aRattraper(e: Envoi): boolean {
  return !e.provider_message_id && !!e.contact_id && !e.payload?.suivi_introuvable
}


type EmailResend = {
  id: string
  to: string[] | string
  subject: string | null
  created_at: string
  last_event: string | null
}

const TOLERANCE_MS = 10 * 60 * 1000

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Objet comparable : sans les champs de fusion non résolus des anciens envois. */
function objetCompatible(objetEnvoi: string | null | undefined, objetResend: string | null): boolean {
  if (!objetEnvoi) return true
  const resend = (objetResend || '').trim()
  const brut = objetEnvoi.trim()
  const fusion = brut.indexOf('{{')
  if (fusion === -1) return brut === resend
  return resend.startsWith(brut.slice(0, fusion).trim())
}

export async function rattraperHistorique(budgetMs: number): Promise<{
  rapproches: number
  introuvables: number
  pages: number
  termine: boolean
}> {
  const cle = process.env.RESEND_API_KEY
  if (!cle) throw new Error('RESEND_API_KEY manquant')

  const debut = Date.now()
  const enAttente = (await tousLesEnvois()).filter(aRattraper)
  if (!enAttente.length) return { rapproches: 0, introuvables: 0, pages: 0, termine: true }

  // Adresse de chaque contact.
  const contactIds = Array.from(new Set(enAttente.map((e) => e.contact_id as string)))
  const adresses = new Map<string, string>()
  for (let i = 0; i < contactIds.length; i += 200) {
    const { data } = await supabaseAdmin
      .from('mail_contacts')
      .select('id, email')
      .in('id', contactIds.slice(i, i + 200))
    for (const c of data || []) adresses.set(c.id, String(c.email).toLowerCase())
  }

  // Envois en attente, rangés par adresse.
  const parAdresse = new Map<string, Envoi[]>()
  for (const e of enAttente) {
    const adresse = adresses.get(e.contact_id as string)
    if (!adresse) continue
    if (!parAdresse.has(adresse)) parAdresse.set(adresse, [])
    parAdresse.get(adresse)!.push(e)
  }
  const plusAncien = new Date(enAttente[0].created_at).getTime() - 24 * 3600 * 1000

  let apres: string | null = null
  let rapproches = 0
  const rapprochesIds = new Set<string>()
  let pages = 0
  let termine = false

  while (Date.now() - debut < budgetMs) {
    const url = new URL('https://api.resend.com/emails')
    url.searchParams.set('limit', '100')
    if (apres) url.searchParams.set('after', apres)

    const reponse = await fetch(url, { headers: { Authorization: `Bearer ${cle}` }, cache: 'no-store' })
    if (reponse.status === 429) {
      await pause(1500)
      continue
    }
    if (!reponse.ok) throw new Error(`Resend ${reponse.status} : ${await reponse.text()}`)
    const corps: { data?: EmailResend[]; has_more?: boolean } = await reponse.json()
    const lot = corps.data || []
    pages++

    for (const mail of lot) {
      const destinataires = (Array.isArray(mail.to) ? mail.to : [mail.to]).map((t) => String(t).toLowerCase())
      const quand = new Date(mail.created_at).getTime()
      for (const adresse of destinataires) {
        const candidats = parAdresse.get(adresse)
        if (!candidats?.length) continue

        // L'envoi le plus proche dans le temps, objet compatible.
        let meilleur = -1
        let ecart = Infinity
        candidats.forEach((e, i) => {
          const d = Math.abs(new Date(e.created_at).getTime() - quand)
          if (d <= TOLERANCE_MS && d < ecart && objetCompatible(e.payload?.subject, mail.subject)) {
            meilleur = i
            ecart = d
          }
        })
        if (meilleur === -1) continue

        const envoi = candidats.splice(meilleur, 1)[0]
        const evenement = (mail.last_event || 'sent').toLowerCase()
        const patch: Record<string, any> = {
          provider_message_id: mail.id,
          status: ['delivered', 'opened', 'clicked', 'bounced', 'complained'].includes(evenement)
            ? evenement
            : 'sent',
          payload: { ...(envoi.payload || {}), subject: envoi.payload?.subject?.includes('{{') ? mail.subject : envoi.payload?.subject, suivi_rattrape: true },
        }
        if (['delivered', 'opened', 'clicked'].includes(evenement)) patch.delivered_at = mail.created_at
        if (evenement === 'opened' || evenement === 'clicked') {
          patch.opened_at = mail.created_at
          patch.open_count = 1
        }
        if (evenement === 'clicked') {
          patch.clicked_at = mail.created_at
          patch.click_count = 1
        }
        const { error } = await supabaseAdmin.from('mail_events').update(patch).eq('id', envoi.id)
        if (!error) {
          rapproches++
          rapprochesIds.add(envoi.id)
        }
      }
    }

    const dernier = lot[lot.length - 1]
    if (!corps.has_more || !dernier || new Date(dernier.created_at).getTime() < plusAncien) {
      termine = true
      break
    }
    apres = dernier.id
    // Resend limite à deux requêtes par seconde.
    await pause(600)
  }

  // Tout l'historique Resend a été parcouru : ce qui reste ne sera jamais
  // retrouvé. On le marque pour ne plus le chercher, sinon chaque nuit
  // reparcourrait toute la liste pour rien.
  let introuvables = 0
  if (termine) {
    const restants = enAttente.filter((e) => !e.provider_message_id && !rapprochesIds.has(e.id))
    for (const e of restants) {
      const { error } = await supabaseAdmin
        .from('mail_events')
        .update({ payload: { ...(e.payload || {}), suivi_introuvable: true } })
        .eq('id', e.id)
      if (!error) introuvables++
    }
  }
  return { rapproches, introuvables, pages, termine }
}

import { NextResponse } from 'next/server'
import { verifyAdmin } from '@/lib/api-guards'
import { supabaseAdmin } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'
export const maxDuration = 280

/**
 * Suivi des séquences automatiques.
 *
 * GET : envois, ouvertures et clics par séquence et par étape. Seuls les envois
 * « mesurés » (dont on a l'identifiant Resend) servent de dénominateur : un
 * mail parti avant la mise en place du suivi n'est pas un mail ignoré, c'est un
 * mail dont on ne sait rien, et le compter ferait chuter le taux à tort.
 *
 * POST : rattrapage de l'historique. Les envois antérieurs au suivi n'ont pas
 * gardé leur identifiant Resend ; Resend, lui, conserve chaque email avec son
 * dernier statut. On parcourt sa liste et on rapproche chaque envoi par
 * destinataire, heure (à dix minutes près) et objet. Idempotent : seuls les
 * envois encore sans identifiant sont traités, on peut relancer sans risque.
 *
 * Le rattrapage ne connaît que le DERNIER événement de chaque email, pas sa
 * date : une ouverture rattrapée est datée de l'envoi. Les lignes concernées
 * portent `payload.suivi_rattrape = true`.
 */

type Envoi = {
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

async function tousLesEnvois(): Promise<Envoi[]> {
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

type Compteur = { envoyes: number; mesures: number; ouverts: number; cliques: number; rejetes: number }
const vide = (): Compteur => ({ envoyes: 0, mesures: 0, ouverts: 0, cliques: 0, rejetes: 0 })

function compter(c: Compteur, e: Envoi) {
  c.envoyes++
  if (!e.provider_message_id) return
  c.mesures++
  if (e.opened_at) c.ouverts++
  if (e.clicked_at) c.cliques++
  if (e.status === 'bounced' || e.status === 'complained') c.rejetes++
}

export async function GET() {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const envois = await tousLesEnvois()
    const parAutomation: Record<
      string,
      Compteur & { etapes: Record<string, Compteur & { step_order: number; subject: string | null }> }
    > = {}

    for (const e of envois) {
      if (!e.automation_id) continue
      const a = (parAutomation[e.automation_id] ||= { ...vide(), etapes: {} })
      compter(a, e)
      const ordre = Number(e.payload?.step_order ?? 0)
      const etape = (a.etapes[ordre] ||= { ...vide(), step_order: ordre, subject: null })
      // Le dernier objet connu : les envois récents portent l'objet résolu.
      if (e.payload?.subject) etape.subject = e.payload.subject
      compter(etape, e)
    }

    const sansSuivi = envois.filter((e) => !e.provider_message_id).length
    return NextResponse.json({
      parAutomation: Object.fromEntries(
        Object.entries(parAutomation).map(([id, a]) => [
          id,
          { ...a, etapes: Object.values(a.etapes).sort((x, y) => x.step_order - y.step_order) },
        ])
      ),
      total: envois.length,
      sansSuivi,
    })
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Erreur' }, { status: 500 })
  }
}

// ── Rattrapage ──────────────────────────────────────────────────────────────

type EmailResend = {
  id: string
  to: string[] | string
  subject: string | null
  created_at: string
  last_event: string | null
}

const TOLERANCE_MS = 10 * 60 * 1000
const BUDGET_MS = 240_000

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

export async function POST() {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  const cle = process.env.RESEND_API_KEY
  if (!cle) return NextResponse.json({ error: 'RESEND_API_KEY manquant' }, { status: 500 })

  const debut = Date.now()

  try {
    const aRattraper = (await tousLesEnvois()).filter((e) => !e.provider_message_id && e.contact_id)
    if (!aRattraper.length) return NextResponse.json({ rapproches: 0, restants: 0, termine: true })

    // Adresse de chaque contact.
    const contactIds = Array.from(new Set(aRattraper.map((e) => e.contact_id as string)))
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
    for (const e of aRattraper) {
      const adresse = adresses.get(e.contact_id as string)
      if (!adresse) continue
      if (!parAdresse.has(adresse)) parAdresse.set(adresse, [])
      parAdresse.get(adresse)!.push(e)
    }
    const plusAncien = new Date(aRattraper[0].created_at).getTime() - 24 * 3600 * 1000

    let apres: string | null = null
    let rapproches = 0
    let pages = 0
    let termine = false

    while (Date.now() - debut < BUDGET_MS) {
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
          if (!error) rapproches++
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

    const restants = Array.from(parAdresse.values()).reduce((n, l) => n + l.length, 0)
    return NextResponse.json({ rapproches, restants, pages, termine })
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Erreur' }, { status: 500 })
  }
}

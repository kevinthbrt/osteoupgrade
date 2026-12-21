/**
 * Espace équipe, côté serveur : garde d'accès, membres, notifications push.
 *
 * Les notifications passent par le protocole Web Push (VAPID) : elles
 * arrivent sur l'ordinateur et sur le téléphone, application fermée. Sur
 * iPhone, il faut d'abord ajouter l'espace équipe à l'écran d'accueil.
 *
 * Variables d'environnement : NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY,
 * VAPID_SUBJECT (mailto:…). Sans elles, rien n'est envoyé et rien ne casse.
 */

import { NextResponse } from 'next/server'
import webpush from 'web-push'
import { currentAdmin } from '@/lib/api-guards'
import { supabaseAdmin } from '@/lib/supabase-server'
import { heureParis, type Membre, type NotifCategorie } from '@/lib/equipe'

export type Admin = { id: string; email: string | null }

/**
 * Garde commune des routes /api/equipe. Renvoie l'administrateur, ou la
 * réponse 403 à retourner telle quelle.
 */
export async function exigerAdmin(): Promise<{ admin: Admin; refus: null } | { admin: null; refus: NextResponse }> {
  const admin = await currentAdmin()
  if (!admin) return { admin: null, refus: NextResponse.json({ error: 'Accès réservé à l’équipe' }, { status: 403 }) }
  return { admin, refus: null }
}

export function erreur(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status })
}

export async function membresEquipe(): Promise<Membre[]> {
  const { data } = await supabaseAdmin
    .from('profiles')
    .select('id, email, full_name')
    .eq('role', 'admin')
    .order('created_at', { ascending: true })
  const { data: prefs } = await supabaseAdmin.from('equipe_preferences').select('profile_id, role_title')
  const titres = new Map((prefs || []).map((p: any) => [p.profile_id, p.role_title]))
  return (data || []).map((m: any) => ({ ...m, role_title: titres.get(m.id) ?? null }))
}

/** Prénom d'un administrateur par son identifiant, pour les messages. */
export async function prenomAdmin(id: string | null | undefined): Promise<string> {
  if (!id) return 'Quelqu’un'
  const { data } = await supabaseAdmin.from('profiles').select('full_name, email').eq('id', id).maybeSingle()
  const nom = (data?.full_name || data?.email || '').trim()
  return nom.split(/[\s@]/)[0] || 'Quelqu’un'
}

// ── Push ───────────────────────────────────────────────────────────────────

let vapidPret: boolean | null = null
function vapid(): boolean {
  if (vapidPret !== null) return vapidPret
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
  const priv = process.env.VAPID_PRIVATE_KEY
  if (!pub || !priv) {
    vapidPret = false
    return false
  }
  webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:contact@osteo-upgrade.fr', pub, priv)
  vapidPret = true
  return true
}

export function pushDisponible(): boolean {
  return vapid()
}

export type PushPayload = {
  title: string
  body?: string
  /** Chemin dans l'espace équipe ouvert au clic (ex. /equipe/taches). */
  url?: string
  /** Regroupe les notifications : une nouvelle remplace l'ancienne du même tag. */
  tag?: string
}

export const PREFS_DEFAUT = { muted_categories: ['inscription'], quiet_start: 21, quiet_end: 8 }

function dansHeuresDeSilence(pref: { quiet_start: number | null; quiet_end: number | null } | undefined): boolean {
  if (!pref || pref.quiet_start == null || pref.quiet_end == null || pref.quiet_start === pref.quiet_end) return false
  const h = heureParis()
  return pref.quiet_start < pref.quiet_end
    ? h >= pref.quiet_start && h < pref.quiet_end
    : h >= pref.quiet_start || h < pref.quiet_end
}

/**
 * Envoie une notification aux administrateurs. Respecte les catégories
 * coupées et les heures de silence de chacun ; `urgent` ignore les heures
 * de silence (jamais les catégories coupées). Ne lève jamais d'erreur.
 */
/** Nom court d'un appareil, pour le journal (« iPhone », « Android », « Chrome »…). */
function nomAppareil(userAgent: string | null | undefined, endpoint: string): string {
  const ua = userAgent || ''
  if (/iPhone/.test(ua)) return 'iPhone'
  if (/iPad/.test(ua)) return 'iPad'
  if (/Android/.test(ua)) return 'Android'
  if (/Edg\//.test(ua)) return 'Edge'
  if (/Firefox/.test(ua)) return 'Firefox'
  if (/Chrome/.test(ua)) return 'Chrome'
  if (/Safari/.test(ua)) return 'Safari'
  return endpoint.includes('apple') ? 'Apple' : 'Navigateur'
}

type LigneJournal = {
  categorie: string
  titre: string
  profile_id: string | null
  appareil: string | null
  issue: 'envoyee' | 'refusee' | 'expiree' | 'categorie_coupee' | 'silence' | 'aucun_appareil' | 'cles_absentes'
  detail: string | null
}

async function journaliser(lignes: LigneJournal[]) {
  if (!lignes.length) return
  try {
    await supabaseAdmin.from('equipe_push_journal').insert(lignes)
  } catch (err) {
    console.error('Journal des notifications:', err)
  }
  const resume = lignes.map((l) => `${l.appareil ?? '?'}:${l.issue}${l.detail ? `(${l.detail})` : ''}`).join(' ')
  console.log(`[push] ${l0(lignes).categorie} « ${l0(lignes).titre} » ${resume}`)
}
const l0 = (l: LigneJournal[]) => l[0]

/**
 * Envoie une notification aux administrateurs. Respecte les catégories
 * coupées et les heures de silence de chacun ; `urgent` ignore les heures
 * de silence (jamais les catégories coupées). Ne lève jamais d'erreur.
 *
 * Chaque tentative est inscrite au journal (`equipe_push_journal`, visible
 * dans Réglages) : envoyée, refusée par le téléphone, retenue par un
 * réglage. C'est ce qui permet de répondre à « je n'ai rien reçu ».
 */
export async function envoyerPush(
  categorie: NotifCategorie,
  payload: PushPayload,
  options: { a?: string[]; sauf?: string | null; urgent?: boolean } = {}
): Promise<number> {
  const journal: LigneJournal[] = []
  const ligne = (profile_id: string | null, appareil: string | null, issue: LigneJournal['issue'], detail: string | null = null) =>
    journal.push({ categorie, titre: payload.title.slice(0, 200), profile_id, appareil, issue, detail })
  try {
    if (!vapid()) {
      ligne(null, null, 'cles_absentes')
      return 0
    }
    let requete = supabaseAdmin.from('equipe_push_subscriptions').select('id, profile_id, endpoint, p256dh, auth, user_agent')
    if (options.a?.length) requete = requete.in('profile_id', options.a)
    const { data: abonnements } = await requete
    const vises = (abonnements || []).filter((s: any) => !(options.sauf && s.profile_id === options.sauf))
    if (!vises.length) {
      ligne(options.a?.length === 1 ? options.a[0] : null, null, 'aucun_appareil')
      return 0
    }

    const { data: prefs } = await supabaseAdmin
      .from('equipe_preferences')
      .select('profile_id, muted_categories, quiet_start, quiet_end')
    const prefsPar = new Map((prefs || []).map((p: any) => [p.profile_id, p]))

    const corps = JSON.stringify({
      title: payload.title,
      body: payload.body || '',
      url: payload.url || '/equipe',
      tag: payload.tag || categorie,
    })

    let envoyes = 0
    await Promise.all(
      vises.map(async (s: any) => {
        const appareil = nomAppareil(s.user_agent, s.endpoint)
        // Sans préférences enregistrées : réglages par défaut de la page
        // Réglages (inscriptions coupées, silence de 21 h à 8 h).
        const pref = (prefsPar.get(s.profile_id) as any) ?? PREFS_DEFAUT
        if (pref?.muted_categories?.includes(categorie)) return ligne(s.profile_id, appareil, 'categorie_coupee')
        if (!options.urgent && dansHeuresDeSilence(pref)) return ligne(s.profile_id, appareil, 'silence')
        try {
          // Urgence « high » : sans elle, Android (économie d'énergie) et iOS
          // peuvent retarder longtemps, voire abandonner, une notification
          // jugée non urgente. Toutes celles-ci sont faites pour être vues.
          const res = await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, corps, {
            TTL: 60 * 60 * 12,
            urgency: 'high',
          })
          envoyes++
          ligne(s.profile_id, appareil, 'envoyee', String(res?.statusCode ?? ''))
          await supabaseAdmin.from('equipe_push_subscriptions').update({ last_used_at: new Date().toISOString() }).eq('id', s.id)
        } catch (err: any) {
          // 404 / 410 : l'abonnement n'existe plus (navigateur réinstallé,
          // permission retirée). On le retire pour ne plus réessayer.
          if (err?.statusCode === 404 || err?.statusCode === 410) {
            ligne(s.profile_id, appareil, 'expiree', String(err.statusCode))
            await supabaseAdmin.from('equipe_push_subscriptions').delete().eq('id', s.id)
          } else {
            ligne(s.profile_id, appareil, 'refusee', `${err?.statusCode ?? ''} ${String(err?.body || err?.message || '').slice(0, 160)}`.trim())
            console.error('Push équipe en échec:', err?.statusCode, err?.body || err?.message)
          }
        }
      })
    )
    return envoyes
  } catch (err) {
    console.error('envoyerPush:', err)
    return 0
  } finally {
    await journaliser(journal)
  }
}

/**
 * Catégorie de notification d'une alerte `notifyAdmin`. Les types historiques
 * sont grossiers (`other` couvre support, paiements échoués, résiliations) :
 * le titre, écrit par le code appelant, fait foi.
 */
export function categorieAlerte(type: string, titre: string): { categorie: NotifCategorie; url: string } {
  if (type === 'inbox') return { categorie: 'email', url: '/equipe/emails' }
  if (type === 'signup') return { categorie: 'inscription', url: '/equipe/clients' }
  if (titre.startsWith('Apporteur')) return { categorie: 'vente', url: '/equipe/apporteurs' }
  if (type === 'new_subscription' || type === 'referral' || type === 'partner_discount') return { categorie: 'vente', url: '/equipe/compta' }
  if (type === 'bug_report') return { categorie: 'alerte', url: '/equipe/support' }
  if (titre.startsWith('[Support')) return { categorie: 'support', url: '/equipe/support' }
  if (titre.startsWith('Réponse reçue')) return { categorie: 'support', url: '/equipe/clients' }
  return { categorie: 'alerte', url: '/equipe/clients' }
}

/** Fil d'activité court pour un commentaire ou une affectation. */
export async function notifierCommentaire(params: {
  entityType: string
  entityId: string
  auteur: Admin
  extrait: string
}) {
  const { entityType, entityId, auteur, extrait } = params
  const prenom = await prenomAdmin(auteur.id)
  let titre = 'Nouveau commentaire'
  let url = '/equipe'
  let categorie: NotifCategorie = 'tache'

  if (entityType === 'idee') {
    const { data } = await supabaseAdmin.from('equipe_idees').select('title').eq('id', entityId).maybeSingle()
    titre = `${prenom} sur l’idée « ${data?.title ?? ''} »`
    url = `/equipe/idees?id=${entityId}`
    categorie = 'idee'
  } else if (entityType === 'tache') {
    const { data } = await supabaseAdmin.from('equipe_taches').select('title').eq('id', entityId).maybeSingle()
    titre = `${prenom} sur la tâche « ${data?.title ?? ''} »`
    url = `/equipe/taches?id=${entityId}`
  } else if (entityType === 'sortie') {
    const { data } = await supabaseAdmin.from('equipe_sorties').select('title').eq('id', entityId).maybeSingle()
    titre = `${prenom} sur la fiche « ${data?.title ?? ''} »`
    url = `/equipe/sorties/${entityId}`
    categorie = 'publication'
  } else if (entityType === 'media') {
    const { data } = await supabaseAdmin.from('equipe_medias').select('filename, title').eq('id', entityId).maybeSingle()
    titre = `${prenom} sur le média « ${data?.title || data?.filename || ''} »`
    url = `/equipe/medias?id=${entityId}`
    categorie = 'publication'
  } else if (entityType === 'publication') {
    const { data } = await supabaseAdmin.from('equipe_publications').select('title').eq('id', entityId).maybeSingle()
    titre = `${prenom} sur « ${data?.title ?? ''} »`
    url = `/equipe/calendrier?id=${entityId}`
    categorie = 'publication'
  } else if (entityType === 'conversation') {
    titre = `${prenom} a laissé une note sur une conversation`
    url = '/equipe/emails'
    categorie = 'email'
  }

  await envoyerPush(categorie, { title: titre, body: extrait.slice(0, 140), url, tag: `${entityType}-${entityId}` }, { sauf: auteur.id })
}

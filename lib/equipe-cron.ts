/**
 * Tâches planifiées de l'espace équipe.
 *
 *   quotidien (chaque matin) : tâches et dépenses récurrentes, échéances, puis la notification du matin pour chacun ;
 *   rappels (toutes les 15 minutes) : les publications dont l'heure
 *     arrive ;
 *   recap (le lundi) : la semaine écoulée, par email et en notification.
 */

import { supabaseAdmin } from '@/lib/supabase-server'
import { sendTransactionalEmail } from '@/lib/mailing'
import { emailCallout, emailShell, escapeHtml } from '@/lib/customer-tracking'
import { envoyerPush, membresEquipe } from '@/lib/equipe-server'
import { relancesDuJour, tableauDeBord } from '@/lib/equipe-tableau'
import { ventesDuMois } from '@/lib/equipe-compta'
import {
  ajouterJours,
  ajouterMois,
  aujourdhuiParis,
  CANAL_LABELS,
  debutMois,
  formatEuros,
  lundiDe,
  prenomDe,
  type Canal,
} from '@/lib/equipe'

const ESPACE = process.env.EQUIPE_URL || 'https://equipe.osteo-upgrade.fr'

function heureDe(iso: string): string {
  return new Date(iso).toLocaleTimeString('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit' })
}

/** Crée les occurrences du mois des tâches et dépenses récurrentes. */
async function recurrences(mois: string) {
  const { data: modeles } = await supabaseAdmin.from('equipe_taches').select('*').eq('recurrence', 'mensuelle')
  if (modeles?.length) {
    await supabaseAdmin.from('equipe_taches').upsert(
      modeles.map((m: any) => ({
        title: m.title,
        description: m.description,
        assignee_id: m.assignee_id,
        product: m.product,
        month: mois,
        due_date: `${mois.slice(0, 8)}${String(m.recurrence_day || 1).padStart(2, '0')}`,
        recurrence_parent_id: m.id,
        created_by: m.created_by,
      })),
      { onConflict: 'recurrence_parent_id,month', ignoreDuplicates: true }
    )
  }

  // Dépenses mensuelles : on recopie la plus récente de chaque abonnement
  // au même jour du mois. L'index unique empêche les doublons.
  const { data: depenses } = await supabaseAdmin
    .from('equipe_depenses')
    .select('*')
    .eq('recurring', true)
    .is('recurring_parent_id', null)
    .lt('spent_on', mois)
  for (const d of depenses || []) {
    const jour = Math.min(28, Number(d.spent_on.slice(8, 10)))
    await supabaseAdmin.from('equipe_depenses').insert({
      spent_on: `${mois.slice(0, 8)}${String(jour).padStart(2, '0')}`,
      label: d.label,
      category: d.category,
      amount_cents: d.amount_cents,
      product: d.product,
      recurring: false,
      recurring_parent_id: d.id,
      created_by: d.created_by,
    })
    // Une erreur de doublon (index unique) est attendue après le premier
    // passage du mois : on l'ignore.
  }
}

export async function cronQuotidien() {
  const jour = aujourdhuiParis()
  const mois = debutMois(jour)
  const rapport: Record<string, any> = { jour }

  await recurrences(mois)

  // Journal des notifications : 30 jours suffisent pour comprendre un oubli.
  await supabaseAdmin.from('equipe_push_journal').delete().lt('created_at', new Date(Date.now() - 30 * 86400 * 1000).toISOString())

  // Échéances : aujourd'hui ou dépassées, une seule notification par tâche.
  const { data: dues } = await supabaseAdmin
    .from('equipe_taches')
    .select('id, title, assignee_id, due_date')
    .neq('status', 'terminee')
    .is('recurrence', null)
    .lte('due_date', jour)
    .is('due_notified_at', null)
  for (const t of dues || []) {
    await envoyerPush(
      'tache',
      {
        title: t.due_date === jour ? 'Échéance aujourd’hui' : 'Tâche en retard',
        body: t.title,
        url: `/equipe/taches?id=${t.id}`,
        tag: `tache-${t.id}`,
      },
      t.assignee_id ? { a: [t.assignee_id] } : {}
    )
  }
  if (dues?.length) {
    await supabaseAdmin.from('equipe_taches').update({ due_notified_at: new Date().toISOString() }).in('id', dues.map((t: any) => t.id))
  }
  rapport.echeances = dues?.length || 0

  // Le point du matin, personnalisé.
  const membres = await membresEquipe()
  const relances = await relancesDuJour()
  for (const m of membres) {
    const t = await tableauDeBord(m.id)
    const morceaux = [
      t.boite.aTraiter ? `${t.boite.aTraiter} email${t.boite.aTraiter > 1 ? 's' : ''} à traiter` : null,
      t.support.ouverts ? `${t.support.ouverts} ticket${t.support.ouverts > 1 ? 's' : ''}` : null,
      t.taches.miennes.length ? `${t.taches.miennes.length} tâche${t.taches.miennes.length > 1 ? 's' : ''} pour vous` : null,
      t.publications.filter((p: any) => p.scheduled_at.slice(0, 10) === jour).length
        ? `${t.publications.filter((p: any) => p.scheduled_at.slice(0, 10) === jour).length} publication(s) aujourd’hui`
        : null,
    ].filter(Boolean)
    if (morceaux.length) {
      await envoyerPush('tache', { title: `Bonjour ${prenomDe(m)}`, body: morceaux.join(' · '), url: '/equipe', tag: 'matin' }, { a: [m.id], urgent: true })
    }
  }
  if (relances.length) {
    const urgentes = relances.filter((r) => r.urgence === 1).length
    await envoyerPush(
      'relance',
      {
        title: `${relances.length} client${relances.length > 1 ? 's' : ''} à relancer`,
        body: `${urgentes ? `${urgentes} urgent${urgentes > 1 ? 's' : ''}. ` : ''}${relances.slice(0, 3).map((r) => `${r.nom} (${r.label.toLowerCase()})`).join(', ')}`,
        url: '/equipe/clients',
        tag: 'relances',
      },
      { urgent: true }
    )
  }
  rapport.relances = relances.length
  return rapport
}

/**
 * Publications dont l'heure est passée (ou arrive dans l'heure) et qui ne
 * sont pas encore publiées. Un rappel par publication.
 */
export async function cronRappels(fenetreMinutes = 20) {
  const limite = new Date(Date.now() + fenetreMinutes * 60 * 1000).toISOString()
  const depuis = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
  const { data } = await supabaseAdmin
    .from('equipe_publications')
    .select('id, title, channel, scheduled_at, assignee_id, status')
    .gte('scheduled_at', depuis)
    .lte('scheduled_at', limite)
    .in('status', ['idee', 'brouillon', 'pret'])
    .is('reminder_sent_at', null)
  for (const p of data || []) {
    const pret = p.status === 'pret'
    await envoyerPush(
      'publication',
      {
        title: `${pret ? 'À publier' : 'Pas encore prêt'} : ${CANAL_LABELS[p.channel as Canal]?.label ?? p.channel} à ${heureDe(p.scheduled_at)}`,
        body: pret ? `${p.title}. Texte et médias à copier depuis l’espace équipe.` : `${p.title} est encore au stade « ${p.status} ».`,
        url: `/equipe/calendrier?id=${p.id}`,
        tag: `publication-${p.id}`,
      },
      p.assignee_id ? { a: [p.assignee_id], urgent: true } : { urgent: true }
    )
  }
  if (data?.length) {
    await supabaseAdmin.from('equipe_publications').update({ reminder_sent_at: new Date().toISOString() }).in('id', data.map((p: any) => p.id))
  }
  return { rappels: data?.length || 0 }
}

/** Récap de la semaine écoulée (lundi → dimanche), par email et en notification. */
export async function cronRecap() {
  const aujourdhui = aujourdhuiParis()
  const debut = ajouterJours(lundiDe(aujourdhui), -7)
  const fin = lundiDe(aujourdhui)
  const debutIso = `${debut}T00:00:00Z`
  const finIso = `${fin}T00:00:00Z`
  const mois = debutMois(aujourdhui)

  const [membres, taches, publications, idees, sorties, priorites, essais, abonnes, ventes] = await Promise.all([
    membresEquipe(),
    supabaseAdmin.from('equipe_taches').select('title, assignee_id').eq('status', 'terminee').gte('completed_at', debutIso).lt('completed_at', finIso),
    supabaseAdmin.from('equipe_publications').select('title, channel').eq('status', 'publie').gte('published_at', debutIso).lt('published_at', finIso),
    supabaseAdmin.from('equipe_idees').select('title').gte('created_at', debutIso).lt('created_at', finIso),
    supabaseAdmin.from('equipe_sorties').select('title').gte('released_at', debut).lt('released_at', fin),
    // Priorités : celles terminées pendant la semaine écoulée, et celles encore ouvertes.
    supabaseAdmin
      .from('equipe_taches')
      .select('assignee_id, title, status, blocage, progress_current, progress_total, progress_label, completed_at')
      .eq('prioritaire', true)
      .or(`status.neq.terminee,and(completed_at.gte.${debutIso},completed_at.lt.${finIso})`)
      .order('created_at'),
    supabaseAdmin.from('profiles').select('id', { count: 'exact', head: true }).gte('trial_used_at', debutIso).lt('trial_used_at', finIso),
    supabaseAdmin.from('admin_customer_overview').select('id', { count: 'exact', head: true }).gte('first_subscribed_at', debutIso).lt('first_subscribed_at', finIso),
    ventesDuMois(mois),
  ])

  const liste = (items: string[]) =>
    items.length ? `<ul style="margin: 8px 0 0; padding-left: 20px;">${items.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>` : '<p style="margin: 8px 0 0; color: #6b7280;">Rien cette semaine.</p>'

  const parPersonne = membres
    .map((m) => {
      const faites = (taches.data || []).filter((t: any) => t.assignee_id === m.id).map((t: any) => t.title)
      const prio = (priorites.data || []).filter((p: any) => p.assignee_id === m.id)
      const avancement = (p: any) => (p.progress_total ? ` (${p.progress_current ?? 0} / ${p.progress_total}${p.progress_label ? ` ${escapeHtml(p.progress_label)}` : ''})` : '')
      const prioHtml = prio.length
        ? prio.map((p: any) => `${p.status === 'terminee' ? '✅' : '⬜'} ${escapeHtml(p.title)}${avancement(p)}${p.blocage && p.status !== 'terminee' ? ` <em style="color:#6b7280;">(bloqué : ${escapeHtml(p.blocage)})</em>` : ''}`).join('<br>')
        : '<span style="color:#6b7280;">Aucune tâche étoilée.</span>'
      return `<h3 style="margin: 24px 0 4px; font-size: 16px; color: #111827;">${escapeHtml(prenomDe(m))}</h3>
<p style="margin: 0 0 4px; font-size: 14px;"><strong>Priorités</strong><br>${prioHtml}</p>
<p style="margin: 8px 0 0; font-size: 14px;"><strong>${faites.length} tâche${faites.length > 1 ? 's' : ''} terminée${faites.length > 1 ? 's' : ''}</strong></p>${liste(faites.slice(0, 8))}`
    })
    .join('')

  const chiffres = emailCallout(
    `<p style="margin: 0; font-size: 15px;"><strong>${essais.count ?? 0}</strong> essais démarrés · <strong>${abonnes.count ?? 0}</strong> essais convertis · <strong>${(publications.data || []).length}</strong> publications${ventes != null ? ` · <strong>${formatEuros(ventes)}</strong> encaissés depuis le 1er du mois` : ''}</p>`
  )

  const corps = `<p style="margin: 0 0 16px;">Voici la semaine du ${debut.split('-').reverse().join('/')} au ${ajouterJours(fin, -1).split('-').reverse().join('/')}.</p>
${chiffres}
<h3 style="margin: 24px 0 4px; font-size: 16px; color: #111827;">Sorti cette semaine</h3>${liste((sorties.data || []).map((s: any) => s.title))}
<h3 style="margin: 24px 0 4px; font-size: 16px; color: #111827;">Publié</h3>${liste((publications.data || []).map((p: any) => `${CANAL_LABELS[p.channel as Canal]?.label ?? p.channel} : ${p.title}`))}
${parPersonne}
<h3 style="margin: 24px 0 4px; font-size: 16px; color: #111827;">Nouvelles idées</h3>${liste((idees.data || []).map((i: any) => i.title))}
<p style="margin: 24px 0 0;">Pensez à poser vos trois priorités de la semaine avant le point du lundi.</p>`

  const html = emailShell({
    emoji: '📊',
    title: 'Le récap de la semaine',
    subtitle: 'Espace équipe OsteoUpgrade × MyOsteoflow',
    bodyHtml: corps,
    cta: { label: 'Ouvrir l’espace équipe', url: ESPACE },
  })

  // Pas de case à cocher par personne pour l'email : il est court, et c'est
  // le support du point du lundi. La notification, elle, se coupe.
  let envoyes = 0
  for (const m of membres) {
    if (!m.email) continue
    try {
      await sendTransactionalEmail({ to: m.email, subject: `Récap de la semaine : ${(publications.data || []).length} publications, ${abonnes.count ?? 0} conversions`, html, skipUnsubscribeFooter: true, tags: ['equipe-recap'] })
      envoyes++
    } catch (err) {
      console.error('Récap équipe non envoyé:', err)
    }
  }
  await envoyerPush('recap', {
    title: 'Le récap de la semaine est arrivé',
    body: `${(taches.data || []).length} tâches terminées, ${(publications.data || []).length} publications, ${abonnes.count ?? 0} conversions.`,
    url: '/equipe',
    tag: 'recap',
  })

  // Lundi : on rappelle de poser ses priorités si ce n'est pas fait.
  const { data: dejaPosees } = await supabaseAdmin.from('equipe_taches').select('assignee_id').eq('prioritaire', true).neq('status', 'terminee')
  const sans = membres.filter((m) => !(dejaPosees || []).some((p: any) => p.assignee_id === m.id)).map((m) => m.id)
  if (sans.length) {
    await envoyerPush('tache', { title: 'Aucune priorité en cours', body: 'Étoilez les deux ou trois tâches qui comptent le plus, avant le point du lundi.', url: '/equipe#priorites', tag: 'priorites' }, { a: sans })
  }
  return { envoyes, semaine: debut, mois: ajouterMois(mois, 0) }
}

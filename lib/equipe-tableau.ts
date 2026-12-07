/**
 * Le « tableau de bord du matin » : tout ce qui demande une action
 * aujourd'hui, au même endroit. Sert à la page /equipe, à la notification du
 * matin et au récap du lundi : un seul calcul, pour que les trois disent la
 * même chose.
 */

import { supabaseAdmin } from '@/lib/supabase-server'
import { signauxDe } from '@/lib/customer-tracking'
import { ajouterJours, aujourdhuiParis, debutMois, lundiDe } from '@/lib/equipe'
import { ventesDuMois } from '@/lib/equipe-compta'
import { objectifsDuMois } from '@/lib/equipe-objectifs'

export async function relancesDuJour() {
  const { data } = await supabaseAdmin.from('admin_customer_overview').select('*')
  const maintenant = Date.now()
  return (data || [])
    .map((c: any) => ({ c, signaux: signauxDe(c, maintenant) }))
    .filter((l) => l.signaux.length > 0)
    .sort((a, b) => a.signaux[0].urgence - b.signaux[0].urgence || b.signaux.length - a.signaux.length)
    .map(({ c, signaux }) => ({
      id: c.id as string,
      nom: (c.full_name || c.email) as string,
      email: c.email as string,
      urgence: signaux[0].urgence,
      label: signaux[0].label,
      raison: signaux[0].raison,
    }))
}

export async function tableauDeBord(moi: string | null) {
  const jour = aujourdhuiParis()
  const mois = debutMois(jour)
  const semaine = lundiDe(jour)
  const debutJour = `${jour}T00:00:00`
  const finSemaine = `${ajouterJours(jour, 7)}T00:00:00`

  const [emails, tickets, relances, taches, priorites, publications, kits, dette, ventes, objectifs, idees] = await Promise.all([
    supabaseAdmin
      .from('received_emails')
      .select('id, subject, from_name, from_email, received_at, assigned_to, category, ai_summary')
      .eq('is_latest', true)
      .eq('status', 'todo')
      .eq('is_archived', false)
      .neq('category', 'spam')
      .order('received_at', { ascending: false })
      .limit(50),
    supabaseAdmin.from('support_tickets').select('id, title, source, status, updated_at').in('status', ['pending', 'in_progress']).order('updated_at', { ascending: false }),
    relancesDuJour(),
    supabaseAdmin
      .from('equipe_taches')
      .select('id, title, status, assignee_id, due_date, month, product')
      .neq('status', 'terminee')
      .is('recurrence', null)
      .lte('month', mois)
      .order('due_date', { ascending: true, nullsFirst: false }),
    // Priorités de la semaine : les tâches marquées prioritaires pour ce lundi.
    supabaseAdmin.from('equipe_taches').select('id, title, status, assignee_id, blocage, progress_current, progress_total, progress_label').eq('prioritaire', true).neq('status', 'terminee').order('created_at'),
    supabaseAdmin
      .from('equipe_publications')
      .select('id, title, channel, format, scheduled_at, status, assignee_id, sortie_id')
      .gte('scheduled_at', debutJour)
      .lt('scheduled_at', finSemaine)
      .neq('status', 'annule')
      .order('scheduled_at'),
    supabaseAdmin.from('equipe_sorties').select('id, title, owner_id').eq('kit_status', 'a_remplir').in('com_status', ['planifiee', 'en_cours']),
    supabaseAdmin.from('equipe_sorties').select('id', { count: 'exact', head: true }).eq('com_status', 'jamais').gte('potentiel', 3).not('released_at', 'is', null),
    ventesDuMois(mois),
    objectifsDuMois(mois),
    supabaseAdmin.from('equipe_idees').select('id', { count: 'exact', head: true }).eq('status', 'nouvelle'),
  ])

  const listeEmails = emails.data || []
  const listeTaches = taches.data || []
  return {
    jour,
    mois,
    semaine,
    boite: {
      aTraiter: listeEmails.length,
      pourMoi: moi ? listeEmails.filter((e: any) => e.assigned_to === moi).length : 0,
      sansResponsable: listeEmails.filter((e: any) => !e.assigned_to).length,
      derniers: listeEmails.slice(0, 5),
    },
    support: { ouverts: tickets.data?.length || 0, derniers: (tickets.data || []).slice(0, 5) },
    relances: { total: relances.length, urgentes: relances.filter((r) => r.urgence === 1).length, premieres: relances.slice(0, 6) },
    taches: {
      enRetard: listeTaches.filter((t: any) => t.due_date && t.due_date < jour),
      aujourdhui: listeTaches.filter((t: any) => t.due_date === jour),
      miennes: moi ? listeTaches.filter((t: any) => t.assignee_id === moi) : [],
      ouvertes: listeTaches.length,
    },
    priorites: priorites.data || [],
    publications: publications.data || [],
    kitsAFaire: kits.data || [],
    detteCom: dette.count || 0,
    ventesMois: ventes,
    objectifs,
    nouvellesIdees: idees.count || 0,
  }
}

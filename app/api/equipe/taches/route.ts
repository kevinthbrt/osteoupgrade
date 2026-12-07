import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin, envoyerPush, prenomAdmin } from '@/lib/equipe-server'
import { aujourdhuiParis, debutMois, lundiDe, PRODUITS, TACHE_STATUTS } from '@/lib/equipe'
import { champsAvancement } from '@/lib/equipe-taches'

export const dynamic = 'force-dynamic'

/**
 * GET ?mois=AAAA-MM-01 : les tâches du mois, plus les tâches non terminées
 * des mois précédents (elles glissent tant qu'elles ne sont pas finies), et
 * les modèles récurrents.
 */
export async function GET(request: Request) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const url = new URL(request.url)
  const champs = '*, idee:equipe_idees(id, title), sortie:equipe_sorties(id, title)'

  // ?prioritaires=1 : les priorités, c'est-à-dire les tâches étoilées, quel
  // que soit leur mois. Toutes celles qui restent à faire, plus celles
  // terminées depuis lundi (pour voir ce qui a avancé cette semaine).
  if (url.searchParams.get('prioritaires')) {
    const lundi = `${lundiDe(aujourdhuiParis())}T00:00:00`
    const { data, error } = await supabaseAdmin
      .from('equipe_taches')
      .select(champs)
      .eq('prioritaire', true)
      .is('recurrence', null)
      .or(`status.neq.terminee,completed_at.gte.${new Date(lundi).toISOString()}`)
      .order('created_at')
    if (error) return erreur(error.message, 500)
    return NextResponse.json({ taches: data || [] })
  }

  const mois = url.searchParams.get('mois') || debutMois(aujourdhuiParis())
  const [{ data: duMois, error }, { data: enRetard }, { data: modeles }] = await Promise.all([
    supabaseAdmin.from('equipe_taches').select(champs).eq('month', mois).is('recurrence', null).order('position').order('created_at'),
    supabaseAdmin.from('equipe_taches').select(champs).lt('month', mois).neq('status', 'terminee').is('recurrence', null).order('month'),
    supabaseAdmin.from('equipe_taches').select('*').eq('recurrence', 'mensuelle').order('created_at'),
  ])
  if (error) return erreur(error.message, 500)

  // On ne fait glisser que vers le mois en cours : regarder un mois passé
  // doit montrer ce qui y était, pas l'arriéré d'aujourd'hui.
  const glisse = mois === debutMois(aujourdhuiParis()) ? enRetard || [] : []
  return NextResponse.json({ taches: [...glisse.map((t: any) => ({ ...t, glissee: true })), ...(duMois || [])], modeles: modeles || [] })
}

/** POST : crée une tâche (ou un modèle récurrent si `recurrence`). */
export async function POST(request: Request) {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  const b = await request.json().catch(() => ({}))
  const title = String(b.title || '').trim()
  if (!title) return erreur('Titre obligatoire')

  const ligne: Record<string, any> = {
    title,
    description: b.description || null,
    assignee_id: b.assignee_id || null,
    status: TACHE_STATUTS.includes(b.status) ? b.status : 'a_faire',
    product: PRODUITS.includes(b.product) ? b.product : null,
    month: b.month || debutMois(b.due_date || aujourdhuiParis()),
    due_date: b.due_date || null,
    idee_id: b.idee_id || null,
    sortie_id: b.sortie_id || null,
    publication_id: b.publication_id || null,
    recurrence: b.recurrence === 'mensuelle' ? 'mensuelle' : null,
    recurrence_day: b.recurrence === 'mensuelle' ? Math.min(28, Math.max(1, Number(b.recurrence_day) || 1)) : null,
    prioritaire: Boolean(b.prioritaire),
    blocage: b.blocage || null,
    ...champsAvancement(b),
    created_by: admin.id,
  }
  if (ligne.progress_current && ligne.status === 'a_faire') ligne.status = 'en_cours'
  const { data, error } = await supabaseAdmin.from('equipe_taches').insert(ligne).select().single()
  if (error) return erreur(error.message, 500)

  // Un modèle récurrent crée tout de suite l'occurrence du mois en cours.
  if (data.recurrence === 'mensuelle') {
    const mois = debutMois(aujourdhuiParis())
    await supabaseAdmin.from('equipe_taches').insert({
      title: data.title,
      description: data.description,
      assignee_id: data.assignee_id,
      product: data.product,
      month: mois,
      due_date: `${mois.slice(0, 8)}${String(data.recurrence_day).padStart(2, '0')}`,
      recurrence_parent_id: data.id,
      created_by: admin.id,
    })
  }

  if (data.assignee_id && data.assignee_id !== admin.id) {
    const prenom = await prenomAdmin(admin.id)
    await envoyerPush(
      'tache',
      { title: `${prenom} vous confie une tâche`, body: data.title, url: `/equipe/taches?id=${data.id}`, tag: `tache-${data.id}` },
      { a: [data.assignee_id] }
    )
  }
  return NextResponse.json({ tache: data })
}

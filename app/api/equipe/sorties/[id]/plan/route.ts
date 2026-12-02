import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin, envoyerPush, prenomAdmin } from '@/lib/equipe-server'
import { aujourdhuiParis, ajouterJours, debutMois, lienSuivi, PLAN_DIFFUSION, slugifier } from '@/lib/equipe'

export const dynamic = 'force-dynamic'

const SITE = process.env.NEXT_PUBLIC_APP_URL || 'https://www.osteo-upgrade.fr'

/** Heure de Paris → instant UTC (gère l'heure d'été sans bibliothèque). */
function instantParis(jour: string, heure: number): string {
  const essai = new Date(`${jour}T${String(heure).padStart(2, '0')}:00:00Z`)
  const parisHeure = Number(
    new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: 'numeric', hour12: false }).format(essai)
  ) % 24
  const decalage = parisHeure - heure
  return new Date(essai.getTime() - decalage * 3600 * 1000).toISOString()
}

/**
 * POST { depart?: AAAA-MM-JJ, responsable_id?, canaux?: string[] } : crée le
 * plan de diffusion d'une fiche. Chaque publication reçoit sa date, son lien
 * suivi (UTM) et une tâche pour le responsable de la com. Le kit com est
 * demandé à l'auteur du contenu s'il n'est pas encore rempli.
 */
export async function POST(request: Request, { params }: { params: { id: string } }) {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  const b = await request.json().catch(() => ({}))

  const { data: sortie } = await supabaseAdmin.from('equipe_sorties').select('*').eq('id', params.id).maybeSingle()
  if (!sortie) return erreur('Fiche introuvable', 404)

  const depart = /^\d{4}-\d{2}-\d{2}$/.test(b.depart || '') ? b.depart : ajouterJours(aujourdhuiParis(), 1)
  const responsable: string | null = b.responsable_id || null
  const canaux: string[] | null = Array.isArray(b.canaux) && b.canaux.length ? b.canaux : null
  const campagne = slugifier(sortie.title).slice(0, 40) || 'sortie'
  const base = sortie.landing_url || SITE

  const etapes = PLAN_DIFFUSION.filter((e) => !canaux || canaux.includes(e.channel))
  const lignes = etapes.map((e) => ({
    sortie_id: sortie.id,
    channel: e.channel,
    format: e.format,
    title: `${e.titre} : ${sortie.title}`.slice(0, 200),
    scheduled_at: instantParis(ajouterJours(depart, e.jour), e.heure),
    status: 'idee',
    assignee_id: responsable,
    utm_campaign: campagne,
    link_url: lienSuivi(base, e.channel, campagne),
    created_by: admin.id,
  }))
  const { data: publications, error } = await supabaseAdmin.from('equipe_publications').insert(lignes).select()
  if (error) return erreur(error.message, 500)

  // Une tâche par publication, au mois de sa date : la répartition du mois
  // montre ce que la com a à faire, sans aller chercher dans le calendrier.
  await supabaseAdmin.from('equipe_taches').insert(
    (publications || []).map((p: any) => {
      const jour = p.scheduled_at.slice(0, 10)
      return {
        title: p.title,
        assignee_id: responsable,
        product: sortie.product,
        month: debutMois(jour),
        due_date: jour,
        sortie_id: sortie.id,
        publication_id: p.id,
        created_by: admin.id,
      }
    })
  )

  if (sortie.kit_status !== 'rempli') {
    await supabaseAdmin.from('equipe_taches').insert({
      title: `Kit com à remplir : ${sortie.title}`.slice(0, 200),
      description: 'Trois points clés, le message à faire passer, la cible, et les médias bruts dans la médiathèque.',
      assignee_id: sortie.owner_id,
      product: sortie.product,
      month: debutMois(aujourdhuiParis()),
      due_date: depart,
      sortie_id: sortie.id,
      created_by: admin.id,
    })
  }

  await supabaseAdmin.from('equipe_sorties').update({ com_status: 'planifiee' }).eq('id', sortie.id).eq('com_status', 'jamais')

  const prenom = await prenomAdmin(admin.id)
  await envoyerPush(
    'publication',
    {
      title: `Plan de diffusion : ${sortie.title}`,
      body: `${prenom} a planifié ${lignes.length} publications à partir du ${depart.split('-').reverse().join('/')}.`,
      url: `/equipe/sorties/${sortie.id}`,
    },
    { sauf: admin.id }
  )
  return NextResponse.json({ publications })
}

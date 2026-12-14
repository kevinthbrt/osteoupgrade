/**
 * Académie : la carte du corps de la page /regions, et les trophées.
 *
 * Chaque zone du corps renvoie au parcours régional dont le slug figure dans
 * `slugs`. Une zone sans parcours publié s'affiche « Bientôt ». Les positions
 * sont en pourcentage de la figure (vue de dos), pour qu'une image remplace
 * la silhouette dessinée sans toucher au reste : voir `FIGURE`.
 */

import { supabase } from '@/lib/supabase'
import { badgePartie, POINTS_CHAPITRE, POINTS_EXERCICE, calculerSerie, partiesTerminees } from '@/lib/progression'
import type { RegionModule } from '@/lib/region-modules'

export type ZoneId =
  | 'cervicales'
  | 'epaule'
  | 'dorsales'
  | 'coude'
  | 'poignet-main'
  | 'lombaires'
  | 'hanche'
  | 'genou'
  | 'cheville-pied'

export type Zone = {
  id: ZoneId
  nom: string
  /** Slugs des parcours qui couvrent cette zone (le premier existant l'emporte). */
  slugs: string[]
  /** Position du repère, en % de la largeur et de la hauteur de la figure. */
  x: number
  y: number
}

/**
 * La figure : une silhouette dessinée tant que `image` est vide, puis
 * l'illustration du patient vu de dos (public/academie/patient.webp). Quand
 * l'image arrive, renseigner `image`, son rapport largeur/hauteur, et
 * remesurer les positions des zones sur l'image.
 */
export const FIGURE: { image: string | null; ratio: number } = {
  image: '/academie/patient.webp',
  ratio: 492 / 1200,
}

export const ZONES: Zone[] = [
  { id: 'cervicales', nom: 'Cervicales', slugs: ['cervical', 'cervicale', 'cervicales'], x: 49, y: 17.5 },
  { id: 'epaule', nom: 'Épaule', slugs: ['epaule'], x: 78, y: 24 },
  { id: 'dorsales', nom: 'Dorsales', slugs: ['thoracique', 'dorsale', 'dorsales'], x: 50, y: 30.5 },
  { id: 'coude', nom: 'Coude', slugs: ['coude'], x: 84, y: 41 },
  { id: 'poignet-main', nom: 'Poignet et main', slugs: ['poignet-main', 'poignet', 'main'], x: 91, y: 56 },
  { id: 'lombaires', nom: 'Lombaires', slugs: ['lombaire', 'lombaires'], x: 50, y: 44 },
  { id: 'hanche', nom: 'Hanche', slugs: ['hanche', 'bassin'], x: 32, y: 53.5 },
  { id: 'genou', nom: 'Genou', slugs: ['genou'], x: 66, y: 75 },
  { id: 'cheville-pied', nom: 'Cheville et pied', slugs: ['cheville-pied', 'cheville', 'pied'], x: 30, y: 93 },
]

export type ParcoursAcademie = RegionModule & {
  chapitres: number
  termines: number
  /** Parties dont tous les chapitres sont terminés. */
  partiesFaites: string[]
  /** Toutes les parties du parcours, dans l'ordre des chapitres. */
  parties: string[]
}

export type Trophee = {
  id: string
  nom: string
  description: string
  gagne: boolean
  /** Famille, pour l'icône et la couleur. */
  famille: 'partie' | 'region' | 'serie' | 'debut' | 'jalon'
  /** Parcours concerné, pour les trophées de partie et de région. */
  parcours?: string
}

export type Academie = {
  parcours: ParcoursAcademie[]
  points: number
  serie: number
  meilleureSerie: number
  chapitresTermines: number
  trophees: Trophee[]
}

/** La plus longue suite de jours consécutifs dans une liste de dates AAAA-MM-JJ. */
export function meilleureSerie(jours: string[]): number {
  const tries = Array.from(new Set(jours)).sort()
  let meilleure = 0
  let courante = 0
  let precedent: number | null = null
  for (const j of tries) {
    const t = Date.parse(`${j}T12:00:00Z`)
    courante = precedent !== null && t - precedent === 86_400_000 ? courante + 1 : 1
    meilleure = Math.max(meilleure, courante)
    precedent = t
  }
  return meilleure
}

const PALIERS_SERIE = [
  { jours: 3, nom: 'Sur la lancée', description: 'Étudier trois jours d’affilée.' },
  { jours: 7, nom: 'Semaine parfaite', description: 'Étudier sept jours d’affilée.' },
  { jours: 30, nom: 'Discipline de fer', description: 'Étudier trente jours d’affilée.' },
]

/** Trophées généraux : ils comptent sur toutes les régions à la fois. */
const PALIERS_POINTS = [
  { points: 500, nom: 'Bien lancé', description: 'Cumuler 500 points, toutes régions confondues.' },
  { points: 2000, nom: 'Assidu', description: 'Cumuler 2 000 points, toutes régions confondues.' },
  { points: 5000, nom: 'Pilier de l’Académie', description: 'Cumuler 5 000 points, toutes régions confondues.' },
]
const PALIERS_EXERCICES = [
  { reussis: 25, nom: 'Réflexes cliniques', description: 'Réussir 25 exercices, toutes régions confondues.' },
  { reussis: 100, nom: 'Cent sur le métier', description: 'Réussir 100 exercices, toutes régions confondues.' },
]

/** Tout ce que la page de l'Académie affiche, en une fois. */
export async function chargerAcademie(userId: string): Promise<Academie> {
  // La RLS masque déjà les brouillons aux non-administrateurs.
  const { data: lignes } = await supabase
    .from('region_modules')
    .select('*')
    .neq('status', 'archived')
    .order('order_index', { ascending: true })
  const modules = (lignes || []) as RegionModule[]
  const ids = modules.map((m) => m.id)

  const [{ data: chapitres }, { data: faits }, { data: jours }] = await Promise.all([
    ids.length
      ? supabase.from('region_chapters').select('id, module_id, part, order_index').in('module_id', ids).order('order_index')
      : Promise.resolve({ data: [] as any[] }),
    supabase.from('region_chapter_progress').select('chapter_id').eq('user_id', userId),
    supabase.from('region_study_days').select('day').eq('user_id', userId).order('day', { ascending: false }).limit(400),
  ])

  const listeChapitres = (chapitres || []) as { id: string; module_id: string; part: string | null }[]
  const termines = new Set((faits || []).map((f: any) => f.chapter_id))
  const idsChapitres = listeChapitres.map((c) => c.id)

  let reussis = 0
  if (idsChapitres.length) {
    const { data: activites } = await supabase.from('region_chapter_activities').select('id').in('chapter_id', idsChapitres)
    const idsActivites = (activites || []).map((a: any) => a.id)
    if (idsActivites.length) {
      const { count } = await supabase
        .from('region_activity_attempts')
        .select('activity_id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('is_correct', true)
        .in('activity_id', idsActivites)
      reussis = count || 0
    }
  }

  const parcours: ParcoursAcademie[] = modules.map((m) => {
    const siens = listeChapitres.filter((c) => c.module_id === m.id)
    const parties: string[] = []
    for (const c of siens) {
      const p = c.part || 'Chapitres'
      if (!parties.includes(p)) parties.push(p)
    }
    return {
      ...m,
      chapitres: siens.length,
      termines: siens.filter((c) => termines.has(c.id)).length,
      parties,
      partiesFaites: Array.from(partiesTerminees(siens, termines)),
    }
  })

  const dates = (jours || []).map((j: any) => j.day as string)
  const serie = calculerSerie(dates)
  const record = Math.max(meilleureSerie(dates), serie)
  const chapitresTermines = idsChapitres.filter((id) => termines.has(id)).length
  const points = chapitresTermines * POINTS_CHAPITRE + reussis * POINTS_EXERCICE
  const regionsTriees = parcours.filter((p) => p.partiesFaites.includes('Trier')).length
  const regionsMaitrisees = parcours.filter((p) => p.chapitres > 0 && p.termines === p.chapitres).length

  const trophees: Trophee[] = [
    {
      id: 'premier-chapitre',
      nom: 'Premiers pas',
      description: 'Terminer un premier chapitre.',
      gagne: chapitresTermines > 0,
      famille: 'debut',
    },
    ...PALIERS_SERIE.map((p) => ({
      id: `serie-${p.jours}`,
      nom: p.nom,
      description: p.description,
      gagne: record >= p.jours,
      famille: 'serie' as const,
    })),
    ...PALIERS_POINTS.map((p) => ({
      id: `points-${p.points}`,
      nom: p.nom,
      description: p.description,
      gagne: points >= p.points,
      famille: 'jalon' as const,
    })),
    ...PALIERS_EXERCICES.map((p) => ({
      id: `exercices-${p.reussis}`,
      nom: p.nom,
      description: p.description,
      gagne: reussis >= p.reussis,
      famille: 'jalon' as const,
    })),
    {
      id: 'vigie',
      nom: 'Vigie',
      description: 'Terminer la partie « Trier » dans deux régions.',
      gagne: regionsTriees >= 2,
      famille: 'jalon',
    },
    {
      id: 'polyvalent',
      nom: 'Polyvalent',
      description: 'Terminer deux parcours régionaux en entier.',
      gagne: regionsMaitrisees >= 2,
      famille: 'jalon',
    },
  ]
  for (const p of parcours) {
    for (const partie of p.parties) {
      const badge = badgePartie(p.slug, partie)
      if (!badge) continue
      trophees.push({
        id: `${p.slug}-${partie}`,
        nom: badge.nom,
        description: badge.description,
        gagne: p.partiesFaites.includes(partie),
        famille: 'partie',
        parcours: p.title,
      })
    }
    trophees.push({
      id: `${p.slug}-maitrise`,
      nom: `${p.title} maîtrisée`,
      description: 'Terminer tous les chapitres du parcours.',
      gagne: p.chapitres > 0 && p.termines === p.chapitres,
      famille: 'region',
      parcours: p.title,
    })
  }

  return {
    parcours,
    points,
    serie,
    meilleureSerie: record,
    chapitresTermines,
    trophees,
  }
}

/** Le parcours d'une zone, s'il existe. */
export function parcoursDeZone(zone: Zone, parcours: ParcoursAcademie[]) {
  for (const slug of zone.slugs) {
    const p = parcours.find((m) => m.slug === slug)
    if (p) return p
  }
  return null
}

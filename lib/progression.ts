'use client'

import { supabase } from '@/lib/supabase'

/**
 * Points, série de jours d'étude et badges des parcours régionaux.
 *
 * Rien n'est stocké en double : les points se déduisent des chapitres terminés
 * et des exercices réussis, les badges des parties terminées. Seuls les jours
 * d'étude ont leur table (`region_study_days`), faute de quoi la série ne
 * pourrait pas se calculer.
 */

export const POINTS_CHAPITRE = 50
export const POINTS_EXERCICE = 10

export type Badge = { nom: string; description: string }

/**
 * Un badge par partie, gagné quand tous ses chapitres sont terminés. Chaque
 * région a les siens ; une région sans badges propres prend les badges communs.
 */
const BADGES_COMMUNS: Record<string, Badge> = {
  Comprendre: { nom: 'Bases solides', description: 'Vous savez ce que disent les chiffres, et ce qu’ils changent.' },
  Trier: { nom: 'Détective des drapeaux rouges', description: 'Vous repérez ce qui ne relève pas de vous.' },
  'Interroger et examiner': {
    nom: 'Fin limier de l’anamnèse',
    description: 'Votre examen teste une hypothèse au lieu de dérouler une batterie.',
  },
  'Classer pour décider': { nom: 'Stratège clinique', description: 'Mécanisme, profil, risque : vous décidez dans l’ordre.' },
  'Répertoire des tableaux cliniques': {
    nom: 'Œil clinique',
    description: 'Vous reconnaissez les tableaux, et vous savez ce qu’on ne peut pas affirmer.',
  },
  Traiter: { nom: 'Main sûre', description: 'Vous choisissez un traitement dont l’effet est documenté.' },
  'Situations particulières': { nom: 'Tout terrain', description: 'Vous adaptez la prise en charge au terrain du patient.' },
  'Déjouer les pièges': { nom: 'Esprit critique', description: 'Vous savez pourquoi tout semble marcher.' },
  Orienter: { nom: 'Bon aiguilleur', description: 'Vous adressez au bon moment, avec le bon courrier.' },
  Intégrer: { nom: 'Expert du parcours', description: 'Vous avez tout assemblé, du tri au traitement.' },
}

const BADGES_CERVICAL: Record<string, Badge> = {
  Comprendre: { nom: 'Le cou en chiffres', description: 'Vous savez ce que devient une cervicalgie, et ce que ces chiffres changent.' },
  Trier: {
    nom: 'Gardien des artères',
    description: 'Dissection, moelle, fracture : vous repérez ce qui ne relève pas de vous.',
  },
  'Interroger et examiner': {
    nom: 'Lecteur de racines',
    description: 'Du récit au test de flexion-rotation, votre examen vérifie une hypothèse.',
  },
  'Classer pour décider': {
    nom: 'Boussole cervicale',
    description: 'Catégorie, irritabilité, pronostic : vous décidez dans l’ordre.',
  },
  'Répertoire des tableaux cliniques': {
    nom: 'Œil du cou',
    description: 'Racine, facette, coup du lapin, céphalée : vous reconnaissez les tableaux.',
  },
  Traiter: { nom: 'Geste juste', description: 'Thérapie manuelle et exercices : vous dosez ce qui a fait ses preuves.' },
  'Situations particulières': {
    nom: 'Tout terrain cervical',
    description: 'Enfant, sujet âgé, sportif, écrans : vous adaptez.',
  },
  'Déjouer les pièges': {
    nom: 'Briseur de mythes',
    description: 'Usure, posture, vertèbre déplacée : vous savez ce qui ne tient pas.',
  },
  Orienter: { nom: 'Aiguilleur du cou', description: 'Urgences, ORL, neurologue : vous adressez au bon moment.' },
  Intégrer: { nom: 'Expert du cou', description: 'Vous avez tout assemblé, du tri au traitement.' },
}

/** Le badge d'une partie, pour une région donnée (slug du parcours). */
export function badgePartie(region: string | null | undefined, partie: string): Badge | null {
  const propres = region ? BADGES_REGIONS[region] : undefined
  return propres?.[partie] ?? BADGES_COMMUNS[partie] ?? null
}

const BADGES_LOMBAIRE: Record<string, Badge> = {
  Comprendre: { nom: 'Bases solides', description: 'Vous savez ce que disent les chiffres, et ce qu’ils changent.' },
  Trier: { nom: 'Détective des drapeaux rouges', description: 'Vous repérez ce qui ne relève pas de vous.' },
  'Interroger et examiner': {
    nom: 'Fin limier de l’anamnèse',
    description: 'Votre examen teste une hypothèse au lieu de dérouler une batterie.',
  },
  'Classer pour décider': { nom: 'Stratège clinique', description: 'Mécanisme, profil, risque : vous décidez dans l’ordre.' },
  'Répertoire des tableaux cliniques': {
    nom: 'Œil clinique',
    description: 'Vous reconnaissez les tableaux, et vous savez ce qu’on ne peut pas affirmer.',
  },
  Traiter: { nom: 'Main sûre', description: 'Vous choisissez un traitement dont l’effet est documenté.' },
  'Situations particulières': {
    nom: 'Tout terrain',
    description: 'Grossesse, enfant, sujet âgé, sportif, travail : vous adaptez.',
  },
  'Déjouer les pièges': { nom: 'Esprit critique', description: 'Vous savez pourquoi tout semble marcher.' },
  Orienter: { nom: 'Bon aiguilleur', description: 'Vous adressez au bon moment, avec le bon courrier.' },
  Intégrer: { nom: 'Expert du parcours', description: 'Vous avez tout assemblé, du tri au traitement.' },
}

const BADGES_REGIONS: Record<string, Record<string, Badge>> = {
  lombaire: BADGES_LOMBAIRE,
  lombaires: BADGES_LOMBAIRE,
  cervical: BADGES_CERVICAL,
}

/** La date du jour à Paris, au format AAAA-MM-JJ : la série suit le calendrier de l'utilisateur. */
export function jourParis(date = new Date()): string {
  return new Intl.DateTimeFormat('fr-CA', { timeZone: 'Europe/Paris' }).format(date)
}

/** Note le jour d'étude, une fois par jour. Un échec n'interrompt rien. */
export async function noterJourEtude(userId: string | null) {
  if (!userId) return
  try {
    await supabase
      .from('region_study_days')
      .upsert({ user_id: userId, day: jourParis() }, { onConflict: 'user_id,day', ignoreDuplicates: true })
  } catch (error) {
    console.error('Jour d’étude non enregistré:', error)
  }
}

/**
 * Suivi d'utilisation pour l'administration : ouverture d'un chapitre et
 * étape la plus avancée atteinte dans le lecteur (`region_chapter_lectures`).
 * Un échec n'interrompt rien.
 */
export async function noterLecture(
  chapterId: string,
  { etape, etapes, ouverture = false }: { etape?: number; etapes?: number; ouverture?: boolean } = {}
) {
  try {
    await supabase.rpc('noter_lecture_chapitre', {
      p_chapter: chapterId,
      p_etape: etape ?? null,
      p_etapes: etapes ?? null,
      p_ouverture: ouverture,
    })
  } catch (error) {
    console.error('Lecture non enregistrée:', error)
  }
}

/**
 * L'étape la plus avancée atteinte dans un chapitre, enregistrée en base :
 * elle permet de reprendre sur un autre appareil. Étapes comptées à partir de 1.
 */
export async function lireMaLecture(chapterId: string): Promise<{ etapeMax: number; etapes: number | null } | null> {
  try {
    const { data, error } = await supabase.rpc('ma_lecture_chapitre', { p_chapter: chapterId })
    if (error || !data?.length) return null
    return { etapeMax: data[0].etape_max ?? 0, etapes: data[0].etapes ?? null }
  } catch {
    return null
  }
}

/**
 * Nombre de jours consécutifs d'étude. La série court encore si le dernier jour
 * est hier : elle ne se casse qu'à la fin d'une journée sans étude.
 */
export function calculerSerie(jours: string[], aujourdhui = jourParis()): number {
  const ensemble = new Set(jours)
  const veille = (j: string) => {
    const d = new Date(`${j}T12:00:00Z`)
    d.setUTCDate(d.getUTCDate() - 1)
    return d.toISOString().slice(0, 10)
  }
  let jour = ensemble.has(aujourdhui) ? aujourdhui : veille(aujourdhui)
  let serie = 0
  while (ensemble.has(jour)) {
    serie += 1
    jour = veille(jour)
  }
  return serie
}

export type Progression = {
  points: number
  serie: number
  /** Les parties dont tous les chapitres sont terminés. */
  partiesTerminees: Set<string>
}

/** Charge la progression d'un utilisateur sur un parcours. */
export async function chargerProgression(
  userId: string,
  chapitres: { id: string; part: string | null }[]
): Promise<Progression> {
  const ids = chapitres.map((c) => c.id)
  if (!ids.length) return { points: 0, serie: 0, partiesTerminees: new Set() }

  const [{ data: faits }, { data: activites }, { data: jours }] = await Promise.all([
    supabase.from('region_chapter_progress').select('chapter_id').eq('user_id', userId).in('chapter_id', ids),
    supabase.from('region_chapter_activities').select('id').in('chapter_id', ids),
    supabase.from('region_study_days').select('day').eq('user_id', userId).order('day', { ascending: false }).limit(400),
  ])

  const termines = new Set((faits || []).map((f: any) => f.chapter_id))
  const idsActivites = (activites || []).map((a: any) => a.id)
  let reussis = 0
  if (idsActivites.length) {
    const { count } = await supabase
      .from('region_activity_attempts')
      .select('activity_id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_correct', true)
      .in('activity_id', idsActivites)
    reussis = count || 0
  }

  return {
    points: termines.size * POINTS_CHAPITRE + reussis * POINTS_EXERCICE,
    serie: calculerSerie((jours || []).map((j: any) => j.day)),
    partiesTerminees: partiesTerminees(chapitres, termines),
  }
}

export function partiesTerminees(chapitres: { id: string; part: string | null }[], termines: Set<string>) {
  const parPartie = new Map<string, string[]>()
  for (const c of chapitres) {
    const p = c.part || 'Chapitres'
    parPartie.set(p, [...(parPartie.get(p) || []), c.id])
  }
  const resultat = new Set<string>()
  parPartie.forEach((liste, partie) => {
    if (liste.every((id) => termines.has(id))) resultat.add(partie)
  })
  return resultat
}

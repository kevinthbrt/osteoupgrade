/**
 * Module Tests orthopédiques : zones de la carte du corps, lecture des valeurs
 * diagnostiques et recherche.
 *
 * La carte reprend le patient de l'Académie (`FIGURE`) et les positions de ses
 * zones, avec deux repères en plus (tête et ATM, sacro-iliaque). Les catégories
 * sans place sur le corps (neurologique, vasculaire, systémique) forment les
 * « examens généraux », proposés sous la carte.
 */

import { ZONES } from '@/lib/academie'

export type TestOrtho = {
  id: string
  name: string
  description: string | null
  category: string | null
  region: string
  video_url: string | null
  image_url: string | null
  sensitivity: number | null
  specificity: number | null
  rv_positive: number | null
  rv_negative: number | null
  indications: string | null
  interest: string | null
  sources: string | null
  is_free_access: boolean | null
}

export type ClusterOrtho = Omit<TestOrtho, 'category'> & {
  tests: TestOrtho[]
}

export type ZoneTests = {
  id: string
  nom: string
  /** Catégories de `orthopedic_tests.category` (et `region` des clusters) couvertes. */
  categories: string[]
  /** Position sur la figure, en % ; absente pour les examens généraux. */
  x?: number
  y?: number
}

const position = (id: string) => {
  const z = ZONES.find((zone) => zone.id === id)
  return z ? { x: z.x, y: z.y } : {}
}

/** Les repères posés sur le corps, de la tête aux pieds. */
export const ZONES_CORPS: ZoneTests[] = [
  { id: 'tete', nom: 'Tête et ATM', categories: ['ATM', 'Crâne'], x: 58, y: 11 },
  { id: 'cervical', nom: 'Cervicales', categories: ['Cervical'], ...position('cervicales') },
  { id: 'epaule', nom: 'Épaule', categories: ['Épaule'], ...position('epaule') },
  { id: 'thoracique', nom: 'Dorsales et côtes', categories: ['Thoracique', 'Côtes'], ...position('dorsales') },
  { id: 'coude', nom: 'Coude', categories: ['Coude'], ...position('coude') },
  { id: 'poignet-main', nom: 'Poignet et main', categories: ['Poignet', 'Main'], ...position('poignet-main') },
  { id: 'lombaire', nom: 'Lombaires', categories: ['Lombaire'], ...position('lombaires') },
  { id: 'sacro-iliaque', nom: 'Sacro-iliaque', categories: ['Sacro-iliaque'], x: 60, y: 52 },
  { id: 'hanche', nom: 'Hanche', categories: ['Hanche'], ...position('hanche') },
  { id: 'genou', nom: 'Genou', categories: ['Genou'], ...position('genou') },
  { id: 'cheville-pied', nom: 'Cheville et pied', categories: ['Cheville', 'Pied'], ...position('cheville-pied') },
]

/** Les examens qui ne se rattachent pas à une région du corps. */
export const ZONES_GENERALES: ZoneTests[] = [
  { id: 'neurologique', nom: 'Neurologique', categories: ['Neurologique'] },
  { id: 'vasculaire', nom: 'Vasculaire', categories: ['Vasculaire'] },
  { id: 'systemique', nom: 'Systémique', categories: ['Systémique', 'Général'] },
]

export const TOUTES_ZONES = [...ZONES_CORPS, ...ZONES_GENERALES]

/** Catégories ouvertes aux comptes gratuits et d'essai. */
export const CATEGORIES_GRATUITES = ['Épaule']

export function zoneDeCategorie(categorie: string | null | undefined): ZoneTests | undefined {
  if (!categorie) return undefined
  return TOUTES_ZONES.find((z) => z.categories.includes(categorie))
}

/** Les régions anatomiques proposées dans les formulaires, groupées. */
export const BODY_REGIONS = {
  'Tête et Cou': ['Cervical', 'ATM', 'Crâne'],
  'Membre Supérieur': ['Épaule', 'Coude', 'Poignet', 'Main'],
  'Tronc': ['Thoracique', 'Lombaire', 'Sacro-iliaque', 'Côtes'],
  'Membre Inférieur': ['Hanche', 'Genou', 'Cheville', 'Pied'],
  'Général': ['Neurologique', 'Vasculaire', 'Systémique'],
}

/** Région de secours, déduite du nom, pour un test sans catégorie. */
export function regionDeSecours(nom: string): string {
  const n = nom.toLowerCase()
  if (n.includes('cervical') || n.includes('cou')) return 'Cervical'
  if (n.includes('épaule') || n.includes('shoulder')) return 'Épaule'
  if (n.includes('genou') || n.includes('knee')) return 'Genou'
  if (n.includes('lombaire') || n.includes('lumbar')) return 'Lombaire'
  if (n.includes('hanche') || n.includes('hip')) return 'Hanche'
  if (n.includes('cheville') || n.includes('ankle')) return 'Cheville'
  if (n.includes('poignet') || n.includes('wrist')) return 'Poignet'
  if (n.includes('coude') || n.includes('elbow')) return 'Coude'
  if (n.includes('thoracique')) return 'Thoracique'
  if (n.includes('pied') || n.includes('foot')) return 'Pied'
  if (n.includes('main') || n.includes('hand')) return 'Main'
  return 'Systémique'
}

/* ------------------------------------------------------------------------ */
/* Lecture des valeurs                                                       */
/* ------------------------------------------------------------------------ */

export const nombre = (v: unknown): number | null => {
  if (v === null || v === undefined || v === '') return null
  const n = typeof v === 'string' ? parseFloat(v.replace(',', '.')) : Number(v)
  return Number.isFinite(n) ? n : null
}

/** 12.5 → « 12,5 » ; les entiers restent entiers. */
export const formater = (v: number) =>
  (Math.round(v * 100) / 100).toString().replace('.', ',')

export type Force = 'forte' | 'moderee' | 'faible' | 'nulle'

/**
 * Apport d'un rapport de vraisemblance, selon les seuils usuels
 * (Jaeschke, Guyatt et Sackett, JAMA 1994) : RV+ au-delà de 10 ou RV- sous
 * 0,1, l'apport est important ; de 5 à 10 ou de 0,1 à 0,2, modéré ; de 2 à 5
 * ou de 0,2 à 0,5, faible ; au-delà, négligeable.
 */
export function forceRvPositif(rv: number | null): Force | null {
  if (rv === null) return null
  if (rv >= 10) return 'forte'
  if (rv >= 5) return 'moderee'
  if (rv >= 2) return 'faible'
  return 'nulle'
}

export function forceRvNegatif(rv: number | null): Force | null {
  if (rv === null) return null
  if (rv <= 0.1) return 'forte'
  if (rv <= 0.2) return 'moderee'
  if (rv <= 0.5) return 'faible'
  return 'nulle'
}

export const LIBELLES_FORCE: Record<Force, { confirmer: string; exclure: string }> = {
  forte: { confirmer: 'Confirme fortement', exclure: 'Exclut fortement' },
  moderee: { confirmer: 'Confirme modérément', exclure: 'Exclut modérément' },
  faible: { confirmer: 'Aide un peu à confirmer', exclure: 'Aide un peu à exclure' },
  nulle: { confirmer: 'Peu utile pour confirmer', exclure: 'Peu utile pour exclure' },
}

/**
 * Un test est retenu « pour confirmer » quand son RV+ dépasse 5, ou à défaut
 * de RV quand sa spécificité atteint 90 % (SpPIn) ; « pour exclure » quand son
 * RV- est sous 0,2, ou à défaut quand sa sensibilité atteint 90 % (SnNOut).
 */
export function utilePourConfirmer(t: Pick<TestOrtho, 'rv_positive' | 'specificity'>): boolean {
  const rv = nombre(t.rv_positive)
  if (rv !== null) return rv >= 5
  const sp = nombre(t.specificity)
  return sp !== null && sp >= 90
}

export function utilePourExclure(t: Pick<TestOrtho, 'rv_negative' | 'sensitivity'>): boolean {
  const rv = nombre(t.rv_negative)
  if (rv !== null) return rv <= 0.2
  const se = nombre(t.sensitivity)
  return se !== null && se >= 90
}

/** Couleur d'une sensibilité ou d'une spécificité. */
export function teintePourcent(v: number): 'haut' | 'moyen' | 'bas' {
  if (v >= 80) return 'haut'
  if (v >= 60) return 'moyen'
  return 'bas'
}

/* ------------------------------------------------------------------------ */
/* Recherche et tri                                                          */
/* ------------------------------------------------------------------------ */

/** Minuscules sans accents, pour une recherche qui pardonne « epaule ». */
export const normaliser = (s: string | null | undefined) =>
  (s || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

export function correspond(item: TestOrtho | ClusterOrtho, requete: string): boolean {
  const q = normaliser(requete).trim()
  if (!q) return true
  const champs = [item.name, item.description, item.indications, item.interest, item.region]
  if ('tests' in item) champs.push(...item.tests.map((t) => t.name))
  const texte = normaliser(champs.filter(Boolean).join(' '))
  return q.split(/\s+/).every((mot) => texte.includes(mot))
}

export type Tri = 'nom' | 'specificite' | 'sensibilite' | 'rv-positif' | 'rv-negatif'

export const TRIS: { id: Tri; libelle: string }[] = [
  { id: 'nom', libelle: 'Ordre alphabétique' },
  { id: 'rv-positif', libelle: 'Les meilleurs pour confirmer (RV+)' },
  { id: 'rv-negatif', libelle: 'Les meilleurs pour exclure (RV-)' },
  { id: 'specificite', libelle: 'Les plus spécifiques' },
  { id: 'sensibilite', libelle: 'Les plus sensibles' },
]

export function trier<T extends TestOrtho | ClusterOrtho>(items: T[], tri: Tri): T[] {
  const parNom = (a: T, b: T) => a.name.localeCompare(b.name, 'fr')
  // Les valeurs absentes passent en fin de liste, quel que soit le sens.
  const parValeur = (cle: keyof TestOrtho, sens: 1 | -1) => (a: T, b: T) => {
    const va = nombre(a[cle as keyof T])
    const vb = nombre(b[cle as keyof T])
    if (va === null && vb === null) return parNom(a, b)
    if (va === null) return 1
    if (vb === null) return -1
    return (va - vb) * sens || parNom(a, b)
  }
  const copie = [...items]
  switch (tri) {
    case 'specificite':
      return copie.sort(parValeur('specificity', -1))
    case 'sensibilite':
      return copie.sort(parValeur('sensitivity', -1))
    case 'rv-positif':
      return copie.sort(parValeur('rv_positive', -1))
    case 'rv-negatif':
      return copie.sort(parValeur('rv_negative', 1))
    default:
      return copie.sort(parNom)
  }
}

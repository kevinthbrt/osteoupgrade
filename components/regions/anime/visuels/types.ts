/**
 * Les visuels d'une section de chapitre animé (colonne visuels de
 * region_chapter_sections). Chacun s'accroche à un bloc du texte (index du
 * <p>, à partir de 0) : il s'affiche juste après, ou à sa place quand
 * remplace vaut true. jusqua étend le remplacement aux blocs suivants
 * (inclus). Le texte remplacé reste lisible derrière « Lire en texte ».
 */
type Ancre = { paragraphe: number; jusqua?: number; remplace?: boolean; titre?: string }

export type Ton = 'alerte' | 'attention' | 'calme'

/** Deux colonnes ou plus, comparées critère par critère. */
export type VisuelComparatif = Ancre & {
  type: 'comparatif'
  colonnes: string[]
  /** a et b : raccourci pour deux colonnes ; valeurs : une par colonne. */
  lignes: { critere: string; a?: string; b?: string; valeurs?: string[] }[]
  /** Une ligne pleine largeur sous le tableau, pour ce qui vaut pour tous. */
  pied?: string
}

export type VisuelFrise = Ancre & {
  type: 'frise'
  etapes: { titre: string; texte?: string; accent?: boolean; ton?: Ton }[]
}

/** Des cartes à retourner : la question ou le nom devant, l'explication derrière. */
export type VisuelCartes = Ancre & {
  type: 'cartes'
  intro?: string
  cartes: { titre: string; texte: string; emoji?: string }[]
}

/** Des critères à cocher, avec le verdict selon le nombre coché. */
export type VisuelCompteur = Ancre & {
  type: 'compteur'
  intro?: string
  items: { label: string; fort?: boolean }[]
  /** Paliers par nombre minimal de cases cochées ; le plus haut atteint s'affiche. */
  paliers: { min: number; texte: string; ton?: Ton }[]
  /** Verdict quand un item fort est coché, quel que soit le compte. */
  si_fort?: { texte: string; ton?: Ton }
}

export type VisuelEchelleRv = Ancre & {
  type: 'echelle_rv'
  /** Valeurs reprises des fiches de test de la plateforme. */
  tests: { nom: string; rv_pos: number; rv_neg: number; note?: string }[]
  /** Probabilité avant le test au départ, en %. */
  depart?: number
}

export type VisuelFauxPositifs = Ancre & {
  type: 'faux_positifs'
  sensibilite: number
  specificite: number
  reglages: { label: string; prevalence: number }[]
}

export type VisuelCentralisation = Ancre & { type: 'centralisation' }

/**
 * Des barres horizontales pour comparer des chiffres : une valeur par série
 * (deux séries au plus, avec leur légende). echelle 'log' pour les rapports
 * de vraisemblance, où 2 et 10 doivent être aussi loin de 1 que 0,5 et 0,1.
 */
export type VisuelBarres = Ancre & {
  type: 'barres'
  series?: string[]
  /** Ajouté après chaque valeur (« % ») ; prefixe avant (« RV+ »). */
  unite?: string
  prefixe?: string
  echelle?: 'lineaire' | 'log'
  /** Bout de l'axe ; par défaut la plus grande valeur (100 pour des %). */
  max?: number
  reperes?: { valeur: number; label: string }[]
  items: { label: string; valeurs: number[]; texte?: string }[]
}

export type Visuel =
  | VisuelComparatif
  | VisuelFrise
  | VisuelCartes
  | VisuelCompteur
  | VisuelEchelleRv
  | VisuelFauxPositifs
  | VisuelCentralisation
  | VisuelBarres

/** Un visuel sans ancre de paragraphe, pour les fiches mémoire. */
export type VisuelLibre = Visuel extends infer V ? (V extends Visuel ? Omit<V, keyof Ancre> : never) : never

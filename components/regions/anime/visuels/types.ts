/**
 * Les visuels d'une section de chapitre animé (colonne visuels de
 * region_chapter_sections). Chacun s'accroche à un paragraphe du texte
 * (index du <p>, à partir de 0) : il s'affiche juste après, ou à sa place
 * quand remplace vaut true, le paragraphe restant lisible derrière un
 * « Lire en texte ».
 */
type Ancre = { paragraphe: number; remplace?: boolean; titre?: string }

export type VisuelComparatif = Ancre & {
  type: 'comparatif'
  colonnes: [string, string]
  lignes: { critere: string; a: string; b: string }[]
  /** Une ligne pleine largeur sous le tableau, pour ce qui vaut des deux côtés. */
  pied?: string
}

export type VisuelFrise = Ancre & {
  type: 'frise'
  etapes: { titre: string; texte?: string; accent?: boolean }[]
}

export type VisuelEchelleRv = Ancre & { type: 'echelle_rv' }

export type VisuelFauxPositifs = Ancre & {
  type: 'faux_positifs'
  sensibilite: number
  specificite: number
  reglages: { label: string; prevalence: number }[]
}

export type VisuelCentralisation = Ancre & { type: 'centralisation' }

export type Visuel = VisuelComparatif | VisuelFrise | VisuelEchelleRv | VisuelFauxPositifs | VisuelCentralisation

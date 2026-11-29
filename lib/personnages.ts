/**
 * Les personnages des parcours animés et leurs expressions.
 *
 * Chaque expression est une image détourée servie depuis
 * `public/personnages/<personnage>/<expression>.webp`. Une expression inconnue
 * retombe sur l'expression par défaut du personnage : un contenu en base qui
 * cite une expression pas encore dessinée s'affiche quand même.
 *
 * Les rôles sont fixes (voir docs/PARCOURS_ANIMES.md) : le guide porte la
 * méthode, le patient le vécu, les personnages anatomiques les mécanismes.
 */

export type PersonnageId = 'osteo' | 'patient' | 'disque' | 'vertebre' | 'colonne' | 'bassin'

type Fiche = {
  nom: string
  /** Libellé affiché au-dessus de la bulle. */
  role: string
  defaut: string
  expressions: string[]
}

export const PERSONNAGES: Record<PersonnageId, Fiche> = {
  osteo: { nom: 'Votre guide', role: 'Votre guide', defaut: 'sourire', expressions: ['sourire', 'debout'] },
  patient: {
    nom: 'M. Bernard',
    role: 'Le patient',
    defaut: 'neutre',
    expressions: ['neutre', 'douleur', 'raconte', 'reflechit', 'soulage'],
  },
  disque: {
    nom: 'Le disque',
    role: 'Le disque',
    defaut: 'neutre',
    expressions: ['neutre', 'effraye', 'accuse', 'soulage', 'etirement'],
  },
  vertebre: {
    nom: 'La vertèbre',
    role: 'La vertèbre',
    defaut: 'heureux',
    expressions: ['heureux', 'stresse', 'perplexe', 'fier'],
  },
  colonne: { nom: 'La colonne', role: 'La colonne', defaut: 'neutre', expressions: ['neutre'] },
  bassin: {
    nom: 'Le bassin',
    role: 'Le bassin',
    defaut: 'fier',
    expressions: ['fier', 'joie', 'panique', 'perplexe', 'zen'],
  },
}

export function estPersonnage(id: string | null | undefined): id is PersonnageId {
  return Boolean(id && id in PERSONNAGES)
}

export function imagePersonnage(id: PersonnageId, expression?: string | null): string {
  const fiche = PERSONNAGES[id]
  const e = expression && fiche.expressions.includes(expression) ? expression : fiche.defaut
  return `/personnages/${id}/${e}.webp`
}

/** Les animations ponctuelles qu'un personnage peut jouer avant de revenir au repos. */
export type AnimationPersonnage = 'apparait' | 'saute' | 'tremble'

/**
 * Vers où regarde le personnage sur son image, vu de l'écran. Une image absente
 * de la liste regarde de face. Le lecteur retourne l'image en miroir quand le
 * personnage doit regarder de l'autre côté, pour que deux personnages en scène
 * se fassent face. À renseigner pour chaque nouvelle image orientée.
 */
export const REGARDS: Record<string, 'gauche' | 'droite'> = {
  'osteo/sourire': 'gauche',
  'patient/douleur': 'droite',
}

export function regardPersonnage(id: PersonnageId, expression?: string | null): 'gauche' | 'droite' | 'face' {
  const fiche = PERSONNAGES[id]
  const e = expression && fiche.expressions.includes(expression) ? expression : fiche.defaut
  return REGARDS[`${id}/${e}`] || 'face'
}

/** Les petites icônes qui surgissent au-dessus d'un personnage. */
export type Emotion = 'exclamation' | 'question' | 'sueur' | 'etoiles' | 'eclair' | 'aucune'

/**
 * L'émotion jouée par défaut avec une image. Les images tirées des premières
 * planches portent déjà leurs signes dessinés (gouttes, points
 * d'interrogation, étincelles) : elles ne figurent pas ici, pour éviter le
 * doublon. Les nouvelles images sont générées sans ces signes, et le site les
 * anime lui-même. Le contenu peut remplacer l'émotion (champ `emotion`), ou la
 * retirer avec « aucune ».
 */
const EMOTIONS_PAR_DEFAUT: Record<string, Emotion> = {
  'patient/douleur': 'eclair',
  'patient/reflechit': 'question',
  'patient/soulage': 'etoiles',
}

export function emotionPar(id: string, expression?: string | null): Emotion {
  if (!estPersonnage(id)) return 'aucune'
  const fiche = PERSONNAGES[id]
  const e = expression && fiche.expressions.includes(expression) ? expression : fiche.defaut
  return EMOTIONS_PAR_DEFAUT[`${id}/${e}`] || 'aucune'
}

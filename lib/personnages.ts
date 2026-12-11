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

export type PersonnageId =
  | 'osteo' | 'dupont' | 'thomas' | 'martin' | 'lea' | 'sophie' | 'lefevre' | 'scientifique' | 'disque' | 'vertebre' | 'colonne' | 'bassin'
  | 'roux' | 'benali' | 'camille' | 'colin' | 'vasseur' | 'diallo' | 'cervicale'

type Fiche = {
  nom: string
  /** Libellé affiché au-dessus de la bulle. */
  role: string
  defaut: string
  expressions: string[]
}

export const PERSONNAGES: Record<PersonnageId, Fiche> = {
  osteo: { nom: 'Votre guide', role: 'Votre guide', defaut: 'sourire', expressions: ['sourire', 'debout', 'attention', 'urgences'] },
  dupont: {
    nom: 'M. Dupont',
    role: 'M. Dupont',
    defaut: 'neutre',
    expressions: ['neutre', 'douleur', 'raconte', 'reflechit', 'soulage', 'inquiet', 'caddie'],
  },
  // Thomas, 29 ans : le patient jeune (lombalgie inflammatoire).
  thomas: {
    nom: 'Thomas',
    role: 'Thomas',
    defaut: 'neutre',
    expressions: ['neutre', 'raconte', 'douleur', 'reflechit', 'soulage', 'inquiet', 'nuit'],
  },
  // Léa, 15 ans : la gymnaste, fille de Mme Martin (spondylolyse, enfant et
  // adolescent, sportif).
  lea: {
    nom: 'Léa',
    role: 'Léa',
    defaut: 'neutre',
    expressions: ['neutre', 'raconte', 'douleur', 'reflechit', 'soulage', 'inquiet', 'cambre'],
  },
  // Sophie, 32 ans, enceinte de sept mois : grossesse et post-partum.
  sophie: {
    nom: 'Sophie',
    role: 'Sophie',
    defaut: 'neutre',
    expressions: ['neutre', 'raconte', 'douleur', 'reflechit', 'soulage', 'inquiet', 'fortin'],
  },
  // Mme Martin, 45 ans : la patiente des drapeaux jaunes, et les patientes de
  // moins de 50 ans du simulateur.
  martin: {
    nom: 'Mme Martin',
    role: 'Mme Martin',
    defaut: 'neutre',
    expressions: ['neutre', 'raconte', 'douleur', 'reflechit', 'soulage', 'inquiet'],
  },
  // Mme Lefèvre, 78 ans : la patiente âgée (ostéoporose, sujet âgé, et les
  // patientes de 50 ans et plus du simulateur).
  lefevre: {
    nom: 'Mme Lefèvre',
    role: 'Mme Lefèvre',
    defaut: 'neutre',
    expressions: ['neutre', 'raconte', 'douleur', 'reflechit', 'soulage', 'inquiet', 'sac'],
  },
  scientifique: {
    nom: 'Le scientifique',
    role: 'Le scientifique',
    defaut: 'presente',
    expressions: ['presente'],
  },
  disque: {
    nom: 'Le disque',
    role: 'Le disque',
    defaut: 'neutre',
    expressions: ['neutre', 'effraye', 'accuse', 'soulage', 'etirement', 'hernie', 'extension'],
  },
  vertebre: {
    nom: 'La vertèbre',
    role: 'La vertèbre',
    defaut: 'heureux',
    expressions: ['heureux', 'stresse', 'perplexe', 'fier', 'extension'],
  },
  colonne: { nom: 'La colonne', role: 'La colonne', defaut: 'neutre', expressions: ['neutre'] },
  bassin: {
    nom: 'Le bassin',
    role: 'Le bassin',
    defaut: 'fier',
    expressions: ['fier', 'joie', 'panique', 'perplexe', 'zen'],
  },
  // Parcours cervical (docs/PARCOURS_CERVICAL.md, « Les personnages »).
  // Mme Roux, 38 ans, graphiste : céphalée cervicogénique, travail sur écran.
  roux: { nom: 'Mme Roux', role: 'Mme Roux', defaut: 'neutre', expressions: ['neutre', 'raconte', 'douleur', 'reflechit', 'soulage', 'inquiet', 'cephalee', 'ecran'] },
  // M. Benali, 46 ans, plombier : radiculopathie cervicale.
  benali: { nom: 'M. Benali', role: 'M. Benali', defaut: 'neutre', expressions: ['neutre', 'raconte', 'douleur', 'reflechit', 'soulage', 'inquiet', 'bras', 'main-sur-tete'] },
  // Camille, 27 ans, commerciale : coup du lapin.
  camille: { nom: 'Camille', role: 'Camille', defaut: 'neutre', expressions: ['neutre', 'raconte', 'douleur', 'reflechit', 'soulage', 'inquiet', 'raide'] },
  // Mme Colin, 76 ans : vertiges, chutes, fracture du sujet âgé.
  colin: { nom: 'Mme Colin', role: 'Mme Colin', defaut: 'neutre', expressions: ['neutre', 'raconte', 'douleur', 'reflechit', 'soulage', 'inquiet', 'vertige'] },
  // M. Vasseur, 64 ans : mains maladroites, myélopathie.
  vasseur: { nom: 'M. Vasseur', role: 'M. Vasseur', defaut: 'neutre', expressions: ['neutre', 'raconte', 'douleur', 'reflechit', 'soulage', 'inquiet', 'boutons'] },
  // M. Diallo, 31 ans, infirmier de nuit et rugbyman amateur : torticolis, épaule, sport.
  diallo: { nom: 'M. Diallo', role: 'M. Diallo', defaut: 'neutre', expressions: ['neutre', 'raconte', 'douleur', 'reflechit', 'soulage', 'inquiet', 'bras-ballant', 'pret'] },
  cervicale: {
    nom: 'La vertèbre cervicale',
    role: 'La vertèbre cervicale',
    defaut: 'neutre',
    expressions: ['neutre', 'inquiet', 'perplexe', 'fier'],
  },
}

/**
 * Anciens identifiants, encore acceptés pour ne pas casser un contenu déjà en
 * base : « patient » désignait M. Dupont avant l'arrivée d'autres patients.
 */
const ALIAS: Record<string, PersonnageId> = { patient: 'dupont' }

/** L'identifiant officiel d'un personnage, ou null s'il est inconnu. */
export function canonique(id: string | null | undefined): PersonnageId | null {
  if (!id) return null
  if (id in PERSONNAGES) return id as PersonnageId
  return ALIAS[id] ?? null
}

export function estPersonnage(id: string | null | undefined): boolean {
  return canonique(id) !== null
}

export function imagePersonnage(id: string, expression?: string | null): string {
  const cle = canonique(id) ?? 'osteo'
  const fiche = PERSONNAGES[cle]
  const e = expression && fiche.expressions.includes(expression) ? expression : fiche.defaut
  return `/personnages/${cle}/${e}.webp`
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
  'disque/hernie': 'droite',
  'osteo/sourire': 'droite',
  'osteo/debout': 'gauche',
  'osteo/urgences': 'droite',
  'dupont/caddie': 'droite',
  'disque/extension': 'droite',
  'lea/cambre': 'gauche',
  'lefevre/sac': 'droite',
  'sophie/fortin': 'droite',
  'thomas/nuit': 'droite',
  'vertebre/extension': 'droite',
  'dupont/douleur': 'droite',
  'dupont/inquiet': 'droite',
  'thomas/douleur': 'droite',
  'lefevre/douleur': 'droite',
  'martin/douleur': 'droite',
  'lea/douleur': 'droite',
  'sophie/neutre': 'droite',
  'sophie/raconte': 'droite',
  'sophie/douleur': 'droite',
  'sophie/reflechit': 'droite',
  'sophie/soulage': 'droite',
  'sophie/inquiet': 'droite',
  'scientifique/presente': 'gauche',
  'roux/ecran': 'droite',
  'roux/inquiet': 'droite',
  'benali/inquiet': 'droite',
  'benali/main-sur-tete': 'droite',
  'camille/inquiet': 'droite',
  'camille/raide': 'droite',
  'colin/inquiet': 'droite',
  'colin/vertige': 'droite',
  'cervicale/inquiet': 'droite',
  'cervicale/fier': 'gauche',
}

export function regardPersonnage(id: string, expression?: string | null): 'gauche' | 'droite' | 'face' {
  const cle = canonique(id)
  if (!cle) return 'face'
  const fiche = PERSONNAGES[cle]
  const e = expression && fiche.expressions.includes(expression) ? expression : fiche.defaut
  return REGARDS[`${cle}/${e}`] || 'face'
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
  'dupont/douleur': 'eclair',
  'dupont/inquiet': 'sueur',
  'dupont/reflechit': 'question',
  'dupont/soulage': 'etoiles',
  'thomas/douleur': 'eclair',
  'thomas/inquiet': 'sueur',
  'thomas/reflechit': 'question',
  'thomas/soulage': 'etoiles',
  'lefevre/douleur': 'eclair',
  'lefevre/inquiet': 'sueur',
  'lefevre/reflechit': 'question',
  'lefevre/soulage': 'etoiles',
  'martin/douleur': 'eclair',
  'martin/inquiet': 'sueur',
  'martin/reflechit': 'question',
  'martin/soulage': 'etoiles',
  'lea/douleur': 'eclair',
  'lea/inquiet': 'sueur',
  'lea/reflechit': 'question',
  'lea/soulage': 'etoiles',
  'sophie/douleur': 'eclair',
  'sophie/inquiet': 'sueur',
  'sophie/reflechit': 'question',
  'sophie/soulage': 'etoiles',
  'disque/effraye': 'sueur',
  'disque/accuse': 'sueur',
  'disque/soulage': 'etoiles',
  'vertebre/stresse': 'sueur',
  'vertebre/perplexe': 'question',
  'vertebre/heureux': 'etoiles',
  'bassin/panique': 'exclamation',
  'bassin/perplexe': 'question',
  'bassin/joie': 'etoiles',
  'roux/douleur': 'eclair',
  'roux/inquiet': 'sueur',
  'roux/reflechit': 'question',
  'roux/soulage': 'etoiles',
  'benali/douleur': 'eclair',
  'benali/inquiet': 'sueur',
  'benali/reflechit': 'question',
  'benali/soulage': 'etoiles',
  'camille/douleur': 'eclair',
  'camille/inquiet': 'sueur',
  'camille/reflechit': 'question',
  'camille/soulage': 'etoiles',
  'colin/douleur': 'eclair',
  'colin/inquiet': 'sueur',
  'colin/reflechit': 'question',
  'colin/soulage': 'etoiles',
  'vasseur/douleur': 'eclair',
  'vasseur/inquiet': 'sueur',
  'vasseur/reflechit': 'question',
  'vasseur/soulage': 'etoiles',
  'diallo/douleur': 'eclair',
  'diallo/inquiet': 'sueur',
  'diallo/reflechit': 'question',
  'diallo/soulage': 'etoiles',
  'diallo/bras-ballant': 'eclair',
  'roux/cephalee': 'eclair',
  'benali/bras': 'eclair',
  'colin/vertige': 'etoiles',
  'vasseur/boutons': 'question',
  'cervicale/inquiet': 'sueur',
  'cervicale/perplexe': 'question',
  'cervicale/fier': 'etoiles',
}

export function emotionPar(id: string, expression?: string | null): Emotion {
  const cle = canonique(id)
  if (!cle) return 'aucune'
  const fiche = PERSONNAGES[cle]
  const e = expression && fiche.expressions.includes(expression) ? expression : fiche.defaut
  return EMOTIONS_PAR_DEFAUT[`${cle}/${e}`] || 'aucune'
}

/**
 * Simulateur de consultation : catalogue des questions et des examens.
 *
 * Le simulateur ne fait appel à aucun modèle. Une question posée ou un examen
 * réalisé donne toujours la même réponse : celle que le cas a écrite pour ce
 * code, ou à défaut la réponse ordinaire du catalogue ci-dessous. C'est ce qui
 * rend la consultation reproductible et la correction exacte.
 *
 * La réponse ordinaire appartient au catalogue, pas au cas. Un cas ne décrit
 * donc que ce qu'il a de particulier, ce qui le garde lisible et évite qu'un
 * oubli produise une réponse invraisemblable.
 */

export type ExamGroup =
  | 'Dépistage'
  | 'Mobilité'
  | 'Neurologique'
  | 'Neurodynamique'
  | 'Bassin et sacro-iliaque'
  | 'Palpation'
  | 'Hanche'
  | 'Général et vasculaire'
  | 'Imagerie'

export type Exam = {
  code: string
  label: string
  group: ExamGroup
  /** Ce que trouve le praticien quand le cas ne dit rien de particulier. */
  normal: string
}

export const EXAMS: Exam[] = [
  // --- Dépistage -----------------------------------------------------------
  {
    code: 'drapeaux_rouges',
    label: 'Questionnaire dirigé de drapeaux rouges',
    group: 'Dépistage',
    normal:
      'Pas de perte de poids, pas de fièvre, pas d’antécédent de cancer, pas de traumatisme, pas de corticothérapie prolongée, pas de douleur nocturne non mécanique.',
  },
  {
    code: 'perine',
    label: 'Dépistage de queue de cheval (mictions, selles, périnée)',
    group: 'Dépistage',
    normal:
      'Mictions et selles inchangées, pas d’anesthésie en selle, sensibilité périnéale décrite comme normale.',
  },
  {
    code: 'rythme_inflammatoire',
    label: 'Critères ASAS de rachialgie inflammatoire',
    group: 'Dépistage',
    normal:
      'Un seul critère retrouvé : la douleur s’améliore avec l’activité. Pas de réveil de seconde partie de nuit, pas de dérouillage prolongé.',
  },
  {
    code: 'start_back',
    label: 'STarT Back',
    group: 'Dépistage',
    normal: 'Score total 3 sur 9, sous-score psychosocial 1 sur 5 : risque faible.',
  },
  {
    code: 'dn4',
    label: 'DN4',
    group: 'Dépistage',
    normal: 'Score 1 sur 10 : douleur neuropathique peu probable.',
  },
  {
    code: 'sensibilisation_centrale',
    label: 'Recherche d’hypersensibilité (allodynie, post-sensations)',
    group: 'Dépistage',
    normal:
      'Pas d’allodynie au frottement, pas de post-sensation après la palpation, sensibilité à la pression comparable des deux côtés.',
  },

  // --- Mobilité ------------------------------------------------------------
  {
    code: 'mobilite_active',
    label: 'Mobilités actives lombaires',
    group: 'Mobilité',
    normal:
      'Amplitudes globalement conservées, douleur reproduite en fin d’amplitude de flexion, sans irradiation.',
  },
  {
    code: 'repetes_extension',
    label: 'Mouvements répétés en extension',
    group: 'Mobilité',
    normal:
      'Dix répétitions : pas de modification de la topographie de la douleur, intensité inchangée après l’épreuve.',
  },
  {
    code: 'repetes_flexion',
    label: 'Mouvements répétés en flexion',
    group: 'Mobilité',
    normal:
      'Dix répétitions : pas de modification de la topographie de la douleur, intensité inchangée après l’épreuve.',
  },
  {
    code: 'mouvements_aberrants',
    label: 'Recherche de mouvements aberrants',
    group: 'Mobilité',
    normal:
      'Retour de flexion régulier, pas d’arc douloureux, pas d’appui des mains sur les cuisses, pas de phénomène d’instabilité.',
  },
  {
    code: 'schober',
    label: 'Schober et ampliation thoracique',
    group: 'Mobilité',
    normal: 'Schober à 5 cm, ampliation thoracique à 5 cm : dans les normes.',
  },

  // --- Neurologique --------------------------------------------------------
  {
    code: 'neuro_force',
    label: 'Testing moteur des myotomes L2 à S1',
    group: 'Neurologique',
    normal: 'Force cotée à 5 sur 5 sur tous les myotomes testés, de façon symétrique.',
  },
  {
    code: 'neuro_reflexes',
    label: 'Réflexes rotulien et achilléen',
    group: 'Neurologique',
    normal: 'Réflexes présents et symétriques.',
  },
  {
    code: 'neuro_sensibilite',
    label: 'Sensibilité des dermatomes',
    group: 'Neurologique',
    normal: 'Sensibilité tactile et piquée conservée et symétrique sur tous les dermatomes.',
  },

  // --- Neurodynamique ------------------------------------------------------
  {
    code: 'slr',
    label: 'Élévation de jambe tendue (SLR)',
    group: 'Neurodynamique',
    normal:
      'Négatif des deux côtés : amplitude au-delà de 70 degrés, seule une tension postérieure de cuisse est ressentie, non concordante.',
  },
  {
    code: 'slump',
    label: 'Slump test',
    group: 'Neurodynamique',
    normal: 'Négatif : pas de reproduction de la douleur habituelle, pas de réponse à la remise en extension cervicale.',
  },
  {
    code: 'femoral',
    label: 'Mise en tension fémorale (procubitus)',
    group: 'Neurodynamique',
    normal: 'Négatif : pas de reproduction de douleur de la face antérieure de cuisse.',
  },
  {
    code: 'pit',
    label: 'Test d’instabilité en procubitus',
    group: 'Bassin et sacro-iliaque',
    normal: 'Négatif : la douleur à la pression ne disparaît pas lors du soulèvement actif des jambes.',
  },

  // --- Bassin et sacro-iliaque --------------------------------------------
  {
    code: 'cluster_laslett',
    label: 'Cluster de Laslett (5 tests de provocation sacro-iliaque)',
    group: 'Bassin et sacro-iliaque',
    normal: 'Aucun des cinq tests ne reproduit la douleur habituelle.',
  },
  {
    code: 'aslr',
    label: 'Active Straight Leg Raise, avec et sans compression pelvienne',
    group: 'Bassin et sacro-iliaque',
    normal: 'Soulèvement symétrique et sans effort perçu, la compression pelvienne ne change rien.',
  },

  // --- Palpation -----------------------------------------------------------
  {
    code: 'palpation_epineuses',
    label: 'Palpation et percussion des épineuses',
    group: 'Palpation',
    normal: 'Sensibilité diffuse des masses paravertébrales basses, pas de point exquis sur une épineuse, percussion indolore.',
  },
  {
    code: 'palper_rouler',
    label: 'Palper-rouler de la charnière thoraco-lombaire et de la crête',
    group: 'Palpation',
    normal: 'Épaisseur et sensibilité du pli comparables des deux côtés.',
  },
  {
    code: 'articulaires_tl',
    label: 'Pression des articulaires postérieures T12 à L1',
    group: 'Palpation',
    normal: 'Pression non douloureuse, symétrique.',
  },
  {
    code: 'point_cluneal',
    label: 'Recherche du point clunéal sur la crête iliaque',
    group: 'Palpation',
    normal: 'Pas de point exquis retrouvé le long de la crête.',
  },
  {
    code: 'pa_segmentaires',
    label: 'Pressions postéro-antérieures segmentaires',
    group: 'Palpation',
    normal: 'Mobilité segmentaire homogène, sensibilité modérée sans étage franchement plus douloureux.',
  },

  // --- Hanche --------------------------------------------------------------
  {
    code: 'hanche_amplitudes',
    label: 'Amplitudes de hanche, dont rotation interne',
    group: 'Hanche',
    normal: 'Rotation interne à 40 degrés des deux côtés, amplitudes complètes et indolores.',
  },
  {
    code: 'faber_fadir',
    label: 'FABER et FADIR',
    group: 'Hanche',
    normal: 'Les deux négatifs et symétriques.',
  },

  // --- Général et vasculaire ----------------------------------------------
  {
    code: 'marche',
    label: 'Épreuve de marche chronométrée',
    group: 'Général et vasculaire',
    normal: 'Dix minutes de marche sans majoration ni apparition de symptôme de membre inférieur.',
  },
  {
    code: 'pouls',
    label: 'Pouls périphériques et palpation abdominale',
    group: 'Général et vasculaire',
    normal: 'Pouls fémoraux, poplités et pédieux présents et symétriques, abdomen souple, pas de masse battante.',
  },
  {
    code: 'constantes',
    label: 'Température, tension, aspect général',
    group: 'Général et vasculaire',
    normal: 'Apyrétique, tension dans les normes, bon état général.',
  },

  // --- Imagerie ------------------------------------------------------------
  {
    code: 'imagerie',
    label: 'Demander une imagerie',
    group: 'Imagerie',
    normal:
      'Aucune imagerie disponible, et aucun élément de ce tableau n’en constitue une indication à ce stade.',
  },
]

export const EXAM_GROUPS: ExamGroup[] = [
  'Dépistage',
  'Mobilité',
  'Neurologique',
  'Neurodynamique',
  'Bassin et sacro-iliaque',
  'Palpation',
  'Hanche',
  'Général et vasculaire',
  'Imagerie',
]

export const EXAM_BY_CODE: Record<string, Exam> = Object.fromEntries(
  EXAMS.map((exam) => [exam.code, exam])
)

// --- Anamnèse ---------------------------------------------------------------

export type ThemeQuestion = 'Histoire' | 'Douleur' | 'Drapeaux rouges' | 'Antécédents' | 'Vie et vécu'

/** Ce que le visage du patient montre pendant qu'il répond. */
export type ExpressionReponse = 'raconte' | 'douleur' | 'reflechit' | 'inquiet'

export type Question = {
  code: string
  theme: ThemeQuestion
  /** La question telle que le praticien la pose. */
  label: string
  expression: ExpressionReponse
  /**
   * Ce que répond un patient quand le cas ne dit rien de particulier. Absente
   * pour les questions dont la réponse appartient forcément au cas.
   */
  normal?: string
}

export const QUESTIONS: Question[] = [
  // --- Histoire -------------------------------------------------------------
  { code: 'q_debut', theme: 'Histoire', label: 'Comment est-ce que cela a commencé ?', expression: 'raconte' },
  { code: 'q_duree', theme: 'Histoire', label: 'Depuis combien de temps, et comment cela évolue-t-il ?', expression: 'raconte' },
  { code: 'q_episodes', theme: 'Histoire', label: 'Avez-vous déjà eu des épisodes semblables ?', expression: 'reflechit', normal: 'Non, pas comme ça.' },
  { code: 'q_entre_crises', theme: 'Histoire', label: 'Entre deux épisodes, comment vous sentez-vous ?', expression: 'reflechit', normal: 'Rien de particulier.' },
  { code: 'q_deja', theme: 'Histoire', label: 'Qu’avez-vous déjà essayé, et avec quel résultat ?', expression: 'raconte', normal: 'Pas grand-chose, j’attendais que ça passe.' },

  // --- Douleur ----------------------------------------------------------------
  { code: 'q_ou', theme: 'Douleur', label: 'Où avez-vous mal, exactement ?', expression: 'douleur' },
  { code: 'q_jambe', theme: 'Douleur', label: 'La douleur descend-elle dans une jambe ? Jusqu’où ?', expression: 'douleur', normal: 'Non, ça reste dans le dos.' },
  { code: 'q_fourmis', theme: 'Douleur', label: 'Avez-vous des fourmillements ou des zones engourdies ?', expression: 'reflechit', normal: 'Non, pas de fourmillements, rien d’engourdi.' },
  { code: 'q_intensite', theme: 'Douleur', label: 'Sur 10, combien ?', expression: 'douleur' },
  { code: 'q_comment', theme: 'Douleur', label: 'À quoi ressemble la douleur ?', expression: 'douleur', normal: 'Ça tire, ça serre, surtout quand je bouge.' },
  { code: 'q_aggrave', theme: 'Douleur', label: 'Qu’est-ce qui déclenche ou aggrave la douleur ?', expression: 'douleur' },
  { code: 'q_soulage', theme: 'Douleur', label: 'Qu’est-ce qui la soulage ?', expression: 'raconte' },
  { code: 'q_nuit', theme: 'Douleur', label: 'Et la nuit ?', expression: 'reflechit', normal: 'La nuit, je dors à peu près normalement.' },
  { code: 'q_matin', theme: 'Douleur', label: 'Comment êtes-vous le matin, au réveil ?', expression: 'reflechit', normal: 'Un peu raide au réveil, ça se dérouille en quelques minutes.' },
  { code: 'q_marche', theme: 'Douleur', label: 'Combien de temps pouvez-vous marcher ? Et comment cela cède-t-il ?', expression: 'raconte', normal: 'Je marche sans problème, sans limite.' },
  { code: 'q_toux', theme: 'Douleur', label: 'La toux ou l’éternuement réveillent-ils la douleur ?', expression: 'reflechit', normal: 'Non, pas spécialement.' },

  // --- Drapeaux rouges ----------------------------------------------------------
  { code: 'q_general', theme: 'Drapeaux rouges', label: 'Fièvre, sueurs, perte de poids, fatigue inhabituelle ?', expression: 'reflechit', normal: 'Non, ni fièvre, ni sueurs, ni perte de poids. À part le dos, je me sens bien.' },
  { code: 'q_cancer', theme: 'Drapeaux rouges', label: 'Avez-vous déjà eu un cancer ?', expression: 'reflechit', normal: 'Non, jamais.' },
  { code: 'q_trauma', theme: 'Drapeaux rouges', label: 'Une chute, un choc ?', expression: 'reflechit', normal: 'Non, pas de chute ni de choc.' },
  { code: 'q_urines', theme: 'Drapeaux rouges', label: 'Pour uriner ou aller à la selle, quelque chose a-t-il changé ?', expression: 'reflechit', normal: 'Non, rien n’a changé de ce côté-là.' },
  { code: 'q_selle', theme: 'Drapeaux rouges', label: 'Une sensation d’engourdissement entre les cuisses ou autour de l’anus ?', expression: 'reflechit', normal: 'Non, rien de tel.' },
  { code: 'q_faiblesse', theme: 'Drapeaux rouges', label: 'Une faiblesse dans une jambe, un pied qui accroche ?', expression: 'reflechit', normal: 'Non, je n’ai pas remarqué de faiblesse.' },
  { code: 'q_traitements', theme: 'Drapeaux rouges', label: 'Quels médicaments prenez-vous ?', expression: 'reflechit', normal: 'Je ne prends aucun traitement régulier.' },
  { code: 'q_autres', theme: 'Drapeaux rouges', label: 'Des problèmes aux yeux, à la peau, aux intestins, aux talons ?', expression: 'reflechit', normal: 'Non, rien de tout ça.' },
  { code: 'q_ventre', theme: 'Drapeaux rouges', label: 'Des nausées, des douleurs de ventre, un lien avec les repas ?', expression: 'reflechit', normal: 'Non, le ventre va bien.' },

  // --- Antécédents ----------------------------------------------------------------
  { code: 'q_antecedents', theme: 'Antécédents', label: 'Quels sont vos antécédents médicaux ?', expression: 'reflechit', normal: 'Rien de particulier.' },
  { code: 'q_famille', theme: 'Antécédents', label: 'Y a-t-il des maladies dans votre famille ?', expression: 'reflechit', normal: 'Rien que je sache.' },
  { code: 'q_examens', theme: 'Antécédents', label: 'Avez-vous fait des examens, une imagerie ?', expression: 'raconte', normal: 'Non, aucun examen.' },

  // --- Vie et vécu ------------------------------------------------------------------
  { code: 'q_travail', theme: 'Vie et vécu', label: 'Quel est votre travail, et comment cela se passe-t-il ?', expression: 'raconte' },
  { code: 'q_activite', theme: 'Vie et vécu', label: 'Quelle activité physique faites-vous ?', expression: 'raconte', normal: 'Rien de régulier en ce moment.' },
  { code: 'q_pense', theme: 'Vie et vécu', label: 'Qu’est-ce que vous pensez avoir ?', expression: 'inquiet' },
  { code: 'q_peur', theme: 'Vie et vécu', label: 'Qu’est-ce qui vous inquiète ?', expression: 'inquiet', normal: 'Pas spécialement. Je voudrais juste que ça passe.' },
  { code: 'q_peur_mouvement', theme: 'Vie et vécu', label: 'Y a-t-il des mouvements que vous évitez ?', expression: 'inquiet', normal: 'Non, j’essaie de bouger normalement.' },
  { code: 'q_moral', theme: 'Vie et vécu', label: 'Comment vont le moral, le sommeil, la fatigue ?', expression: 'reflechit', normal: 'Ça va. Je dors bien, le moral est bon.' },
  { code: 'q_attente', theme: 'Vie et vécu', label: 'Qu’attendez-vous de cette consultation ?', expression: 'raconte' },
]

export const THEMES_QUESTIONS: ThemeQuestion[] = ['Histoire', 'Douleur', 'Drapeaux rouges', 'Antécédents', 'Vie et vécu']

export const QUESTION_BY_CODE: Record<string, Question> = Object.fromEntries(
  QUESTIONS.map((question) => [question.code, question])
)

// --- Conclusion et correction ---------------------------------------------------

/**
 * Les axes de la conclusion, dans l'ordre où le praticien les pose. Ce sont
 * ceux de l'arbre de décision du parcours : les options de chaque axe sont lues
 * dans l'arbre, pas recopiées ici.
 */
export type AxeConclusion = 'securite' | 'mecanisme' | 'profil' | 'intention' | 'risque' | 'tableau'

export const AXES_CONCLUSION: AxeConclusion[] = ['securite', 'mecanisme', 'profil', 'intention', 'risque', 'tableau']

/** Option « aucun tableau particulier » de l'axe Affiner, absente de l'arbre. */
export const AUCUN_TABLEAU = 'aucun'

export type OptionConclusion = { cle: string; titre: string; ton?: 'urgence' | 'orienter' | 'traiter' }

export type ChoixConclusion = {
  securite: string
  mecanisme?: string
  profil?: string
  intention?: string[]
  risque?: string
  tableau?: string
}

export type SimulationExam = { code: string; libelle: string; resultat: string }

export type SimulationTurn = { role: 'praticien' | 'patient'; texte: string; code?: string }

export type VerdictAxe = {
  axe: AxeConclusion
  titre: string
  chapitre?: string
  juste: boolean
  choisi: OptionConclusion[]
  attendu: OptionConclusion[]
  /** Pour la première intention : ce qu'il ne fallait pas proposer. */
  exclu?: OptionConclusion[]
  explication: string | null
}

export type SimulationVerdict = {
  version: 2
  tableau: string
  /** La sortie de l'axe 1 est juste : la décision qui protège le patient. */
  securiteJuste: boolean
  /** Une urgence attendue et manquée : l'erreur la plus grave. */
  urgenceManquee: boolean
  axes: VerdictAxe[]
  justes: number
  total: number
  questionsManquees: { code: string; libelle: string }[]
  examensManques: { code: string; libelle: string }[]
  elements: string[]
  piege: string | null
  enseignement: string | null
}

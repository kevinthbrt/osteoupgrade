/**
 * Correction du simulateur de consultation : fonctions pures, sans base ni
 * réseau, pour être testées sur les cas réels.
 *
 * Les options de la conclusion sont lues dans l'arbre de décision du parcours
 * (payload.grille), la correction dans le cas (expected.axes). Aucune de ces
 * listes n'est recopiée ici.
 */
import type { GrillePayload } from '@/lib/region-modules'
import {
  AUCUN_TABLEAU,
  AXES_CONCLUSION,
  EXAM_BY_CODE,
  QUESTION_BY_CODE,
  type AxeConclusion,
  type ChoixConclusion,
  type OptionConclusion,
  type SimulationVerdict,
  type VerdictAxe,
} from '@/lib/region-simulation'

export type OptionsConclusion = Record<AxeConclusion, OptionConclusion[]>
export type AxeMeta = { cle: AxeConclusion; titre: string; question: string; chapitre: string | null }

type AxeAttendu = string[] | { requis: string[]; exclus: string[] } | null

/**
 * Les options de chaque axe sont les issues de l'arbre : un constat (une
 * ligne de la conclusion) ou une sortie anticipée. L'ordre est celui du
 * parcours de l'arbre depuis sa racine, pour qu'un même axe se lise toujours
 * dans le même ordre que dans le chapitre.
 */
export function optionsDeLaGrille(grille: GrillePayload): { options: OptionsConclusion; axes: AxeMeta[] } {
  const ordre: string[] = []
  const vus = new Set<string>()
  const file = [grille.racine]
  while (file.length) {
    const cle = file.shift() as string
    if (vus.has(cle) || !grille.noeuds[cle]) continue
    vus.add(cle)
    ordre.push(cle)
    const noeud: any = grille.noeuds[cle]
    if (noeud.type === 'question') noeud.options.forEach((o: any) => file.push(o.vers))
    if (noeud.type === 'constat' && noeud.suite) file.push(noeud.suite)
  }

  const options = Object.fromEntries(AXES_CONCLUSION.map((axe) => [axe, [] as OptionConclusion[]])) as OptionsConclusion
  for (const cle of ordre) {
    const noeud: any = grille.noeuds[cle]
    if ((noeud.type !== 'constat' && noeud.type !== 'conclusion') || !(noeud.axe in options)) continue
    options[noeud.axe as AxeConclusion].push({ cle, titre: noeud.titre, ...(noeud.ton ? { ton: noeud.ton } : {}) })
  }
  options.tableau.push({ cle: AUCUN_TABLEAU, titre: 'Aucun tableau particulier' })

  const axes = AXES_CONCLUSION.map((cle) => {
    const axe = grille.axes.find((a) => a.cle === cle)
    return { cle, titre: axe?.titre || cle, question: axe?.question || '', chapitre: axe?.chapitre || null }
  })
  return { options, axes }
}

/** Nettoie la conclusion envoyée : seules les clés connues de l'arbre passent. */
export function lireChoix(brut: any, options: OptionsConclusion): ChoixConclusion | null {
  const valide = (axe: AxeConclusion, cle: any) =>
    typeof cle === 'string' && options[axe].some((o) => o.cle === cle) ? cle : undefined

  const securite = valide('securite', brut?.securite)
  if (!securite) return null
  return {
    securite,
    mecanisme: valide('mecanisme', brut?.mecanisme),
    profil: valide('profil', brut?.profil),
    intention: Array.isArray(brut?.intention)
      ? Array.from(new Set(brut.intention.map((c: any) => valide('intention', c)).filter(Boolean) as string[]))
      : [],
    risque: valide('risque', brut?.risque),
    tableau: valide('tableau', brut?.tableau),
  }
}

type CasACorriger = { label: string; expected: any; debrief: string | null }

/**
 * Corrige la conclusion axe par axe. Une sortie anticipée (urgence,
 * réorientation) clôt la conclusion : les autres axes n'ont d'objet que si le
 * patient relève de nous. Le praticien qui sort à tort ne les a pas posés :
 * ils restent comptés, sans réponse.
 */
export function corriger({
  cas,
  choix,
  options,
  axes,
  questionsPosees,
  examensFaits,
}: {
  cas: CasACorriger
  choix: ChoixConclusion
  options: OptionsConclusion
  axes: AxeMeta[]
  questionsPosees: string[]
  examensFaits: string[]
}): SimulationVerdict {
  const attendus: Partial<Record<AxeConclusion, AxeAttendu>> = cas.expected?.axes || {}
  const explications: Record<string, string> = cas.expected?.explications || {}
  const option = (axe: AxeConclusion, cle: string): OptionConclusion =>
    options[axe].find((o) => o.cle === cle) || { cle, titre: cle }

  const releveAttendu = ((attendus.securite as string[]) || [])[0] === 'releve'
  // Les axes 2 à 4 n'ont été posés que si le praticien a gardé le patient.
  const pose = choix.securite === 'releve'

  const verdictAxes: VerdictAxe[] = []
  for (const axe of AXES_CONCLUSION) {
    const attendu = attendus[axe]
    if (axe !== 'securite' && (!releveAttendu || attendu == null)) continue

    const meta = axes.find((a) => a.cle === axe)
    const base = {
      axe,
      titre: meta?.titre || axe,
      chapitre: meta?.chapitre || undefined,
      explication: explications[axe] || null,
    }

    if (axe === 'intention') {
      const { requis = [], exclus = [] } = attendu as { requis: string[]; exclus: string[] }
      const choisis = pose && choix.profil === 'profil_modulation' ? choix.intention || [] : []
      verdictAxes.push({
        ...base,
        juste: requis.every((c) => choisis.includes(c)) && !choisis.some((c) => exclus.includes(c)),
        choisi: choisis.map((c) => option(axe, c)),
        attendu: requis.map((c) => option(axe, c)),
        exclu: exclus.map((c) => option(axe, c)),
      })
      continue
    }

    const acceptes = attendu as string[]
    const choisi = axe === 'securite' || pose ? ((choix as any)[axe] as string | undefined) : undefined
    verdictAxes.push({
      ...base,
      juste: Boolean(choisi && acceptes.includes(choisi)),
      choisi: choisi ? [option(axe, choisi)] : [],
      attendu: acceptes.map((c) => option(axe, c)),
    })
  }

  const securite = verdictAxes[0]
  const posees = new Set(questionsPosees)
  const faits = new Set(examensFaits)

  return {
    version: 2,
    tableau: cas.expected?.tableau || cas.label,
    securiteJuste: Boolean(securite?.juste),
    urgenceManquee: securite?.attendu[0]?.ton === 'urgence' && !securite?.juste,
    axes: verdictAxes,
    justes: verdictAxes.filter((a) => a.juste).length,
    total: verdictAxes.length,
    questionsManquees: ((cas.expected?.questions_cles || []) as string[])
      .filter((code) => !posees.has(code))
      .map((code) => ({ code, libelle: QUESTION_BY_CODE[code]?.label || code })),
    examensManques: ((cas.expected?.examens_cles || []) as string[])
      .filter((code) => !faits.has(code))
      .map((code) => ({ code, libelle: EXAM_BY_CODE[code]?.label || code })),
    elements: cas.expected?.elements || [],
    piege: cas.expected?.piege || null,
    enseignement: cas.debrief || null,
  }
}

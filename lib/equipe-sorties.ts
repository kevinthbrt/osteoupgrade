/**
 * Fiches de sortie : synchronisation avec ce qui a déjà été livré.
 *
 * Une fiche = quelque chose qu'on peut annoncer à un client ou à un
 * prospect. Les correctifs et le travail interne n'en font pas : sinon la
 * liste se noie dans le bruit et plus personne ne la regarde.
 *
 * Sources, toutes idempotentes grâce à `source_ref` :
 *   - OsteoUpgrade, historique (`data/sorties-osteoupgrade-historique.json`) :
 *     trié à la main une fois pour toutes ;
 *   - OsteoUpgrade, versions suivantes (CHANGELOG.md) : une fiche par
 *     version, avec les seules nouveautés (« Ajouté ») qui ne sont ni de
 *     l'administration ni de la technique. Une version sans rien de visible
 *     pour un client ne crée pas de fiche ;
 *   - MyOsteoflow (`data/osteoflow-changelog.json`, copié du dépôt
 *     Osteoflow) : une fiche par version qui contient au moins une
 *     nouveauté ; les versions de correctifs ou d'améliorations sont ignorées ;
 *   - l'Académie : une fiche par parcours et par chapitre animé, « à venir »
 *     tant que le parcours est en brouillon, datée le jour de sa publication.
 *
 * Une fiche déjà présente n'est jamais réécrite. Une fiche importée qui ne
 * correspond plus à ces règles est retirée, mais seulement si personne n'y a
 * touché (kit, statut, publication, média, tâche, commentaire).
 */

import { promises as fs } from 'fs'
import path from 'path'
import { supabaseAdmin } from '@/lib/supabase-server'
import { aujourdhuiParis } from '@/lib/equipe'
import osteoflowChangelog from '@/data/osteoflow-changelog.json'
import historique from '@/data/sorties-osteoupgrade-historique.json'

type NouvelleFiche = {
  title: string
  description: string | null
  product: 'osteoupgrade' | 'osteoflow'
  kind: 'fonctionnalite' | 'chapitre'
  source: 'changelog' | 'chapitre'
  source_ref: string
  released_at: string | null
  potentiel: number
}

/** Date au-delà de laquelle une nouveauté a un fort potentiel de com. */
const RECENT = '2026-09-01'

/** Retire les tirets cadratins et demi-cadratins (règle de rédaction). */
function sansTirets(texte: string): string {
  return texte.replace(/\s+[—–]\s+/g, ' : ').replace(/[—–]/g, '-')
}

/** Compare deux numéros de version (1.9.0 < 1.10.0). */
export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map((n) => parseInt(n, 10) || 0)
  const pb = b.split('.').map((n) => parseInt(n, 10) || 0)
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0)
    if (d) return d
  }
  return 0
}

/**
 * Nouveauté interne ou technique : rien à annoncer à un client. Le
 * CHANGELOG mêle les deux ; un titre qui parle d'administration, de base de
 * données, d'API ou de code n'est pas pour les réseaux.
 */
const TECHNIQUE =
  /`|\badmin|administrat|webhook|migration|\btables?\b|\broutes?\b|\bapi\b|resend|\brls\b|\bcron|documentation|stripe|funnel|metadata|segment|\bcache\b|\bvue\b|colonnes?|attribution|\butm\b|notifications? admin/i

/** Versions d'OsteoUpgrade postérieures à l'historique trié à la main. */
export function nouveautesDuChangelog(markdown: string, apres: string): NouvelleFiche[] {
  const parVersion = new Map<string, { date: string | null; puces: { titre: string; texte: string }[] }>()
  let version = ''
  let date: string | null = null
  let section = ''
  for (const ligne of markdown.split('\n')) {
    const v = ligne.match(/^## \[([^\]]+)\]\s*\S*\s*(\d{4}-\d{2}-\d{2})?/)
    if (v) {
      version = v[1]
      date = v[2] || null
      section = ''
      continue
    }
    const s = ligne.match(/^### (.+)/)
    if (s) {
      section = s[1].trim()
      continue
    }
    if (!version || section !== 'Ajouté' || compareVersions(version, apres) <= 0) continue
    const puce = ligne.match(/^- \*\*(.+?)\*\*\s*:?\s*(.*)$/)
    if (!puce || TECHNIQUE.test(puce[1])) continue
    const entree = parVersion.get(version) || { date, puces: [] }
    entree.puces.push({
      titre: sansTirets(puce[1].trim()),
      texte: sansTirets(puce[2].replace(/\s*\(`[^)]*`\)/g, '').replace(/`/g, '').trim()),
    })
    parVersion.set(version, entree)
  }

  return Array.from(parVersion.entries()).map(([v, e]) => ({
    title: e.puces.length === 1 ? e.puces[0].titre : `${e.puces[0].titre}, et ${e.puces.length - 1} autre${e.puces.length > 2 ? 's' : ''} nouveauté${e.puces.length > 2 ? 's' : ''}`,
    description: e.puces.map((p) => `- ${p.titre}${p.texte ? ` : ${p.texte}` : ''}`).join('\n'),
    product: 'osteoupgrade' as const,
    kind: 'fonctionnalite' as const,
    source: 'changelog' as const,
    source_ref: `osteoupgrade:${v}`,
    released_at: e.date,
    potentiel: 2,
  }))
}

function historiqueOsteoupgrade(): NouvelleFiche[] {
  return (historique.sorties as any[]).map((s) => ({
    title: s.title,
    description: s.description,
    product: 'osteoupgrade' as const,
    kind: 'fonctionnalite' as const,
    source: 'changelog' as const,
    source_ref: `osteoupgrade:${s.version}`,
    released_at: s.date,
    potentiel: s.potentiel,
  }))
}

function nouveautesOsteoflow(): NouvelleFiche[] {
  return (osteoflowChangelog as any[])
    .filter((e) => e.changes.some((c: any) => c.type === 'feature'))
    .map((e) => {
      // Nouveautés d'abord, puis améliorations ; les correctifs ne se vendent pas.
      const lignes = [
        ...e.changes.filter((c: any) => c.type === 'feature'),
        ...e.changes.filter((c: any) => c.type === 'improvement'),
      ].map((c: any) => `- ${c.text}`)
      return {
        title: `MyOsteoflow ${e.version} : ${e.title}`,
        description: lignes.join('\n'),
        product: 'osteoflow' as const,
        kind: 'fonctionnalite' as const,
        source: 'changelog' as const,
        source_ref: `osteoflow:${e.version}`,
        released_at: e.date,
        potentiel: e.date >= RECENT ? 3 : 2,
      }
    })
}

async function academie(): Promise<{ fiches: NouvelleFiche[]; publies: string[] }> {
  const [{ data: modules }, { data: chapitres }] = await Promise.all([
    supabaseAdmin.from('region_modules').select('id, title, subtitle, status, estimated_hours'),
    supabaseAdmin
      .from('region_chapters')
      .select('id, title, subtitle, summary, key_points, order_index, module:region_modules(title, status)')
      .eq('anime', true)
      .order('order_index'),
  ])
  const fiches: NouvelleFiche[] = []
  const publies: string[] = []

  for (const m of (modules || []) as any[]) {
    const enLigne = m.status === 'published'
    if (enLigne) publies.push(`module:${m.id}`)
    fiches.push({
      title: `L'Académie : ${m.title}`,
      description: sansTirets([m.subtitle, m.estimated_hours ? `Environ ${m.estimated_hours} heures de parcours.` : null].filter(Boolean).join('\n\n')) || null,
      product: 'osteoupgrade',
      kind: 'chapitre',
      source: 'chapitre',
      source_ref: `module:${m.id}`,
      released_at: enLigne ? aujourdhuiParis() : null,
      potentiel: 3,
    })
  }

  for (const c of (chapitres || []) as any[]) {
    const enLigne = c.module?.status === 'published'
    if (enLigne) publies.push(`chapitre:${c.id}`)
    const points = Array.isArray(c.key_points) ? c.key_points.slice(0, 5).map((p: any) => `- ${typeof p === 'string' ? p : p?.text || ''}`) : []
    fiches.push({
      title: `${c.module?.title ?? 'Académie'} : ${c.title}`,
      description: sansTirets([c.subtitle, c.summary, points.join('\n')].filter(Boolean).join('\n\n')) || null,
      product: 'osteoupgrade',
      kind: 'chapitre',
      source: 'chapitre',
      source_ref: `chapitre:${c.id}`,
      released_at: enLigne ? aujourdhuiParis() : null,
      potentiel: 3,
    })
  }
  return { fiches, publies }
}

/**
 * Retire les fiches importées qui ne correspondent plus aux règles, sans
 * jamais toucher à une fiche sur laquelle quelqu'un a travaillé.
 */
async function nettoyer(refsValides: Set<string>): Promise<number> {
  const { data: importees } = await supabaseAdmin
    .from('equipe_sorties')
    .select('id, source_ref, kit_points, kit_message, kit_cible, landing_url')
    .in('source', ['changelog', 'chapitre'])
    .eq('com_status', 'jamais')
    .eq('kit_status', 'a_remplir')
  const candidates = (importees || [])
    .filter((s: any) => s.source_ref && !refsValides.has(s.source_ref))
    .filter((s: any) => !(Array.isArray(s.kit_points) && s.kit_points.length) && !s.kit_message && !s.kit_cible && !s.landing_url)
    .map((s: any) => s.id as string)
  if (!candidates.length) return 0

  const utilisees = new Set<string>()
  for (let i = 0; i < candidates.length; i += 200) {
    const lot = candidates.slice(i, i + 200)
    const [p, m, t, c] = await Promise.all([
      supabaseAdmin.from('equipe_publications').select('sortie_id').in('sortie_id', lot),
      supabaseAdmin.from('equipe_medias').select('sortie_id').in('sortie_id', lot),
      supabaseAdmin.from('equipe_taches').select('sortie_id').in('sortie_id', lot),
      supabaseAdmin.from('equipe_commentaires').select('entity_id').eq('entity_type', 'sortie').in('entity_id', lot),
    ])
    for (const r of [...(p.data || []), ...(m.data || []), ...(t.data || [])] as any[]) utilisees.add(r.sortie_id)
    for (const r of (c.data || []) as any[]) utilisees.add(r.entity_id)
  }

  const aRetirer = candidates.filter((id) => !utilisees.has(id))
  for (let i = 0; i < aRetirer.length; i += 200) {
    await supabaseAdmin.from('equipe_sorties').delete().in('id', aRetirer.slice(i, i + 200))
  }
  return aRetirer.length
}

/**
 * Crée les fiches manquantes et retire celles qui n'ont plus lieu d'être.
 * Renvoie les fiches créées (pour prévenir l'équipe), le nombre de fiches
 * retirées et le nombre de chapitres passés « en ligne ».
 */
export async function synchroniserSorties(): Promise<{ creees: { id: string; title: string }[]; retirees: number; misesEnLigne: number }> {
  const fiches: NouvelleFiche[] = [...historiqueOsteoupgrade()]

  let changelogLu = false
  try {
    const md = await fs.readFile(path.join(process.cwd(), 'CHANGELOG.md'), 'utf8')
    fiches.push(...nouveautesDuChangelog(md, historique.jusqua))
    changelogLu = true
  } catch (err) {
    console.error('Synchronisation des sorties : CHANGELOG illisible', err)
  }
  fiches.push(...nouveautesOsteoflow())
  const { fiches: academieFiches, publies } = await academie()
  fiches.push(...academieFiches)

  const creees: { id: string; title: string }[] = []
  for (let i = 0; i < fiches.length; i += 200) {
    const { data, error } = await supabaseAdmin
      .from('equipe_sorties')
      .upsert(fiches.slice(i, i + 200), { onConflict: 'source_ref', ignoreDuplicates: true })
      .select('id, title')
    if (error) throw new Error(error.message)
    creees.push(...(data || []))
  }

  // Sans CHANGELOG lisible, on ne sait pas ce qui est valide : pas de nettoyage.
  const retirees = changelogLu ? await nettoyer(new Set(fiches.map((f) => f.source_ref))) : 0

  // Parcours publié depuis la dernière synchronisation : ses fiches
  // reçoivent leur date de sortie, la com peut démarrer.
  let misesEnLigne = 0
  if (publies.length) {
    const { data } = await supabaseAdmin
      .from('equipe_sorties')
      .update({ released_at: aujourdhuiParis() })
      .in('source_ref', publies)
      .is('released_at', null)
      .select('id')
    misesEnLigne = data?.length || 0
  }

  return { creees, retirees, misesEnLigne }
}

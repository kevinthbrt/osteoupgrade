/**
 * Fiches de sortie : synchronisation avec ce qui a déjà été livré.
 *
 * Trois sources, toutes idempotentes grâce à `source_ref` :
 *   - le CHANGELOG d'OsteoUpgrade : une fiche par nouveauté (« Ajouté ») ;
 *   - le journal de MyOsteoflow (`data/osteoflow-changelog.json`, copié du
 *     dépôt Osteoflow) : une fiche par version ;
 *   - les chapitres animés de l'Académie : une fiche par chapitre. Tant que
 *     le parcours est en brouillon, la fiche n'a pas de date de sortie (« à
 *     venir ») ; elle la reçoit le jour où le parcours est publié.
 *
 * Une fiche déjà présente n'est jamais réécrite : le kit com et le statut
 * de communication saisis à la main sont préservés.
 */

import { promises as fs } from 'fs'
import path from 'path'
import { supabaseAdmin } from '@/lib/supabase-server'
import { aujourdhuiParis, slugifier } from '@/lib/equipe'
import osteoflowChangelog from '@/data/osteoflow-changelog.json'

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

/** Nouveautés du CHANGELOG d'OsteoUpgrade, une par puce sous « Ajouté ». */
export function nouveautesDuChangelog(markdown: string): NouvelleFiche[] {
  const fiches: NouvelleFiche[] = []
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
    if (!version || section !== 'Ajouté') continue
    const puce = ligne.match(/^- \*\*(.+?)\*\*\s*:?\s*(.*)$/)
    if (!puce) continue
    const titre = sansTirets(puce[1].trim())
    fiches.push({
      title: titre,
      description: sansTirets(puce[2].replace(/\(`[^)]*`\)/g, '').trim()) || null,
      product: 'osteoupgrade',
      kind: 'fonctionnalite',
      source: 'changelog',
      source_ref: `changelog:${version}:${slugifier(titre)}`,
      released_at: date,
      potentiel: date && date >= RECENT ? 3 : 2,
    })
  }
  return fiches
}

function nouveautesOsteoflow(): NouvelleFiche[] {
  return (osteoflowChangelog as any[]).map((e) => {
    const nouveaute = e.changes.some((c: any) => c.type === 'feature')
    const ordre = { feature: 0, improvement: 1, fix: 2 } as Record<string, number>
    const lignes = [...e.changes].sort((a: any, b: any) => ordre[a.type] - ordre[b.type]).map((c: any) => `- ${c.text}`)
    return {
      title: `MyOsteoflow ${e.version} : ${e.title}`,
      description: lignes.join('\n'),
      product: 'osteoflow' as const,
      kind: 'fonctionnalite' as const,
      source: 'changelog' as const,
      source_ref: `osteoflow:${e.version}`,
      released_at: e.date,
      potentiel: nouveaute ? (e.date >= RECENT ? 3 : 2) : 1,
    }
  })
}

async function chapitresAnimes(): Promise<{ fiches: NouvelleFiche[]; publies: string[] }> {
  const { data } = await supabaseAdmin
    .from('region_chapters')
    .select('id, title, subtitle, summary, key_points, part, order_index, module:region_modules(title, status)')
    .eq('anime', true)
    .order('order_index')
  const fiches: NouvelleFiche[] = []
  const publies: string[] = []
  for (const c of (data || []) as any[]) {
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
 * Crée les fiches manquantes. Renvoie les fiches créées (pour prévenir
 * l'équipe) et le nombre de chapitres passés « en ligne ».
 */
export async function synchroniserSorties(): Promise<{ creees: { id: string; title: string }[]; misesEnLigne: number }> {
  const fiches: NouvelleFiche[] = []

  try {
    const md = await fs.readFile(path.join(process.cwd(), 'CHANGELOG.md'), 'utf8')
    fiches.push(...nouveautesDuChangelog(md))
  } catch (err) {
    console.error('Synchronisation des sorties : CHANGELOG illisible', err)
  }
  fiches.push(...nouveautesOsteoflow())
  const { fiches: chapitres, publies } = await chapitresAnimes()
  fiches.push(...chapitres)

  const creees: { id: string; title: string }[] = []
  for (let i = 0; i < fiches.length; i += 200) {
    const { data, error } = await supabaseAdmin
      .from('equipe_sorties')
      .upsert(fiches.slice(i, i + 200), { onConflict: 'source_ref', ignoreDuplicates: true })
      .select('id, title')
    if (error) throw new Error(error.message)
    creees.push(...(data || []))
  }

  // Parcours publié depuis la dernière synchronisation : ses chapitres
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

  return { creees, misesEnLigne }
}

import { supabase } from '@/lib/supabase'
import type { VisuelLibre } from '@/components/regions/anime/visuels/types'
import type { NomSchema } from '@/components/regions/fiches/SchemasFiche'

/**
 * Fiches mémoire de l'Académie (table `region_fiches`).
 *
 * Une fiche est une suite de blocs courts, pensés pour être relus en deux
 * minutes avant une consultation : bandeau « l'essentiel », listes, tableaux
 * et encarts colorés. Le texte accepte le gras en `**...**`.
 */

export type Ton = 'neutre' | 'alerte' | 'piege' | 'cle' | 'pratique' | 'rassurant'

export type BlocFiche =
  | { type: 'essentiel'; texte: string }
  | { type: 'liste'; titre: string; items: string[]; ton?: Ton }
  | { type: 'encart'; titre: string; ton: Ton; texte?: string; items?: string[] }
  | {
      type: 'tableau'
      titre?: string
      colonnes: string[]
      lignes: string[][]
      note?: string
      /** Grille à remplir à la main : lignes hautes, cases vides quadrillées. */
      saisie?: boolean
    }
  | { type: 'colonnes'; blocs: BlocFiche[] }
  /**
   * Un visuel des chapitres (barres, frise, comparatif), affiché en entier
   * et sans interaction : une fiche se lit d'un coup d'œil et s'imprime.
   */
  | { type: 'visuel'; titre?: string; note?: string; visuel: VisuelLibre }
  /** Un schéma dessiné (components/regions/fiches/SchemasFiche.tsx), avec sa légende. */
  | { type: 'schema'; nom: NomSchema; titre?: string; legende?: string }
  /** Des critères à repérer, puis la règle qui en découle (« 1 seul suffit : urgences »). */
  | { type: 'criteres'; titre: string; ton?: Ton; items: string[]; regles: { texte: string; ton?: Ton }[] }
  /** Un arbre de conduite : un point de départ, puis des branches de bas en haut. */
  | { type: 'flux'; titre?: string; depart: string; branches: { si: string; ton?: Ton; etapes: string[] }[] }

export type Fiche = {
  id: string
  module_id: string
  slug: string
  kind: 'pathologie' | 'antiseche'
  title: string
  subtitle: string | null
  personnage: string | null
  chapitres: string[]
  blocs: BlocFiche[]
  references_biblio: string[]
  order_index: number
  updated_at: string
}

export const LIBELLE_TYPE: Record<Fiche['kind'], string> = {
  antiseche: 'Antisèche',
  pathologie: 'Pathologie',
}

export async function chargerFiches(moduleId: string): Promise<Fiche[]> {
  const { data, error } = await supabase
    .from('region_fiches')
    .select('*')
    .eq('module_id', moduleId)
    .order('kind', { ascending: true })
    .order('order_index', { ascending: true })
  if (error) throw error
  return (data || []) as Fiche[]
}

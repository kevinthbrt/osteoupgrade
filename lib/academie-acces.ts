import { supabase } from '@/lib/supabase'

/**
 * Accès à l'Académie, côté client.
 *
 * Tant qu'aucun parcours n'est publié, l'Académie est fermée : l'entrée de
 * menu reste visible mais grisée (« Bientôt »), et les pages /regions
 * affichent un écran d'attente. Les administrateurs et les testeurs
 * (table `academie_testeurs`) voient les parcours en brouillon.
 */
export type AccesAcademie = {
  ouverte: boolean
  parcoursPublies: number
}

export async function chargerAccesAcademie(): Promise<AccesAcademie> {
  const [{ count }, { data: brouillons }] = await Promise.all([
    supabase.from('region_modules').select('id', { count: 'exact', head: true }).eq('status', 'published'),
    supabase.rpc('academie_brouillons_visibles'),
  ])
  const parcoursPublies = count || 0
  return { ouverte: parcoursPublies > 0 || brouillons === true, parcoursPublies }
}

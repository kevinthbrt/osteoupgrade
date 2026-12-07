/**
 * Avancement d'une tâche (« chapitre 13 / 43 ») : lecture et validation des
 * champs envoyés par la page. Seuls les champs présents sont renvoyés, pour
 * qu'une modification partielle ne remette pas les autres à zéro.
 */
export function champsAvancement(b: Record<string, any>): Record<string, any> {
  const out: Record<string, any> = {}
  const entier = (v: any) => (v === null || v === '' || v === undefined ? null : Math.max(0, Math.round(Number(v))))
  if ('progress_total' in b) {
    const t = entier(b.progress_total)
    out.progress_total = t && t > 0 ? t : null
  }
  if ('progress_current' in b) out.progress_current = entier(b.progress_current)
  if ('progress_label' in b) out.progress_label = b.progress_label ? String(b.progress_label).slice(0, 40) : null
  // Sans total, pas de compteur : on évite un « 12 / ? » qu'on ne sait pas lire.
  if ('progress_total' in out && out.progress_total === null) out.progress_current = null
  return out
}

/**
 * Les décors des scènes animées, servis depuis `public/decors/<id>.webp`.
 *
 * Un décor est une image en paysage (16:9), sans personnage, avec un sol
 * dégagé au premier plan où posent les personnages. Une scène désigne son
 * décor par son identifiant (`decor` dans le payload) ; un identifiant inconnu,
 * ou une image pas encore livrée, laisse le fond violet par défaut.
 */

export type DecorId = 'cabinet' | 'tribunal' | 'salle-attente' | 'salle-sport' | 'irm' | 'bureau'

export const DECORS: Record<DecorId, { nom: string }> = {
  cabinet: { nom: 'Le cabinet' },
  tribunal: { nom: 'Le tribunal' },
  'salle-attente': { nom: 'La salle d’attente' },
  'salle-sport': { nom: 'La salle de sport' },
  irm: { nom: 'La salle d’IRM' },
  bureau: { nom: 'Le bureau' },
}

export function imageDecor(id: string | null | undefined): string | null {
  if (!id || !(id in DECORS)) return null
  return `/decors/${id}.webp`
}

/**
 * Les plans des scènes animées : des scènes entières illustrées, décor et
 * personnages dans la même image, servies depuis `public/plans/<id>.webp`.
 *
 * Un plan sert aux moments forts (ouverture de chapitre, geste au cabinet,
 * scène finale), là où la mise en scène compte plus que la réaction. Ce qui
 * doit réagir (exercices, scènes à choix) garde les personnages découpés.
 * Un plan est en paysage (16:9), avec le haut de l'image dégagé pour les bulles.
 */

const IDENTIFIANT = /^[a-z0-9-]+$/

export function imagePlan(id: string | null | undefined): string | null {
  if (!id || !IDENTIFIANT.test(id)) return null
  return `/plans/${id}.webp`
}

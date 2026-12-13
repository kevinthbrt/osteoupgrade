import { FIGURE, ZONES } from '@/lib/academie'

/**
 * Une loupe ronde sur la région du corps d'un parcours : l'illustration du
 * patient de l'Académie, agrandie et centrée sur la zone (ou sur `point`).
 * Rien si le parcours ne correspond à aucune zone ou si l'illustration manque.
 */
export default function Loupe({
  slug,
  point,
  taille = 136,
  zoom = 3,
  figure = FIGURE,
}: {
  slug?: string
  /** Un point de la figure (en %), à la place d'une zone de parcours. */
  point?: { x: number; y: number }
  taille?: number
  zoom?: number
  /** Une autre illustration que le patient de l'Académie (même forme). */
  figure?: { image: string | null; ratio: number }
}) {
  const zone = point || ZONES.find((z) => slug && z.slugs.includes(slug))
  if (!zone || !figure.image) return null

  // L'image fait `zoom` fois la hauteur de la loupe ; on la décale pour que
  // le point de la zone tombe au centre.
  const hauteur = taille * zoom
  const largeur = hauteur * figure.ratio
  const gauche = taille / 2 - (zone.x / 100) * largeur
  const haut = taille / 2 - (zone.y / 100) * hauteur

  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-violet-200 to-fuchsia-200 ring-4 ring-white/15 shadow-2xl shadow-violet-900/50"
      style={{ width: taille, height: taille }}
      aria-hidden="true"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={figure.image}
        alt=""
        draggable={false}
        className="absolute max-w-none select-none"
        style={{ width: largeur, height: hauteur, left: gauche, top: haut }}
      />
      <span className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-violet-500/70 shadow-[0_0_0_6px_rgba(139,92,246,0.25)]" />
    </div>
  )
}

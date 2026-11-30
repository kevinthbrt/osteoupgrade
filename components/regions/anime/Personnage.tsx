'use client'

import { useEffect, useState, type ReactNode } from 'react'
import {
  PERSONNAGES,
  canonique,
  emotionPar,
  imagePersonnage,
  regardPersonnage,
  type AnimationPersonnage,
  type Emotion,
} from '@/lib/personnages'
import { imageDecor } from '@/lib/decors'

type Props = {
  id: string
  expression?: string | null
  /**
   * Animation jouée à chaque changement de `declencheur` (ou d'expression),
   * avant le retour à la respiration de repos.
   */
  animation?: AnimationPersonnage
  declencheur?: string | number
  /** Côté vers lequel le personnage doit regarder ; l'image est retournée si besoin. */
  vers?: 'gauche' | 'droite'
  /** Icône d'émotion ; par défaut celle de l'expression, « aucune » pour la retirer. */
  emotion?: Emotion | null
  className?: string
  alt?: string
}

const CLASSES: Record<AnimationPersonnage, string> = {
  apparait: 'perso-apparait',
  saute: 'perso-saute',
  tremble: 'perso-tremble',
}

/**
 * Un personnage détouré, qui respire au repos, réagit par une animation courte
 * et peut afficher une icône d'émotion. Un identifiant inconnu n'affiche rien :
 * un contenu en base mal saisi ne casse pas le chapitre.
 */
export default function Personnage({
  id,
  expression,
  animation = 'apparait',
  declencheur,
  vers,
  emotion,
  className = '',
  alt,
}: Props) {
  const [classe, setClasse] = useState('perso-repos')

  useEffect(() => {
    setClasse(CLASSES[animation])
  }, [animation, expression, declencheur])

  const cle = canonique(id)
  if (!cle) return null
  const fiche = PERSONNAGES[cle]

  const regard = regardPersonnage(id, expression)
  const retourne = Boolean(vers && regard !== 'face' && regard !== vers)
  const icone = emotion ?? emotionPar(id, expression)

  return (
    <div className="relative flex h-full w-full items-end justify-center">
      {/* Le miroir est porté par un cadre à part : l'animation de l'image
          réécrit sa propre transformation et l'annulerait. */}
      <div className={`flex h-full w-full items-end justify-center ${retourne ? '-scale-x-100' : ''}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={`${expression}-${declencheur ?? ''}`}
          src={imagePersonnage(id, expression)}
          alt={alt ?? fiche.nom}
          draggable={false}
          onAnimationEnd={() => setClasse('perso-repos')}
          className={`block h-auto max-w-full select-none ${classe} ${className}`}
        />
      </div>
      {icone !== 'aucune' && <IconeEmotion key={`${icone}-${expression}-${declencheur ?? ''}`} emotion={icone} />}
    </div>
  )
}

/** L'icône d'émotion, dessinée en SVG pour rester nette à toutes les tailles. */
function IconeEmotion({ emotion }: { emotion: Exclude<Emotion, 'aucune'> }) {
  const dessin: Record<Exclude<Emotion, 'aucune'>, ReactNode> = {
    exclamation: (
      <g>
        <rect x="17" y="4" width="8" height="22" rx="4" fill="#ef4444" />
        <circle cx="21" cy="34" r="4.5" fill="#ef4444" />
      </g>
    ),
    question: (
      <path
        d="M12 14 C12 6 30 6 30 14 C30 21 21 21 21 28 M21 35 v0.5"
        fill="none"
        stroke="#8b5cf6"
        strokeWidth="6"
        strokeLinecap="round"
      />
    ),
    sueur: (
      <g fill="#38bdf8">
        <path d="M10 6 C4 16 4 22 10 22 C16 22 16 16 10 6Z" />
        <path d="M28 14 C23 22 23 27 28 27 C33 27 33 22 28 14Z" />
      </g>
    ),
    etoiles: (
      <g fill="#facc15">
        <path d="M12 4 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5Z" />
        <path d="M30 16 l2 4.5 4.5 2 -4.5 2 -2 4.5 -2 -4.5 -4.5 -2 4.5 -2Z" />
        <circle cx="30" cy="5" r="2.5" />
      </g>
    ),
    eclair: <path d="M24 2 L10 22 H20 L16 38 L32 16 H22 Z" fill="#f97316" />,
  }
  return (
    <div className="pointer-events-none absolute -top-2 right-[8%] h-10 w-10 sm:h-12 sm:w-12" aria-hidden="true">
      <div className="emotion-surgit h-full w-full">
        <svg viewBox="0 0 42 42" className="emotion-flotte h-full w-full drop-shadow">
          {dessin[emotion]}
        </svg>
      </div>
    </div>
  )
}

/** Vitesse d'écriture des bulles, en millisecondes par caractère. */
const VITESSE = 22

/**
 * Le texte d'une bulle qui s'écrit lettre par lettre. Un clic affiche tout ;
 * si le système demande de réduire les mouvements, le texte s'affiche d'un coup.
 */
function useEcriture(texte: string | null) {
  const [n, setN] = useState(texte ? 0 : Infinity)

  useEffect(() => {
    if (!texte) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(texte.length)
      return
    }
    setN(0)
    const id = window.setInterval(() => {
      setN((k) => {
        if (k >= texte.length) {
          window.clearInterval(id)
          return k
        }
        return k + 1
      })
    }, VITESSE)
    return () => window.clearInterval(id)
  }, [texte])

  const fini = !texte || n >= texte.length
  return { visible: texte ? texte.slice(0, n) : null, fini, finir: () => texte && setN(texte.length) }
}

/** La bulle de dialogue, avec le nom de celui qui parle. */
export function Bulle({
  qui,
  children,
  pointe = 'bas-gauche',
  declencheur,
  className = '',
}: {
  qui?: string | null
  children: ReactNode
  /** Côté où se trouve le personnage qui parle. */
  pointe?: 'bas-gauche' | 'bas-centre' | 'bas-droite' | 'haut-gauche' | 'haut-droite' | 'aucune'
  declencheur?: string | number
  className?: string
}) {
  const cleQui = canonique(qui)
  const libelle = cleQui ? PERSONNAGES[cleQui].role : qui
  const texte = typeof children === 'string' ? children : null
  const { visible, fini, finir } = useEcriture(texte)

  return (
    <div
      key={declencheur}
      onClick={finir}
      className={`bulle-entre relative rounded-2xl bg-white px-4 py-3 text-[15px] font-semibold leading-snug text-slate-800 shadow-lg shadow-violet-900/10 ${
        fini ? '' : 'cursor-pointer'
      } ${className}`}
    >
      {libelle && (
        <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-violet-600">{libelle}</span>
      )}
      {texte === null ? (
        children
      ) : (
        // Le texte complet réserve la place, la version qui s'écrit se pose
        // par-dessus : la bulle ne change pas de taille pendant l'écriture.
        <span className="relative block">
          <span className="invisible" aria-hidden="true">
            {texte}
          </span>
          <span className={`absolute inset-0 ${fini ? '' : 'curseur-ecriture'}`} aria-hidden="true">
            {visible}
          </span>
          {/* Un lecteur d'écran lit la réplique entière, pas lettre par lettre. */}
          <span className="sr-only">{texte}</span>
        </span>
      )}
      {pointe !== 'aucune' && (
        <span
          aria-hidden="true"
          className={`absolute h-4 w-4 rotate-45 bg-white ${pointe.startsWith('haut') ? '-top-2' : '-bottom-2'} ${
            pointe.endsWith('droite') ? 'right-8' : pointe === 'bas-centre' ? 'left-1/2 -translate-x-1/2' : 'left-8'
          }`}
        />
      )}
    </div>
  )
}

/**
 * Le fond de scène sur lequel posent les personnages : un décor s'il est
 * désigné, sinon le dégradé violet. Le dégradé reste dessous : un décor pas
 * encore livré laisse simplement le fond par défaut.
 */
export function Scene({
  children,
  className = '',
  decor,
}: {
  children: ReactNode
  className?: string
  decor?: string | null
}) {
  const image = imageDecor(decor)
  return (
    <div
      className={`relative isolate overflow-hidden rounded-2xl bg-gradient-to-b from-violet-50 to-violet-100 ${className}`}
    >
      {/* Le décor passe sous le contenu (-z-10 dans un contexte isolé) sans
          changer la mise en page de la scène. */}
      {image && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-cover bg-center"
            style={{ backgroundImage: `url(${image})` }}
          />
          {/* Un voile léger garde les bulles et les personnages lisibles. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-white/30 via-white/10 to-violet-950/10" />
        </>
      )}
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[12%] bottom-3 h-4 rounded-[50%] bg-violet-900/10 blur-md"
      />
    </div>
  )
}

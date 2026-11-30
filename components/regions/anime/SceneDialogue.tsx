'use client'

import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, RotateCcw } from 'lucide-react'
import type { Emotion } from '@/lib/personnages'
import { jouer } from '@/lib/sons'
import { imagePlan } from '@/lib/plans'
import Personnage, { Bulle, Scene } from './Personnage'

export type Replique = {
  personnage: string
  expression?: string | null
  texte: string
  /** Icône d'émotion, à la place de celle de l'expression. */
  emotion?: Emotion | null
  /** Le personnage quitte la scène après cette réplique. */
  sortie?: boolean
  /**
   * Plan : une scène entière illustrée (décor et personnages dans la même
   * image) qui remplace les personnages découpés, à partir de cette réplique
   * et jusqu'au plan suivant. `null` revient aux personnages découpés.
   */
  plan?: string | null
  /** Dans un plan, côté de l'image où se trouve celui qui parle : la bulle pointe vers lui. */
  cote?: 'gauche' | 'droite'
}

export type Choix = { label: string; vers: string }

export type Noeud = {
  repliques: Replique[]
  /** Les réponses proposées après la dernière réplique. */
  choix?: Choix[]
  /** Une fin d'histoire : son ton décide de la couleur de la carte. */
  fin?: { ton: 'bien' | 'moyen' | 'mal'; titre: string; texte: string }
  /** Décor propre à ce nœud, à la place de celui de la scène. */
  decor?: string
  /** Plan propre à ce nœud, à la place de celui de la scène. */
  plan?: string | null
}

/**
 * Où se placent les bulles d'un plan : sur l'image (en haut, du côté de celui
 * qui parle), ou sous l'image quand les visages occupent le haut du plan.
 */
export type PlacementBulles = 'image' | 'dessous'

/**
 * Une scène est soit une suite de répliques, soit une histoire à choix :
 * `debut` et `noeuds`, chaque nœud menant à d'autres par ses choix, jusqu'à
 * une fin.
 */
export type ScenePayload = {
  /** Décor de la scène (voir lib/decors.ts). */
  decor?: string
  /** Plan de départ de la scène (voir lib/plans.ts). */
  plan?: string | null
  /** Placement des bulles sur les plans ; « image » par défaut. */
  bulles?: PlacementBulles
  repliques?: Replique[]
  debut?: string
  noeuds?: Record<string, Noeud>
}

const TONS = {
  bien: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  moyen: 'border-amber-200 bg-amber-50 text-amber-900',
  mal: 'border-rose-200 bg-rose-50 text-rose-900',
}

/**
 * Un dialogue que l'on fait avancer soi-même. Les deux premiers personnages
 * occupent la scène, à gauche et à droite, et se font face. Chacun n'entre en
 * scène qu'à sa première réplique et peut en sortir ; il garde sa dernière
 * expression quand l'autre parle.
 */
export default function SceneDialogue({ payload, onSuite }: { payload: ScenePayload; onSuite?: () => void }) {
  const noeuds = useMemo<Record<string, Noeud>>(
    () => payload?.noeuds || { debut: { repliques: payload?.repliques || [] } },
    [payload]
  )
  const debut = payload?.noeuds ? payload.debut || Object.keys(noeuds)[0] : 'debut'

  // Le chemin parcouru : les nœuds visités, dans l'ordre. Les répliques jouées
  // sont celles de ces nœuds, ce qui garde les expressions et les sorties
  // cohérentes quel que soit le chemin.
  const [chemin, setChemin] = useState<string[]>([debut])
  const [i, setI] = useState(0)

  const noeud = noeuds[chemin[chemin.length - 1]] || { repliques: [] }
  const jouees = useMemo(() => {
    const avant = chemin.slice(0, -1).flatMap((id) => noeuds[id]?.repliques || [])
    return [...avant, ...noeud.repliques.slice(0, i + 1)]
  }, [chemin, noeuds, noeud, i])

  const acteurs = useMemo(() => {
    const ids: string[] = []
    for (const n of Object.values(noeuds)) {
      for (const r of n.repliques) {
        if (!ids.includes(r.personnage)) ids.push(r.personnage)
        if (ids.length === 2) return ids
      }
    }
    return ids
  }, [noeuds])

  const courante = noeud.repliques[i]
  const derniere = i >= noeud.repliques.length - 1
  const enAttenteDeChoix = derniere && Boolean(noeud.choix?.length)
  const arrivee = derniere && noeud.fin

  const avancer = () => {
    if (!derniere) {
      jouer('clic')
      setI(i + 1)
    }
  }

  const choisir = (c: Choix) => {
    jouer('clic')
    setChemin((ch) => [...ch, c.vers])
    setI(0)
  }

  const rejouer = () => {
    setChemin([debut])
    setI(0)
  }

  useEffect(() => {
    if (arrivee && noeud.fin) jouer(noeud.fin.ton === 'bien' ? 'juste' : 'faux')
  }, [arrivee, noeud])

  // Les flèches font avancer le dialogue ; après la dernière réplique, elles
  // passent à l'étape suivante du chapitre, sauf s'il reste un choix à faire.
  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      const cible = e.target as HTMLElement | null
      if (cible && ['INPUT', 'TEXTAREA', 'SELECT'].includes(cible.tagName)) return
      if (e.key === 'ArrowRight') {
        if (!derniere) avancer()
        else if (!enAttenteDeChoix) onSuite?.()
      }
      if (e.key === 'ArrowLeft' && i > 0) setI(i - 1)
    }
    window.addEventListener('keydown', touche)
    return () => window.removeEventListener('keydown', touche)
  })

  if (!courante) return null

  // L'état de chaque acteur à cet instant : présent ou non, et son expression.
  const etat = (id: string) => {
    let present = false
    let expression: string | null = null
    let emotion: Emotion | null = null
    jouees.forEach((r, k) => {
      if (r.personnage !== id) return
      present = true
      expression = r.expression ?? null
      emotion = r.emotion ?? null
      // Il sort après sa réplique, donc seulement quand une suivante a été jouée.
      if (r.sortie && k < jouees.length - 1) present = false
    })
    return { present, expression, emotion }
  }

  const place = acteurs.indexOf(courante.personnage)
  const totalRepliques = noeud.repliques.length

  // Ce qui suit la scène, identique en plan ou en personnages découpés :
  // choix, fin d'histoire, avancement et boutons.
  const renduSuite = (
    <>
      {enAttenteDeChoix && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Vous répondez :</p>
          {noeud.choix!.map((c) => (
            <button
              key={c.vers + c.label}
              type="button"
              onClick={() => choisir(c)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm text-slate-800 transition-colors hover:border-violet-300 hover:bg-violet-50"
            >
              « {c.label} »
            </button>
          ))}
        </div>
      )}

      {arrivee && noeud.fin && (
        <div className={`rounded-xl border p-4 text-sm ${TONS[noeud.fin.ton]}`}>
          <strong className="block">{noeud.fin.titre}</strong>
          <span>{noeud.fin.texte}</span>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <div className="flex gap-1.5" aria-label={`Réplique ${i + 1} sur ${totalRepliques}`}>
          {noeud.repliques.map((_, k) => (
            <span
              key={k}
              className={`h-1.5 w-6 rounded-full transition-colors ${k <= i ? 'bg-violet-500' : 'bg-violet-200'}`}
            />
          ))}
        </div>
        {!derniere ? (
          <button
            type="button"
            onClick={avancer}
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
          >
            Suite
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : enAttenteDeChoix ? null : (
          <button
            type="button"
            onClick={rejouer}
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-100 px-4 py-2 text-sm font-semibold text-violet-700 hover:bg-violet-200"
          >
            <RotateCcw className="h-4 w-4" />
            {payload?.noeuds ? 'Rejouer autrement' : 'Revoir la scène'}
          </button>
        )}
      </div>
    </>
  )

  // Le plan en cours : le dernier désigné par une réplique déjà jouée, sinon
  // celui du nœud ou de la scène.
  let planCourant: string | null = noeud.plan !== undefined ? noeud.plan : payload?.plan ?? null
  for (const r of jouees) if (r.plan !== undefined) planCourant = r.plan
  const imageDuPlan = imagePlan(planCourant)

  if (imageDuPlan) {
    const aDroite = courante.cote === 'droite'
    const dessous = payload?.bulles === 'dessous'
    return (
      <div className="space-y-3">
        <div className="relative isolate aspect-video w-full overflow-hidden rounded-2xl bg-violet-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={planCourant}
            src={imageDuPlan}
            alt=""
            draggable={false}
            className="plan-entre plan-zoom absolute inset-0 -z-10 h-full w-full select-none object-cover"
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-black/15 via-transparent to-transparent" />
          {/* Sur grand écran, la bulle se pose sur l'image, du côté de celui qui parle. */}
          <div className={`hidden p-5 ${dessous ? '' : 'sm:flex'} ${aDroite ? 'justify-end' : 'justify-start'}`}>
            <Bulle
              qui={courante.personnage}
              declencheur={`${chemin.length}-${i}`}
              pointe={aDroite ? 'bas-droite' : 'bas-gauche'}
              className="max-w-md"
            >
              {courante.texte}
            </Bulle>
          </div>
        </div>
        {/* Sur mobile, ou quand les visages occupent le haut du plan, la bulle
            passe sous l'image, la pointe tournée vers celui qui parle. */}
        <div className={`${dessous ? 'flex' : 'flex sm:hidden'} ${aDroite ? 'justify-end' : 'justify-start'}`}>
          <Bulle
            qui={courante.personnage}
            declencheur={`m-${chemin.length}-${i}`}
            pointe={aDroite ? 'haut-droite' : 'haut-gauche'}
            className="mt-1 w-full text-sm sm:w-auto sm:max-w-xl sm:text-[15px]"
          >
            {courante.texte}
          </Bulle>
        </div>
        {renduSuite}
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <Scene className="px-4 pb-0 pt-4 sm:px-6" decor={noeud.decor ?? payload?.decor}>
        <Bulle
          qui={courante.personnage}
          declencheur={`${chemin.length}-${i}`}
          pointe={place === 1 ? 'bas-droite' : 'bas-gauche'}
          className={`mb-4 max-w-xl ${place === 1 ? 'ml-auto' : ''}`}
        >
          {courante.texte}
        </Bulle>
        <div className="flex items-end justify-around gap-4">
          {acteurs.map((id, k) => {
            const { present, expression, emotion } = etat(id)
            const parle = courante.personnage === id
            return (
              <div
                key={id}
                className={`flex h-48 w-1/2 max-w-[220px] items-end justify-center transition-all duration-500 ease-out sm:h-60 ${
                  present
                    ? `translate-x-0 ${parle ? 'opacity-100' : 'opacity-80'}`
                    : `pointer-events-none opacity-0 ${k === 0 ? '-translate-x-16' : 'translate-x-16'}`
                }`}
              >
                <Personnage
                  id={id}
                  expression={expression}
                  emotion={parle ? emotion : 'aucune'}
                  vers={k === 0 ? 'droite' : 'gauche'}
                  animation="apparait"
                  declencheur={parle ? `${chemin.length}-${i}` : undefined}
                  className="max-h-full w-auto"
                />
              </div>
            )
          })}
        </div>
      </Scene>

      {renduSuite}
    </div>
  )
}

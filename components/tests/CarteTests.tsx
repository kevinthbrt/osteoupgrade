'use client'

import { Lock } from 'lucide-react'
import { FIGURE } from '@/lib/academie'
import { ZONES_CORPS } from '@/lib/tests-ortho'

/**
 * Le patient de l'Académie vu de dos, avec un repère par région : le nombre
 * de fiches (tests et clusters) de la région, un cadenas si la région est
 * réservée à l'abonnement, un repère éteint si elle n'a encore aucune fiche.
 */
export default function CarteTests({
  compte,
  verrouillee,
  choisie,
  onChoisir,
}: {
  compte: (zoneId: string) => number
  verrouillee: (zoneId: string) => boolean
  choisie: string | null
  onChoisir: (zoneId: string) => void
}) {
  return (
    <div className="relative mx-auto h-[460px] sm:h-[560px]" style={{ aspectRatio: `${FIGURE.ratio}` }}>
      <div className="academie-flotte absolute inset-0">
        {FIGURE.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={FIGURE.image}
            alt=""
            draggable={false}
            className="academie-figure absolute inset-0 h-full w-full select-none object-contain drop-shadow-[0_18px_30px_rgba(91,33,182,0.25)]"
          />
        )}

        {ZONES_CORPS.map((zone) => {
          const n = compte(zone.id)
          const active = choisie === zone.id
          const verrou = verrouillee(zone.id)
          const vide = n === 0
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => onChoisir(zone.id)}
              aria-label={`${zone.nom} : ${n} fiche${n > 1 ? 's' : ''}${verrou ? ', réservée à l’abonnement' : ''}`}
              aria-pressed={active}
              className={`group absolute -translate-x-1/2 -translate-y-1/2 rounded-full p-2.5 hover:z-20 focus:outline-none ${active ? 'z-10' : ''}`}
              style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
            >
              <span className="relative block">
                {active && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-violet-400/50"
                  />
                )}
                <span
                  className={`relative flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold tabular-nums transition-transform duration-200 group-hover:scale-110 ${
                    active
                      ? 'scale-110 bg-violet-600 text-white shadow-lg shadow-violet-500/40 ring-4 ring-white'
                      : vide
                        ? 'border-2 border-dashed border-violet-300 bg-white/80 text-violet-300 backdrop-blur-sm'
                        : 'bg-white text-violet-700 shadow-lg shadow-violet-500/30 ring-2 ring-violet-200'
                  }`}
                >
                  {verrou ? <Lock className="h-3.5 w-3.5" /> : n}
                </span>
                <span
                  className={`pointer-events-none absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-sm transition-all ${
                    active
                      ? 'bg-violet-600 text-white opacity-100'
                      : 'bg-white/95 text-slate-700 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
                  }`}
                >
                  {zone.nom}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

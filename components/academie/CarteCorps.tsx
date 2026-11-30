'use client'

import { Lock } from 'lucide-react'
import { FIGURE, ZONES, parcoursDeZone, type ParcoursAcademie, type ZoneId } from '@/lib/academie'

/**
 * Le patient vu de dos, et un repère sur chaque région du corps. Un repère
 * porte l'anneau de progression du parcours de la zone ; il est éteint quand
 * la région n'a pas encore de parcours.
 */
export default function CarteCorps({
  parcours,
  choisie,
  onChoisir,
}: {
  parcours: ParcoursAcademie[]
  choisie: ZoneId | null
  onChoisir: (zone: ZoneId) => void
}) {
  return (
    <div
      className="relative mx-auto h-[480px] sm:h-[600px]"
      style={{ aspectRatio: `${FIGURE.ratio}` }}
    >
      {/* L'image et les repères flottent ensemble : un repère reste sous la
          souris, et sur la région qu'il désigne. */}
      <div className="academie-flotte absolute inset-0">
      {FIGURE.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={FIGURE.image}
          alt=""
          draggable={false}
          className="academie-figure absolute inset-0 h-full w-full select-none object-contain drop-shadow-[0_18px_30px_rgba(91,33,182,0.25)]"
        />
      ) : (
        <Silhouette />
      )}

      {ZONES.map((zone) => {
        const p = parcoursDeZone(zone, parcours)
        const pourcent = p && p.chapitres ? Math.round((p.termines / p.chapitres) * 100) : 0
        const active = choisie === zone.id
        const fini = p && p.chapitres > 0 && p.termines === p.chapitres
        return (
          <button
            key={zone.id}
            type="button"
            onClick={() => onChoisir(zone.id)}
            aria-label={`${zone.nom} : ${p ? `${pourcent} % terminé` : 'bientôt disponible'}`}
            aria-pressed={active}
            // Le bouton déborde le repère de 12 px de chaque côté : une cible
            // de 64 px, plus facile à viser que le repère seul. Le repère choisi
            // (ou survolé) passe devant ses voisins, avec son étiquette.
            className={`group absolute -translate-x-1/2 -translate-y-1/2 rounded-full p-3 hover:z-20 focus:outline-none ${active ? 'z-10' : ''}`}
            style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
          >
            <span className="relative block">
            {p && !fini && pourcent === 0 && (
              // Le halo s'agrandit en boucle : il ne doit pas compter comme
              // surface cliquable, sinon le curseur clignote à son passage.
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-violet-400/50" />
            )}
            <Anneau pourcent={pourcent} disponible={Boolean(p)} active={active} fini={Boolean(fini)} />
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

function Anneau({
  pourcent,
  disponible,
  active,
  fini,
}: {
  pourcent: number
  disponible: boolean
  active: boolean
  fini: boolean
}) {
  const r = 15
  const tour = 2 * Math.PI * r
  return (
    <span
      className={`relative flex h-10 w-10 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-110 ${
        active ? 'scale-110' : ''
      } ${
        disponible
          ? 'bg-white shadow-lg shadow-violet-500/30 ring-2 ring-white'
          : 'border-2 border-dashed border-violet-300 bg-white/80 backdrop-blur-sm'
      }`}
    >
      {disponible ? (
        <>
          <svg viewBox="0 0 40 40" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
            <circle cx="20" cy="20" r={r} fill="none" stroke="#ede9fe" strokeWidth="4" />
            <circle
              cx="20"
              cy="20"
              r={r}
              fill="none"
              stroke={fini ? '#10b981' : '#7c3aed'}
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={tour}
              strokeDashoffset={tour * (1 - pourcent / 100)}
              className="transition-[stroke-dashoffset] duration-700"
            />
          </svg>
          <span className={`text-[10px] font-bold tabular-nums ${fini ? 'text-emerald-600' : 'text-violet-700'}`}>
            {fini ? '✓' : `${pourcent}`}
          </span>
        </>
      ) : (
        <Lock className="h-3.5 w-3.5 text-violet-400" />
      )}
    </span>
  )
}

/** Silhouette vue de dos, en attendant l'illustration du patient. */
function Silhouette() {
  return (
    <svg viewBox="0 0 200 520" className="academie-figure absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="corps" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c4b5fd" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <g fill="url(#corps)" stroke="url(#corps)" strokeLinecap="round" opacity="0.9">
        <ellipse cx="100" cy="46" rx="25" ry="29" stroke="none" />
        <rect x="89" y="70" width="22" height="28" rx="9" stroke="none" />
        <path
          stroke="none"
          d="M52 100 Q100 88 148 100 Q162 104 160 124 L150 200 Q144 240 140 258 Q148 280 146 300 L54 300 Q52 280 60 258 Q56 240 50 200 L40 124 Q38 104 52 100 Z"
        />
        <path fill="none" strokeWidth="21" d="M46 112 Q32 170 31 200 Q27 250 25 288" />
        <path fill="none" strokeWidth="21" d="M154 112 Q168 170 169 200 Q173 250 175 288" />
        <circle cx="24" cy="300" r="11" stroke="none" />
        <circle cx="176" cy="300" r="11" stroke="none" />
        <path fill="none" strokeWidth="31" d="M80 292 Q75 380 78 420 Q78 465 77 496" />
        <path fill="none" strokeWidth="31" d="M120 292 Q125 380 122 420 Q122 465 123 496" />
        <ellipse cx="74" cy="508" rx="17" ry="8" stroke="none" />
        <ellipse cx="126" cy="508" rx="17" ry="8" stroke="none" />
      </g>
      {/* Le rachis, en pointillé, du cou au sacrum. */}
      <path d="M100 78 L100 292" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="2.5" strokeDasharray="2 6" strokeLinecap="round" />
    </svg>
  )
}

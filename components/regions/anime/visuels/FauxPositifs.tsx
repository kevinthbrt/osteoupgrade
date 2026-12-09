'use client'

import { useState } from 'react'
import type { VisuelFauxPositifs } from './types'

const N = 1000
const COLS = 50

/** Mille patients testés : la part de vrais malades parmi les tests positifs dépend de leur rareté. */
export default function FauxPositifs({ v }: { v: VisuelFauxPositifs }) {
  const [choix, setChoix] = useState(0)
  const prev = v.reglages[choix]?.prevalence ?? 0.01
  const malades = Math.round(N * prev)
  const vp = Math.round(malades * v.sensibilite)
  const fp = Math.round((N - malades) * (1 - v.specificite))
  const part = vp + fp ? Math.round((vp / (vp + fp)) * 100) : 0

  // Ordre des cases : vrais positifs, faux négatifs, faux positifs, puis les sains négatifs.
  const cases = Array.from({ length: N }, (_, i) =>
    i < vp ? 'vp' : i < malades ? 'fn' : i < malades + fp ? 'fp' : 'vn',
  )
  const couleur: Record<string, string> = { vp: '#7c3aed', fn: '#c4b5fd', fp: '#f59e0b', vn: '#e2e8f0' }
  const lignes = N / COLS

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
      <p className="text-slate-600">
        Un test sensible à <strong>{Math.round(v.sensibilite * 100)} %</strong> et spécifique à{' '}
        <strong>{Math.round(v.specificite * 100)} %</strong>, appliqué à mille patients.
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {v.reglages.map((r, i) => (
          <button
            key={r.label}
            type="button"
            onClick={() => setChoix(i)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              i === choix ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <svg viewBox={`0 0 ${COLS * 10} ${lignes * 10}`} className="mt-4 w-full" role="img" aria-label="Mille patients testés">
        {cases.map((c, i) => (
          <rect
            key={i}
            x={(i % COLS) * 10 + 1}
            y={Math.floor(i / COLS) * 10 + 1}
            width={8}
            height={8}
            rx={2}
            fill={couleur[c]}
            style={{ transition: 'fill 0.5s' }}
          />
        ))}
      </svg>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5"><i className="h-3 w-3 rounded-sm bg-violet-600" /> malades détectés ({vp})</span>
        <span className="inline-flex items-center gap-1.5"><i className="h-3 w-3 rounded-sm bg-violet-300" /> malades manqués ({malades - vp})</span>
        <span className="inline-flex items-center gap-1.5"><i className="h-3 w-3 rounded-sm bg-amber-500" /> fausses alertes ({fp})</span>
      </div>

      <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2.5 text-center text-slate-800">
        Sur <strong className="tabular-nums">{vp + fp}</strong> tests positifs,{' '}
        <strong className="tabular-nums text-violet-700">{vp}</strong> seulement sont de vrais malades, soit{' '}
        <strong className="tabular-nums text-violet-700">{part} %</strong>.
      </p>
    </div>
  )
}

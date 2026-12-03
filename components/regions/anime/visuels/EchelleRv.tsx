'use client'

import { useState } from 'react'
import type { VisuelEchelleRv } from './types'

/** Le verdict des repères du chapitre 3, selon le rapport qui s'applique. */
function verdict(rv: number): string {
  if (rv >= 10) return 'emporte la décision'
  if (rv >= 5) return 'pèse'
  if (rv >= 2) return 'oriente'
  if (rv > 0.5) return 'ne change presque rien'
  if (rv > 0.2) return 'oriente'
  if (rv > 0.1) return 'pèse'
  return 'emporte la décision'
}

const fr = (n: number, d = 1) => n.toLocaleString('fr-FR', { maximumFractionDigits: d })

function apres(pre: number, rv: number) {
  const cote = (pre / 100 / (1 - pre / 100)) * rv
  return Math.min(99.9, Math.max(0.1, (cote / (1 + cote)) * 100))
}

/**
 * Un test, deux rapports : RV+ s'applique si le test est positif, RV- s'il
 * est négatif. Probabilité avant, multipliée en cotes, probabilité après,
 * pour les deux issues côte à côte.
 */
export default function EchelleRv({ v }: { v: VisuelEchelleRv }) {
  const [choix, setChoix] = useState(0)
  const [pre, setPre] = useState(v.depart ?? 30)
  const t = v.tests[choix]
  if (!t) return null

  const issues = [
    { label: 'Si le test est positif', rv: t.rv_pos, nom: 'RV+', valeur: apres(pre, t.rv_pos), barre: 'bg-emerald-500' },
    { label: 'Si le test est négatif', rv: t.rv_neg, nom: 'RV−', valeur: apres(pre, t.rv_neg), barre: 'bg-sky-500' },
  ]

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
      <div className="flex flex-wrap gap-2">
        {v.tests.map((x, i) => (
          <button
            key={x.nom}
            type="button"
            onClick={() => setChoix(i)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              i === choix ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {x.nom}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-500">
        RV+ <strong className="tabular-nums text-emerald-700">{fr(t.rv_pos, 2)}</strong> · RV−{' '}
        <strong className="tabular-nums text-sky-700">{fr(t.rv_neg, 2)}</strong>
        {t.note && <> · {t.note}</>}
      </p>

      <label className="mt-4 block">
        <span className="flex items-baseline justify-between">
          <span className="font-semibold text-slate-800">Probabilité avant le test</span>
          <span className="text-lg font-bold tabular-nums text-violet-700">{pre} %</span>
        </span>
        <input
          type="range"
          min={1}
          max={90}
          value={pre}
          onChange={(e) => setPre(Number(e.target.value))}
          className="mt-2 w-full accent-violet-600"
        />
      </label>

      <div className="mt-4 space-y-3">
        {issues.map((b) => (
          <div key={b.nom}>
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-semibold text-slate-700">
                {b.label} <span className="font-normal text-slate-500">(× {b.nom} {fr(b.rv, 2)})</span>
              </span>
              <span className="text-base font-bold tabular-nums text-slate-900">{fr(b.valeur)} %</span>
            </div>
            <div className="relative mt-1 h-5 overflow-hidden rounded-full bg-slate-100">
              <div className={`h-full rounded-full transition-all duration-500 ${b.barre}`} style={{ width: `${b.valeur}%` }} />
              <span className="absolute inset-y-0 w-0.5 bg-violet-700" style={{ left: `${pre}%` }} aria-hidden />
            </div>
            <p className="mt-1 text-xs text-slate-500">Le résultat {verdict(b.rv)}.</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[11px] text-slate-500">Le trait violet marque la probabilité avant le test.</p>
    </div>
  )
}

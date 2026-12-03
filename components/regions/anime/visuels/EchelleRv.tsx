'use client'

import { useState } from 'react'
import type { VisuelEchelleRv } from './types'

const RVS = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20]

function verdict(rv: number): { texte: string; couleur: string } {
  if (rv >= 10) return { texte: 'Le test positif emporte la décision', couleur: 'bg-emerald-600' }
  if (rv >= 5) return { texte: 'Il pèse nettement', couleur: 'bg-emerald-500' }
  if (rv >= 2) return { texte: 'Il oriente', couleur: 'bg-amber-500' }
  if (rv > 0.5) return { texte: 'Il n’a presque rien changé', couleur: 'bg-slate-400' }
  if (rv > 0.2) return { texte: 'Le test négatif oriente', couleur: 'bg-amber-500' }
  if (rv > 0.1) return { texte: 'Le test négatif pèse nettement', couleur: 'bg-sky-500' }
  return { texte: 'Le test négatif écarte le diagnostic', couleur: 'bg-sky-600' }
}

const fr = (n: number) => n.toLocaleString('fr-FR', { maximumFractionDigits: 1 })

/** Probabilité avant le test, multipliée (en cotes) par le rapport de vraisemblance : la probabilité après. */
export default function EchelleRv({ v: _v }: { v: VisuelEchelleRv }) {
  const [pre, setPre] = useState(20)
  const [rv, setRv] = useState(10)
  const cote = (pre / 100 / (1 - pre / 100)) * rv
  const post = Math.min(99.9, Math.max(0.1, (cote / (1 + cote)) * 100))
  const v = verdict(rv)

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
      <label className="block">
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

      <div className="mt-4">
        <span className="font-semibold text-slate-800">Rapport de vraisemblance du résultat</span>
        <div className="mt-2 grid grid-cols-8 gap-1">
          {RVS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRv(r)}
              className={`rounded-lg px-1 py-2 text-xs font-bold tabular-nums transition ${
                r === rv ? 'bg-slate-900 text-white' : r < 1 ? 'bg-sky-50 text-sky-800 hover:bg-sky-100' : r > 1 ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {fr(r)}
            </button>
          ))}
        </div>
        <div className="mt-1 flex justify-between text-[11px] text-slate-500">
          <span>test négatif</span>
          <span>test positif</span>
        </div>
      </div>

      <div className="mt-5 space-y-2">
        {[
          { label: 'Avant', valeur: pre, classe: 'bg-slate-300' },
          { label: 'Après', valeur: post, classe: rv >= 1 ? 'bg-emerald-500' : 'bg-sky-500' },
        ].map((b) => (
          <div key={b.label} className="flex items-center gap-3">
            <span className="w-12 shrink-0 text-xs font-semibold text-slate-500">{b.label}</span>
            <div className="h-6 flex-1 overflow-hidden rounded-full bg-slate-100">
              <div className={`h-full rounded-full transition-all duration-500 ${b.classe}`} style={{ width: `${b.valeur}%` }} />
            </div>
            <span className="w-14 shrink-0 text-right font-bold tabular-nums text-slate-800">{fr(b.valeur)} %</span>
          </div>
        ))}
      </div>

      <p className={`mt-4 rounded-lg px-3 py-2 text-center font-semibold text-white transition-colors ${v.couleur}`}>{v.texte}</p>
    </div>
  )
}

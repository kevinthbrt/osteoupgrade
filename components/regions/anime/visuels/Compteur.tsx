'use client'

import { useState } from 'react'
import type { Ton, VisuelCompteur } from './types'

const TONS: Record<Ton, string> = {
  alerte: 'bg-rose-600 text-white',
  attention: 'bg-amber-500 text-white',
  calme: 'bg-emerald-600 text-white',
}

/** Des critères à cocher : le verdict suit le nombre coché. */
export default function Compteur({ v }: { v: VisuelCompteur }) {
  const [coches, setCoches] = useState<boolean[]>(() => v.items.map(() => false))
  const n = coches.filter(Boolean).length
  const fort = v.si_fort && v.items.some((it, i) => it.fort && coches[i])
  const palier = [...v.paliers].sort((a, b) => b.min - a.min).find((p) => n >= p.min)
  const verdict = fort ? v.si_fort! : palier

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
      {v.intro && <p className="mb-3 font-medium text-slate-800">{v.intro}</p>}
      <ul className="space-y-2">
        {v.items.map((it, i) => (
          <li key={it.label}>
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 transition ${
                coches[i] ? 'border-violet-300 bg-violet-50' : 'border-slate-200 hover:border-violet-200'
              }`}
            >
              <input
                type="checkbox"
                checked={coches[i]}
                onChange={() => setCoches((c) => c.map((x, j) => (j === i ? !x : x)))}
                className="mt-0.5 h-4 w-4 shrink-0 accent-violet-600"
              />
              <span className="text-slate-800">{it.label}</span>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
        <span>
          <strong className="tabular-nums text-slate-900">{n}</strong> sur {v.items.length}
        </span>
        {n > 0 && (
          <button type="button" onClick={() => setCoches(v.items.map(() => false))} className="rounded-lg px-2 py-1 font-medium hover:bg-slate-100">
            Tout décocher
          </button>
        )}
      </div>
      {verdict && (
        <p key={verdict.texte} className={`visuel-entre mt-3 rounded-lg px-3 py-2.5 font-medium ${verdict.ton ? TONS[verdict.ton] : 'bg-slate-100 text-slate-700'}`}>
          {verdict.texte}
        </p>
      )}
    </div>
  )
}

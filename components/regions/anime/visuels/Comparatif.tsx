'use client'

import { useState } from 'react'
import type { VisuelComparatif } from './types'

/** Deux tableaux qui se ressemblent, comparés point par point : chaque clic révèle le critère suivant. */
export default function Comparatif({ v }: { v: VisuelComparatif }) {
  const [vus, setVus] = useState(1)
  const fini = vus >= v.lignes.length

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="grid grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)] text-sm">
        <div className="bg-slate-50 px-3 py-2.5" />
        <div className="bg-violet-600 px-3 py-2.5 font-semibold text-white">{v.colonnes[0]}</div>
        <div className="bg-amber-500 px-3 py-2.5 font-semibold text-white">{v.colonnes[1]}</div>
        {v.lignes.slice(0, vus).map((l, i) => (
          <div key={l.critere} className="contents">
            <div className={`visuel-entre bg-slate-50 px-3 py-3 font-semibold text-slate-700 ${i ? 'border-t border-slate-200' : ''}`}>
              {l.critere}
            </div>
            <div className={`visuel-entre bg-violet-50/60 px-3 py-3 text-slate-800 ${i ? 'border-t border-violet-100' : ''}`}>{l.a}</div>
            <div className={`visuel-entre bg-amber-50/60 px-3 py-3 text-slate-800 ${i ? 'border-t border-amber-100' : ''}`}>{l.b}</div>
          </div>
        ))}
      </div>
      {fini && v.pied && (
        <p className="visuel-entre border-t border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-700">{v.pied}</p>
      )}
      <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-3 py-2.5 text-xs text-slate-500">
        <span>
          {Math.min(vus, v.lignes.length)} critère{vus > 1 ? 's' : ''} sur {v.lignes.length}
        </span>
        {!fini ? (
          <div className="flex gap-2">
            <button type="button" onClick={() => setVus(v.lignes.length)} className="rounded-lg px-2.5 py-1.5 font-medium text-slate-500 hover:bg-slate-100">
              Tout afficher
            </button>
            <button
              type="button"
              onClick={() => setVus((n) => n + 1)}
              className="rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white hover:bg-slate-700"
            >
              Critère suivant
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setVus(1)} className="rounded-lg px-2.5 py-1.5 font-medium text-slate-500 hover:bg-slate-100">
            Recommencer
          </button>
        )}
      </div>
    </div>
  )
}

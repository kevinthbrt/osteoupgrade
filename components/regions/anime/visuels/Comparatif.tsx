'use client'

import { useState } from 'react'
import type { VisuelComparatif } from './types'

const TETES = ['bg-violet-600', 'bg-amber-500', 'bg-sky-600', 'bg-emerald-600']
const CASES = ['bg-violet-50/60', 'bg-amber-50/60', 'bg-sky-50/60', 'bg-emerald-50/60']
const PASTILLES = ['bg-violet-600', 'bg-amber-500', 'bg-sky-600', 'bg-emerald-600']

/** Colonnes comparées point par point : chaque clic révèle le critère suivant. */
export default function Comparatif({ v, complet = false }: { v: Pick<VisuelComparatif, 'colonnes' | 'lignes' | 'pied'>; complet?: boolean }) {
  const [etat, setVus] = useState(1)
  const vus = complet ? v.lignes.length : etat
  const anim = complet ? '' : 'visuel-entre '
  const fini = vus >= v.lignes.length
  const n = v.colonnes.length
  const valeurs = (l: VisuelComparatif['lignes'][number]) => l.valeurs ?? [l.a ?? '', l.b ?? '']
  const lignes = v.lignes.slice(0, vus)

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white break-inside-avoid">
      {/* Grand écran : un vrai tableau. */}
      <div
        className="hidden text-sm sm:grid print:grid"
        style={{ gridTemplateColumns: `minmax(0,0.8fr) repeat(${n}, minmax(0,1fr))` }}
      >
        <div className="bg-slate-50 px-3 py-2.5" />
        {v.colonnes.map((c, j) => (
          <div key={c} className={`${TETES[j % 4]} px-3 py-2.5 font-semibold text-white`}>
            {c}
          </div>
        ))}
        {lignes.map((l, i) => (
          <div key={l.critere} className="contents">
            <div className={`${anim}bg-slate-50 px-3 py-3 font-semibold text-slate-700 ${i ? 'border-t border-slate-200' : ''}`}>
              {l.critere}
            </div>
            {valeurs(l).map((x, j) => (
              <div key={j} className={`${anim}${CASES[j % 4]} px-3 py-3 text-slate-800 ${i ? 'border-t border-slate-100' : ''}`}>
                {x}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Mobile : un bloc par critère, une ligne par colonne. */}
      <div className="divide-y divide-slate-100 text-sm sm:hidden print:hidden">
        <div className="flex flex-wrap gap-x-3 gap-y-1 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700">
          {v.colonnes.map((c, j) => (
            <span key={c} className="inline-flex items-center gap-1.5">
              <i className={`h-2.5 w-2.5 rounded-full ${PASTILLES[j % 4]}`} />
              {c}
            </span>
          ))}
        </div>
        {lignes.map((l) => (
          <div key={l.critere} className={`${anim}px-3 py-3`}>
            <p className="font-semibold text-slate-900">{l.critere}</p>
            <ul className="mt-1.5 space-y-1.5">
              {valeurs(l).map((x, j) => (
                <li key={j} className="flex gap-2 text-slate-700">
                  <i className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${PASTILLES[j % 4]}`} aria-hidden />
                  <span>
                    <span className="sr-only">{v.colonnes[j]} : </span>
                    {x}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {fini && v.pied && (
        <p className={`${anim}border-t border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-700`}>{v.pied}</p>
      )}
      {!complet && (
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
              onClick={() => setVus((k) => k + 1)}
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
      )}
    </div>
  )
}

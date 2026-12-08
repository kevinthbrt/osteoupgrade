'use client'

import { useState } from 'react'
import type { VisuelFrise } from './types'

/** Une séquence qui se dévoile étape par étape. */
export default function Frise({ v, complet = false }: { v: Pick<VisuelFrise, 'etapes'>; complet?: boolean }) {
  const [etat, setVues] = useState(1)
  const vues = complet ? v.etapes.length : etat
  const fini = vues >= v.etapes.length

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <ol className="relative space-y-3">
        {v.etapes.slice(0, vues).map((e, i) => (
          <li key={e.titre} className={`relative flex gap-3 break-inside-avoid ${complet ? '' : 'visuel-entre'}`}>
            {i < vues - 1 && <span className="absolute left-[15px] top-8 h-[calc(100%-12px)] w-0.5 bg-violet-200" aria-hidden />}
            <span
              className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                e.ton === 'alerte'
                  ? 'bg-rose-600 text-white'
                  : e.ton === 'calme'
                    ? 'bg-emerald-600 text-white'
                    : e.accent || e.ton === 'attention'
                      ? 'bg-amber-500 text-white'
                      : 'bg-violet-600 text-white'
              }`}
            >
              {i + 1}
            </span>
            <div className="min-w-0 pt-1">
              <p className="font-semibold text-slate-900">{e.titre}</p>
              {e.texte && <p className="mt-0.5 text-sm text-slate-600">{e.texte}</p>}
            </div>
          </li>
        ))}
      </ol>
      {!complet && (
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span>
          Étape {Math.min(vues, v.etapes.length)} sur {v.etapes.length}
        </span>
        {!fini ? (
          <div className="flex gap-2">
            <button type="button" onClick={() => setVues(v.etapes.length)} className="rounded-lg px-2.5 py-1.5 font-medium text-slate-500 hover:bg-slate-100">
              Tout afficher
            </button>
            <button
              type="button"
              onClick={() => setVues((n) => n + 1)}
              className="rounded-lg bg-slate-900 px-3 py-1.5 font-semibold text-white hover:bg-slate-700"
            >
              Étape suivante
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setVues(1)} className="rounded-lg px-2.5 py-1.5 font-medium text-slate-500 hover:bg-slate-100">
            Recommencer
          </button>
        )}
      </div>
      )}
    </div>
  )
}

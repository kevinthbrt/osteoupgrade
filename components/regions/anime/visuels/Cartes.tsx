'use client'

import { useState } from 'react'
import type { VisuelCartes } from './types'

/** Des cartes à retourner : on devine avant de lire. */
export default function Cartes({ v }: { v: VisuelCartes }) {
  const [ouvertes, setOuvertes] = useState<boolean[]>(() => v.cartes.map(() => false))
  const toutes = ouvertes.every(Boolean)
  const colonnes = v.cartes.length === 4 ? 'sm:grid-cols-2' : v.cartes.length >= 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
      {v.intro && <p className="mb-3 font-medium text-slate-800">{v.intro}</p>}
      <div className={`grid gap-3 ${colonnes}`}>
        {v.cartes.map((c, i) => {
          const ouverte = ouvertes[i]
          // Une carte sans texte au dos reste une simple étiquette : rien à retourner.
          if (!c.texte?.trim()) {
            return (
              <div key={c.titre} className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
                {c.emoji && <span className="text-xl leading-none">{c.emoji}</span>}
                <span className="font-semibold text-slate-900">{c.titre}</span>
              </div>
            )
          }
          return (
            <button
              key={c.titre}
              type="button"
              aria-expanded={ouverte}
              onClick={() => setOuvertes((o) => o.map((x, j) => (j === i ? !x : x)))}
              className={`flex min-h-[8rem] flex-col justify-start rounded-xl border p-4 text-left transition ${
                ouverte ? 'border-violet-200 bg-violet-50' : 'border-slate-200 bg-slate-50 hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-sm'
              }`}
            >
              <span className="flex items-start gap-2">
                {c.emoji && <span className="text-xl leading-none">{c.emoji}</span>}
                <span className="font-semibold text-slate-900">{c.titre}</span>
              </span>
              {ouverte ? (
                <span className="visuel-entre mt-2 block text-slate-700">{c.texte}</span>
              ) : (
                <span className="mt-3 block text-xs font-medium text-violet-700">Retourner la carte</span>
              )}
            </button>
          )
        })}
      </div>
      {!toutes && (
        <button
          type="button"
          onClick={() => setOuvertes(v.cartes.map(() => true))}
          className="mt-3 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100"
        >
          Tout retourner
        </button>
      )}
    </div>
  )
}

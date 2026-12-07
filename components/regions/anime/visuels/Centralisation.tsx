'use client'

import { useState } from 'react'
import type { VisuelCentralisation } from './types'

/**
 * Silhouette de dos, schématique : la zone douloureuse suit les répétitions.
 * Niveau d'extension distale : 0 lombaire seul, 1 fesse, 2 cuisse, 3 mollet.
 */
const REPONSES = {
  centralisation: { label: 'Centralisation', depart: 3, pas: -1, lombaire: 1, bilan: 'La douleur remonte vers le rachis, même si le dos fait plus mal : bon signe, la direction est trouvée.', couleur: 'bg-emerald-600' },
  peripherisation: { label: 'Périphérisation', depart: 1, pas: 1, lombaire: 0, bilan: 'La douleur descend dans la jambe : cette direction est à éviter.', couleur: 'bg-rose-600' },
  stable: { label: 'Absence de changement', depart: 2, pas: 0, lombaire: 0, bilan: 'Rien ne bouge : pas de préférence directionnelle dans ce mouvement, on en essaie un autre.', couleur: 'bg-slate-500' },
} as const
type Cle = keyof typeof REPONSES

const SERIES = 3

const ZONES = [
  { niveau: 1, cx: 128, cy: 178, rx: 18, ry: 14 },
  { niveau: 2, cx: 126, cy: 236, rx: 13, ry: 30 },
  { niveau: 3, cx: 124, cy: 312, rx: 10, ry: 26 },
]

export default function Centralisation({ v: _v }: { v: VisuelCentralisation }) {
  const [cle, setCle] = useState<Cle>('centralisation')
  const [series, setSeries] = useState(0)
  const r = REPONSES[cle]
  const niveau = Math.max(0, Math.min(3, r.depart + r.pas * series))
  const lombaire = 0.45 + (r.lombaire * series) / (SERIES * 2)
  const fini = series >= SERIES

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
      <div className="flex flex-wrap gap-2">
        {(Object.keys(REPONSES) as Cle[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              setCle(k)
              setSeries(0)
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              k === cle ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {REPONSES[k].label}
          </button>
        ))}
      </div>

      <div className="mt-3 grid items-center gap-4 sm:grid-cols-[180px_minmax(0,1fr)]">
        <svg viewBox="40 0 160 360" className="mx-auto h-72 w-auto" role="img" aria-label="Topographie de la douleur">
          <defs>
            <radialGradient id="douleur">
              <stop offset="0%" stopColor="#e11d48" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#e11d48" stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* silhouette de dos */}
          <g fill="#ede9fe" stroke="#a78bfa" strokeWidth="2">
            <circle cx="120" cy="30" r="20" />
            <path d="M84 62 Q120 54 156 62 L152 118 Q146 140 152 162 L150 186 L90 186 L88 162 Q94 140 88 118 Z" />
            <path d="M80 66 Q70 104 66 152 L75 154 Q80 110 88 84 Z" />
            <path d="M160 66 Q170 104 174 152 L165 154 Q160 110 152 84 Z" />
            <path d="M92 180 L100 350 L116 350 L119 190 Z" />
            <path d="M148 180 L140 350 L124 350 L121 190 Z" />
          </g>
          <line x1="120" y1="62" x2="120" y2="170" stroke="#c4b5fd" strokeWidth="2" strokeDasharray="4 4" />
          {/* douleur lombaire */}
          <ellipse cx="120" cy="150" rx="28" ry="18" fill="url(#douleur)" style={{ opacity: lombaire, transition: 'opacity 0.6s' }} />
          {/* douleur référée dans la jambe droite (à droite de l'image) */}
          {ZONES.map((z) => (
            <ellipse
              key={z.niveau}
              cx={z.cx + 6}
              cy={z.cy}
              rx={z.rx}
              ry={z.ry}
              fill="url(#douleur)"
              style={{ opacity: niveau >= z.niveau ? 1 : 0, transition: 'opacity 0.6s' }}
            />
          ))}
        </svg>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Série {series} sur {SERIES} · dix à quinze répétitions
          </p>
          <div className="mt-2 flex gap-1.5">
            {Array.from({ length: SERIES }, (_, i) => (
              <span key={i} className={`h-2 flex-1 rounded-full ${i < series ? 'bg-violet-600' : 'bg-slate-200'}`} />
            ))}
          </div>
          {fini ? (
            <p className={`visuel-entre mt-4 rounded-lg px-3 py-2.5 font-medium text-white ${r.couleur}`}>{r.bilan}</p>
          ) : (
            <p className="mt-4 text-slate-600">Le patient répète le mouvement de fin d’amplitude. Observez où se trouve la douleur.</p>
          )}
          <div className="mt-4 flex gap-2">
            {!fini ? (
              <button
                type="button"
                onClick={() => setSeries((n) => n + 1)}
                className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-700"
              >
                Faire répéter
              </button>
            ) : (
              <button type="button" onClick={() => setSeries(0)} className="rounded-lg px-3 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100">
                Recommencer
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

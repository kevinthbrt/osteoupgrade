'use client'

import { useState } from 'react'
import { Check, ChevronDown, Lock, Medal } from 'lucide-react'
import { imagePersonnage, type PersonnageId } from '@/lib/personnages'

/**
 * Une partie du parcours : son personnage, son avancement et ses chapitres.
 * Seule la partie en cours est dépliée : les autres se lisent comme les
 * étapes d'une carte, et s'ouvrent d'un clic.
 */
export default function CartePartie({
  rang,
  part,
  etat,
  faits,
  total,
  visage,
  couverture,
  badge,
  children,
}: {
  rang: number
  part: string
  etat: 'fait' | 'courant' | 'avenir'
  faits: number
  total: number
  visage?: [PersonnageId, string]
  couverture?: string
  badge?: string
  children: React.ReactNode
}) {
  const [ouvert, setOuvert] = useState(etat === 'courant')
  const pourcent = total ? Math.round((faits / total) * 100) : 0
  return (
    <section
      className={`overflow-hidden rounded-3xl border bg-white transition-shadow ${
        etat === 'courant' ? 'border-violet-300 shadow-lg shadow-violet-500/10' : 'border-slate-200'
      }`}
    >
      {/* Sur téléphone, la couverture passe en bandeau au-dessus de l’en-tête. */}
      {couverture && (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden
          onClick={() => setOuvert((o) => !o)}
          className="relative block h-24 w-full overflow-hidden sm:hidden"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={couverture}
            alt=""
            loading="lazy"
            className={`h-full w-full object-cover object-[center_30%] ${etat === 'avenir' ? 'opacity-40 grayscale' : ''}`}
          />
          <span className="absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white/70 to-transparent" />
        </button>
      )}
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        className={`relative flex w-full items-center gap-4 overflow-hidden p-4 text-left sm:min-h-[7.5rem] sm:p-5 ${
          etat === 'courant' ? 'bg-gradient-to-r from-violet-50 to-fuchsia-50' : ''
        }`}
      >
        {/* La couverture de la partie, fondue vers la gauche pour garder le texte lisible. */}
        {couverture && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={couverture}
              alt=""
              loading="lazy"
              className={`pointer-events-none absolute inset-y-0 right-0 hidden h-full w-1/2 object-cover object-[center_30%] sm:block ${
                etat === 'avenir' ? 'opacity-40 grayscale' : ''
              }`}
            />
            <span
              aria-hidden
              className={`pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 bg-gradient-to-r sm:block ${
                etat === 'courant' ? 'from-fuchsia-50 via-fuchsia-50/40' : 'from-white via-white/40'
              } to-transparent`}
            />
          </>
        )}
        <span
          className={`relative z-10 flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl ${
            etat === 'fait' ? 'bg-emerald-50' : etat === 'courant' ? 'bg-white shadow-sm' : 'bg-slate-50'
          }`}
        >
          {visage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imagePersonnage(visage[0], visage[1])}
              alt=""
              className={`h-12 w-12 object-contain ${etat === 'avenir' ? 'opacity-50 grayscale' : ''}`}
            />
          )}
          {etat === 'fait' && (
            <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white ring-2 ring-white">
              <Check className="h-3 w-3" />
            </span>
          )}
        </span>
        <div className="relative z-10 min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">Partie {rang}</p>
          <h2 className="truncate text-lg font-bold text-slate-900">{part}</h2>
          <div className="mt-1.5 flex items-center gap-3">
            <div className="h-1.5 w-full max-w-[220px] overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${etat === 'fait' ? 'bg-emerald-500' : 'bg-gradient-to-r from-violet-500 to-fuchsia-500'}`}
                style={{ width: `${pourcent}%` }}
              />
            </div>
            <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-500">
              {faits}/{total}
            </span>
          </div>
        </div>
        {badge && (
          <span
            className={`relative z-10 hidden shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm sm:inline-flex ${
              etat === 'fait' ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-400'
            }`}
          >
            {etat === 'fait' ? <Medal className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
            {badge}
          </span>
        )}
        <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/90 shadow-sm">
          <ChevronDown className={`h-5 w-5 text-slate-500 transition-transform ${ouvert ? 'rotate-180' : ''}`} />
        </span>
      </button>
      {ouvert && <div className="space-y-1 border-t border-slate-100 p-2 sm:p-3">{children}</div>}
    </section>
  )
}

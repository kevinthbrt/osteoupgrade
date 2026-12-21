'use client'

import { useEffect, useState } from 'react'
import { ChevronDown, ShieldCheck, ShieldX } from 'lucide-react'

const CLE = 'tests-guide-replie'

/**
 * « Comment lire les valeurs » : l'ostéopathe de l'Académie rappelle ce que
 * disent Se, Sp et les RV. Replié, il ne garde qu'une ligne ; le choix est
 * retenu dans le navigateur.
 */
export default function GuideValeurs() {
  const [replie, setReplie] = useState(false)

  useEffect(() => {
    setReplie(localStorage.getItem(CLE) === '1')
  }, [])

  const basculer = () => {
    setReplie((r) => {
      localStorage.setItem(CLE, r ? '0' : '1')
      return !r
    })
  }

  return (
    <section className="relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-br from-violet-50 via-white to-fuchsia-50">
      <button
        type="button"
        onClick={basculer}
        aria-expanded={!replie}
        className="flex w-full items-center gap-3 px-5 py-4 text-left"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/personnages/osteo/attention.webp"
          alt=""
          className={`shrink-0 rounded-full bg-white object-cover object-top ring-2 ring-violet-200 transition-all ${replie ? 'h-10 w-10' : 'h-0 w-0 opacity-0 sm:h-10 sm:w-10 sm:opacity-100'}`}
        />
        <span className="flex-1">
          <span className="block font-bold text-slate-900">Comment lire les valeurs</span>
          <span className="block text-sm text-slate-500">Sensibilité, spécificité, rapports de vraisemblance : l’essentiel en une minute.</span>
        </span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-violet-500 transition-transform ${replie ? '' : 'rotate-180'}`} />
      </button>

      {!replie && (
        <div className="grid items-end gap-4 px-5 pb-5 md:grid-cols-[minmax(0,1fr)_170px]">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-white p-4 ring-1 ring-sky-100">
              <p className="flex items-center gap-1.5 text-sm font-bold text-sky-800">
                <ShieldX className="h-4 w-4" />
                Pour exclure : un test sensible
              </p>
              <p className="mt-1.5 text-sm text-slate-600">
                La <strong>sensibilité</strong> (Se) est la part des patients atteints que le test détecte. Très sensible,
                un test <strong>négatif</strong> rend le diagnostic peu probable.
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Le <strong>RV-</strong> le chiffre : sous 0,2 il exclut modérément, sous 0,1 fortement.
              </p>
            </div>
            <div className="rounded-2xl bg-white p-4 ring-1 ring-emerald-100">
              <p className="flex items-center gap-1.5 text-sm font-bold text-emerald-800">
                <ShieldCheck className="h-4 w-4" />
                Pour confirmer : un test spécifique
              </p>
              <p className="mt-1.5 text-sm text-slate-600">
                La <strong>spécificité</strong> (Sp) est la part des patients indemnes chez qui le test reste négatif. Très
                spécifique, un test <strong>positif</strong> rend le diagnostic probable.
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Le <strong>RV+</strong> le chiffre : au-delà de 5 il confirme modérément, au-delà de 10 fortement.
              </p>
            </div>
            <p className="text-xs text-slate-500 sm:col-span-2">
              Les badges « Pour confirmer » et « Pour exclure » reprennent ces seuils (Jaeschke et coll., JAMA 1994). Sans
              RV, ils s’appuient sur une Sp ou une Se d’au moins 90 %. Un test isolé tranche rarement : les clusters
              combinent plusieurs tests pour gagner en précision.
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/personnages/osteo/attention.webp"
            alt=""
            className="mx-auto hidden h-56 w-auto object-contain drop-shadow-xl md:block"
          />
        </div>
      )}
    </section>
  )
}

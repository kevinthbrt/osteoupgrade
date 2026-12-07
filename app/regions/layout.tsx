'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import AuthLayout from '@/components/AuthLayout'
import { chargerAccesAcademie } from '@/lib/academie-acces'
import { GraduationCap, Loader2, Lock } from 'lucide-react'

/**
 * Verrou de l'Académie : tant qu'aucun parcours n'est publié, seuls les
 * administrateurs et les testeurs entrent. Les autres comptes, arrivés par un
 * lien direct, voient un écran « Bientôt disponible ». La RLS protège de
 * toute façon le contenu : cet écran évite seulement une page vide.
 */
export default function RegionsLayout({ children }: { children: React.ReactNode }) {
  const [etat, setEtat] = useState<'chargement' | 'ouverte' | 'fermee'>('chargement')

  useEffect(() => {
    chargerAccesAcademie()
      .then((a) => setEtat(a.ouverte ? 'ouverte' : 'fermee'))
      .catch(() => setEtat('fermee'))
  }, [])

  if (etat === 'ouverte') return <>{children}</>

  return (
    <AuthLayout>
      {etat === 'chargement' ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
        </div>
      ) : (
        <div className="mx-auto max-w-xl py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
            <GraduationCap className="h-8 w-8" />
          </div>
          <p className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-slate-600">
            <Lock className="h-3.5 w-3.5" />
            Bientôt disponible
          </p>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">L’Académie arrive</h1>
          <p className="mt-3 text-slate-600">
            Des parcours par région pour trier, reconnaître, traiter et savoir quand passer la main. Ils
            sont en cours de finition : vous serez prévenu à leur ouverture.
          </p>
          <Link
            href="/dashboard"
            className="mt-8 inline-flex items-center rounded-xl bg-violet-600 px-5 py-2.5 font-semibold text-white hover:bg-violet-700"
          >
            Retour au tableau de bord
          </Link>
        </div>
      )}
    </AuthLayout>
  )
}

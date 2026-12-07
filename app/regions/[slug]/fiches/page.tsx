'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import AuthLayout from '@/components/AuthLayout'
import FreeUserBanner from '@/components/FreeUserBanner'
import { useFiches } from '@/components/regions/fiches/useFiches'
import { imagePersonnage } from '@/lib/personnages'
import { LIBELLE_TYPE, type Fiche } from '@/lib/fiches'
import { ArrowLeft, ChevronRight, FileText, Loader2, Lock, Search, Zap } from 'lucide-react'

function vignette(fiche: Fiche) {
  if (!fiche.personnage) return null
  const [id, expression] = fiche.personnage.split('/')
  return imagePersonnage(id, expression)
}

function CarteFiche({ fiche, slug }: { fiche: Fiche; slug: string }) {
  const image = vignette(fiche)
  const antiseche = fiche.kind === 'antiseche'
  return (
    <Link
      href={`/regions/${slug}/fiches/${fiche.slug}`}
      className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-md"
    >
      <span
        className={`flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl ${
          antiseche ? 'bg-amber-100 text-amber-700' : 'bg-violet-100 text-violet-700'
        }`}
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" className="h-12 w-auto object-contain" />
        ) : antiseche ? (
          <Zap className="h-6 w-6" />
        ) : (
          <FileText className="h-6 w-6" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-slate-900 group-hover:text-violet-700">{fiche.title}</span>
        {fiche.subtitle && <span className="mt-0.5 block text-sm text-slate-500">{fiche.subtitle}</span>}
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 text-slate-300 group-hover:text-violet-500" />
    </Link>
  )
}

export default function FichesPage() {
  const { slug } = useParams<{ slug: string }>()
  const { chargement, donnees } = useFiches(slug)
  const [recherche, setRecherche] = useState('')

  const filtrees = useMemo(() => {
    const q = recherche
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
    if (!donnees) return []
    if (!q) return donnees.fiches
    return donnees.fiches.filter((f) =>
      `${f.title} ${f.subtitle || ''}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .includes(q)
    )
  }, [donnees, recherche])

  if (chargement) {
    return (
      <AuthLayout>
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
        </div>
      </AuthLayout>
    )
  }

  if (!donnees) {
    return (
      <AuthLayout>
        <p className="py-16 text-center text-slate-500">Parcours introuvable.</p>
      </AuthLayout>
    )
  }

  const antiseches = filtrees.filter((f) => f.kind === 'antiseche')
  const pathologies = filtrees.filter((f) => f.kind === 'pathologie')

  return (
    <AuthLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        {!donnees.abonne && <FreeUserBanner />}

        <Link
          href={`/regions/${donnees.module.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          {donnees.module.title}
        </Link>

        <header className="relative overflow-hidden rounded-3xl bg-slate-950 p-6 text-white shadow-xl sm:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-violet-600/40 blur-3xl" />
          <div className="relative">
            <p className="text-sm font-semibold uppercase tracking-widest text-violet-300">Fiches mémoire</p>
            <h1 className="mt-2 text-3xl font-bold leading-tight">L’essentiel, à relire avant de consulter</h1>
            <p className="mt-2 max-w-2xl text-slate-300">
              Une fiche par pathologie et des antisèches pour l’examen : ce qui oriente, ce qui inquiète, ce
              qu’on fait. Chaque fiche renvoie au chapitre qui l’explique.
            </p>
          </div>
        </header>

        {donnees.fiches.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center">
            <Lock className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-3 font-semibold text-slate-900">
              {donnees.abonne ? 'Les fiches de ce parcours arrivent bientôt.' : 'Les fiches mémoire sont réservées aux abonnés OsteoUpgrade.'}
            </p>
          </div>
        ) : (
          <>
            <label className="relative block">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                placeholder="Chercher une fiche"
                className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              />
            </label>

            {antiseches.length > 0 && (
              <section className="space-y-3">
                <h2 className="flex items-center gap-2 font-bold text-slate-900">
                  <Zap className="h-5 w-5 text-amber-500" />
                  {LIBELLE_TYPE.antiseche}s
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {antiseches.map((f) => (
                    <CarteFiche key={f.id} fiche={f} slug={donnees.module.slug} />
                  ))}
                </div>
              </section>
            )}

            {pathologies.length > 0 && (
              <section className="space-y-3">
                <h2 className="flex items-center gap-2 font-bold text-slate-900">
                  <FileText className="h-5 w-5 text-violet-600" />
                  {LIBELLE_TYPE.pathologie}s
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {pathologies.map((f) => (
                    <CarteFiche key={f.id} fiche={f} slug={donnees.module.slug} />
                  ))}
                </div>
              </section>
            )}

            {filtrees.length === 0 && <p className="text-center text-sm text-slate-500">Aucune fiche ne correspond.</p>}
          </>
        )}
      </div>
    </AuthLayout>
  )
}

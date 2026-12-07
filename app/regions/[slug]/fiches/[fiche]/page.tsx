'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import AuthLayout from '@/components/AuthLayout'
import BlocsFiche from '@/components/regions/fiches/BlocsFiche'
import { useFiches } from '@/components/regions/fiches/useFiches'
import { imagePersonnage } from '@/lib/personnages'
import { LIBELLE_TYPE } from '@/lib/fiches'
import { ArrowLeft, BookOpen, Loader2, Printer } from 'lucide-react'

export default function FichePage() {
  const { slug, fiche: ficheSlug } = useParams<{ slug: string; fiche: string }>()
  const { chargement, donnees } = useFiches(slug)

  if (chargement) {
    return (
      <AuthLayout>
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
        </div>
      </AuthLayout>
    )
  }

  const fiche = donnees?.fiches.find((f) => f.slug === ficheSlug)
  if (!donnees || !fiche) {
    return (
      <AuthLayout>
        <div className="py-16 text-center">
          <p className="text-slate-500">
            {donnees && !donnees.abonne ? 'Les fiches mémoire sont réservées aux abonnés OsteoUpgrade.' : 'Fiche introuvable.'}
          </p>
          <Link href={`/regions/${slug}/fiches`} className="mt-4 inline-block font-semibold text-violet-700">
            Toutes les fiches
          </Link>
        </div>
      </AuthLayout>
    )
  }

  const [id, expression] = (fiche.personnage || '').split('/')
  const image = fiche.personnage ? imagePersonnage(id, expression) : null
  // Une fiche à remplir s'imprime sans son pied de page, pour tenir sur un recto-verso.
  const aRemplir = fiche.blocs.some((b) => b.type === 'tableau' && b.saisie)
  const misAJour = new Date(fiche.updated_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <AuthLayout>
      <article className={`fiche-memoire mx-auto max-w-4xl space-y-5 print:space-y-3 ${aRemplir ? '' : 'fiche-compacte'}`}>
        <div className="flex items-center justify-between gap-3 print:hidden">
          <Link
            href={`/regions/${donnees.module.slug}/fiches`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Toutes les fiches
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:border-violet-300 hover:text-violet-700"
          >
            <Printer className="h-4 w-4" />
            Imprimer
          </button>
        </div>

        <header className="flex items-center gap-5 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 print:rounded-xl print:p-3">
          {image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" className="h-28 w-auto shrink-0 object-contain sm:h-36 print:h-20" />
          )}
          <div className="min-w-0">
            <p className={`text-xs font-bold uppercase tracking-widest ${fiche.kind === 'antiseche' ? 'text-amber-600' : 'text-violet-600'}`}>
              {LIBELLE_TYPE[fiche.kind]} · {donnees.module.title}
            </p>
            <h1 className="mt-1 text-2xl font-bold leading-tight text-slate-900 sm:text-3xl print:text-xl">{fiche.title}</h1>
            {fiche.subtitle && <p className="mt-1 text-slate-600">{fiche.subtitle}</p>}
          </div>
        </header>

        <BlocsFiche blocs={fiche.blocs} />

        <footer className={`space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm break-inside-avoid print:break-inside-auto print:p-2 print:text-[10px] ${aRemplir ? 'print:hidden' : ''}`}>
          {fiche.chapitres.length > 0 && (
            <div className="print:hidden">
              <p className="mb-1.5 flex items-center gap-1.5 font-semibold text-slate-900">
                <BookOpen className="h-4 w-4 text-violet-600" />
                Vu dans
              </p>
              <div className="flex flex-wrap gap-2">
                {fiche.chapitres.map((c) => (
                  <Link
                    key={c}
                    href={`/regions/${donnees.module.slug}/${c}`}
                    className="rounded-full bg-white px-3 py-1 font-medium text-violet-700 ring-1 ring-violet-200 hover:bg-violet-50"
                  >
                    {donnees.chapitres[c] || c}
                  </Link>
                ))}
              </div>
            </div>
          )}
          {fiche.references_biblio.length > 0 && (
            <div>
              <p className="mb-1 font-semibold text-slate-900">Références</p>
              <ul className="list-disc space-y-0.5 pl-5 text-xs leading-relaxed text-slate-600 print:space-y-0 print:text-[9px] print:leading-snug">
                {fiche.references_biblio.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          )}
          <p className="text-xs text-slate-400">Mise à jour le {misAJour}. OsteoUpgrade, fiche à usage pédagogique.</p>
        </footer>
      </article>
    </AuthLayout>
  )
}

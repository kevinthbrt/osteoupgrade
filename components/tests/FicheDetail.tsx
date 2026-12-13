'use client'

import { useEffect, useRef } from 'react'
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Edit,
  Layers,
  Lightbulb,
  Stethoscope,
  Target,
  X,
} from 'lucide-react'
import TestMedia from './TestMedia'
import { BadgesUsage, PanneauValeurs, PastillesValeurs } from './Valeurs'
import type { ClusterOrtho, TestOrtho } from '@/lib/tests-ortho'

function Bloc({ icone, titre, children }: { icone: React.ReactNode; titre: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-violet-700">
        {icone}
        {titre}
      </h3>
      {children}
    </section>
  )
}

/**
 * La fiche complète d'un test ou d'un cluster, en fenêtre. Les flèches (à
 * l'écran ou au clavier) passent à la fiche voisine de la liste affichée ;
 * un cluster ouvre ses tests, et un test renvoie aux clusters qui l'utilisent.
 */
export default function FicheDetail({
  item,
  clustersDuTest,
  retour,
  onOuvrir,
  onRetour,
  onFermer,
  onPrecedent,
  onSuivant,
  position,
  admin,
  onModifier,
}: {
  item: TestOrtho | ClusterOrtho
  clustersDuTest: ClusterOrtho[]
  retour: ClusterOrtho | null
  onOuvrir: (item: TestOrtho | ClusterOrtho, depuis?: ClusterOrtho) => void
  onRetour: () => void
  onFermer: () => void
  onPrecedent?: () => void
  onSuivant?: () => void
  position?: string
  admin?: boolean
  onModifier?: () => void
}) {
  const cluster = 'tests' in item
  const corps = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer()
      if (e.key === 'ArrowLeft' && onPrecedent) onPrecedent()
      if (e.key === 'ArrowRight' && onSuivant) onSuivant()
    }
    window.addEventListener('keydown', touche)
    const ancien = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', touche)
      document.body.style.overflow = ancien
    }
  }, [onFermer, onPrecedent, onSuivant])

  // Nouvelle fiche : on repart du haut.
  useEffect(() => {
    corps.current?.scrollTo({ top: 0 })
  }, [item.id])

  const sources = (item.sources || '')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onFermer}
      role="dialog"
      aria-modal="true"
      aria-label={item.name}
    >
      <div
        className="academie-panneau flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* En-tête */}
        <header className="relative shrink-0 overflow-hidden bg-slate-950 px-6 pb-5 pt-4 text-white">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-60 w-60 rounded-full bg-violet-600/40 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 left-1/4 h-56 w-56 rounded-full bg-fuchsia-500/20 blur-3xl" />
          <div className="relative">
            <div className="flex items-center justify-between gap-2">
              {retour ? (
                <button
                  type="button"
                  onClick={onRetour}
                  className="inline-flex min-w-0 items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-violet-100 hover:bg-white/20"
                >
                  <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Retour au cluster {retour.name.trim()}</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-violet-300">
                  {cluster ? <Layers className="h-4 w-4" /> : <Stethoscope className="h-4 w-4" />}
                  {cluster ? 'Cluster' : 'Test'} · {item.region}
                </span>
              )}
              <div className="flex shrink-0 items-center gap-1">
                {position && <span className="mr-1 text-xs tabular-nums text-slate-400">{position}</span>}
                {onPrecedent && (
                  <button type="button" onClick={onPrecedent} className="rounded-full p-1.5 text-slate-300 hover:bg-white/10 hover:text-white" aria-label="Fiche précédente">
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                )}
                {onSuivant && (
                  <button type="button" onClick={onSuivant} className="rounded-full p-1.5 text-slate-300 hover:bg-white/10 hover:text-white" aria-label="Fiche suivante">
                    <ChevronRight className="h-5 w-5" />
                  </button>
                )}
                <button type="button" onClick={onFermer} className="rounded-full p-1.5 text-slate-300 hover:bg-white/10 hover:text-white" aria-label="Fermer">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <h2 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">{item.name.trim()}</h2>
            <div className="mt-3">
              <BadgesUsage item={item} taille="md" />
            </div>
          </div>
        </header>

        {/* Corps */}
        <div ref={corps} className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
          {(item.video_url || item.image_url) && (
            <TestMedia videoUrl={item.video_url} imageUrl={item.image_url} title={item.name} />
          )}

          {item.indications && (
            <Bloc icone={<Target className="h-4 w-4" />} titre="Quand l’utiliser">
              <p className="rounded-2xl bg-violet-50 px-4 py-3 text-sm text-violet-950">{item.indications}</p>
            </Bloc>
          )}

          {item.description && (
            <Bloc icone={<ClipboardList className="h-4 w-4" />} titre={cluster ? 'Le cluster' : 'Réalisation'}>
              <p className="whitespace-pre-line text-[15px] leading-relaxed text-slate-700">{item.description}</p>
            </Bloc>
          )}

          {cluster && item.tests.length > 0 && (
            <Bloc icone={<Layers className="h-4 w-4" />} titre={`Les ${item.tests.length} tests du cluster`}>
              <ol className="space-y-2">
                {item.tests.map((t, i) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => onOuvrir(t, item)}
                      className="group flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:border-violet-300 hover:bg-violet-50/50"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-700">
                        {i + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-slate-900 group-hover:text-violet-700">{t.name.trim()}</span>
                        <span className="mt-1 block">
                          <PastillesValeurs item={t} />
                        </span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-violet-600" />
                    </button>
                  </li>
                ))}
              </ol>
            </Bloc>
          )}

          <Bloc icone={<Target className="h-4 w-4" />} titre="Valeur diagnostique">
            <PanneauValeurs item={item} />
          </Bloc>

          {item.interest && (
            <Bloc icone={<Lightbulb className="h-4 w-4" />} titre="Intérêt clinique">
              <p className="whitespace-pre-line text-[15px] leading-relaxed text-slate-700">{item.interest}</p>
            </Bloc>
          )}

          {!cluster && clustersDuTest.length > 0 && (
            <Bloc icone={<Layers className="h-4 w-4" />} titre="Utilisé dans">
              <div className="flex flex-wrap gap-2">
                {clustersDuTest.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onOuvrir(c)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1.5 text-sm font-semibold text-violet-800 hover:bg-violet-100"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    {c.name.trim()}
                  </button>
                ))}
              </div>
            </Bloc>
          )}

          {sources.length > 0 && (
            <details className="group rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <summary className="flex cursor-pointer list-none items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <BookOpen className="h-4 w-4" />
                Sources ({sources.length})
                <ChevronRight className="ml-auto h-4 w-4 transition-transform group-open:rotate-90" />
              </summary>
              <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
                {sources.map((s, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                    {s}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>

        {admin && onModifier && (
          <footer className="flex shrink-0 justify-end border-t border-slate-100 px-6 py-3">
            <button
              type="button"
              onClick={onModifier}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-violet-300 hover:text-violet-700"
            >
              <Edit className="h-4 w-4" />
              Modifier la fiche
            </button>
          </footer>
        )}
      </div>
    </div>
  )
}

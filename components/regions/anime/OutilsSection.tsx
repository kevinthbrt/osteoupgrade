'use client'

import { useState } from 'react'
import { ChevronDown, ImageIcon, Layers, PlayCircle, Stethoscope } from 'lucide-react'
import { youtubeEmbed, youtubeThumbnail } from '@/lib/region-modules'

/** Un test orthopédique tel que le renvoie la table orthopedic_tests. */
export type TestOrtho = {
  id: string
  name: string
  description: string | null
  video_url: string | null
  image_url?: string | null
  sensitivity: number | string | null
  specificity: number | string | null
  rv_positive: number | string | null
  rv_negative: number | string | null
  interest: string | null
}

/** Un cluster porte les mêmes champs, vidéo et image comprises. */
export type ClusterOrtho = TestOrtho

/** Un test ou un cluster lié au chapitre, avec la section où il s'affiche. */
export type TestLie = { note: string | null; order_index: number; section_index: number | null; test: TestOrtho }
export type ClusterLie = { note: string | null; order_index: number; section_index: number | null; cluster: ClusterOrtho }

const pourcent = (v: number | string | null) => {
  const n = typeof v === 'string' ? parseFloat(v) : v
  return n !== null && Number.isFinite(n) ? `${Math.round(n as number)} %` : null
}
const rapport = (v: number | string | null) => {
  const n = typeof v === 'string' ? parseFloat(v) : v
  return n !== null && Number.isFinite(n) ? String(n).replace('.', ',') : null
}

function Valeurs({ item }: { item: ClusterOrtho }) {
  const valeurs = [
    ['Se', pourcent(item.sensitivity)],
    ['Sp', pourcent(item.specificity)],
    ['RV+', rapport(item.rv_positive)],
    ['RV-', rapport(item.rv_negative)],
  ].filter(([, v]) => v)
  if (!valeurs.length) return null
  return (
    <span className="flex flex-wrap gap-1.5">
      {valeurs.map(([k, v]) => (
        <span key={k} className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
          {k} {v}
        </span>
      ))}
    </span>
  )
}

/** La vidéo (miniature cliquable, puis lecteur) et l'image d'un test ou d'un cluster. */
function Medias({ item }: { item: ClusterOrtho }) {
  const [lecture, setLecture] = useState(false)
  const miniature = youtubeThumbnail(item.video_url)
  if (!miniature && !item.image_url) return null
  return (
    <div className="space-y-3">
      {miniature &&
        (lecture ? (
          <div className="aspect-video w-full max-w-lg overflow-hidden rounded-lg bg-black">
            <iframe
              src={youtubeEmbed(item.video_url) || ''}
              className="h-full w-full"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              title={item.name}
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setLecture(true)}
            className="group relative block w-full max-w-xs overflow-hidden rounded-lg ring-1 ring-slate-200"
            aria-label={`Voir la vidéo : ${item.name.trim()}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={miniature} alt="" className="aspect-video w-full object-cover transition-transform group-hover:scale-105" />
            <span className="absolute inset-0 flex items-center justify-center bg-slate-900/30">
              <PlayCircle className="h-10 w-10 text-white drop-shadow" />
            </span>
          </button>
        ))}
      {item.image_url && (
        <a href={item.image_url} target="_blank" rel="noopener noreferrer" className="block w-full max-w-lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.image_url} alt={item.name.trim()} className="w-full rounded-lg object-contain ring-1 ring-slate-200" />
        </a>
      )}
    </div>
  )
}

/** Un test dépliable : la réalisation, la vidéo ou l'image, ce que vaut le test et ce qu'en dit le chapitre. */
export function FicheTest({ test, note }: { test: TestOrtho; note?: string | null }) {
  const [ouvert, setOuvert] = useState(false)
  const miniature = youtubeThumbnail(test.video_url)

  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        className="flex w-full items-center gap-3 px-4 py-3 text-left"
      >
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-slate-900">{test.name.trim()}</span>
            {miniature && (
              <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-semibold text-violet-700">
                <PlayCircle className="h-3 w-3" />
                Vidéo
              </span>
            )}
            {test.image_url && (
              <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2 py-0.5 text-[11px] font-semibold text-violet-700">
                <ImageIcon className="h-3 w-3" />
                Image
              </span>
            )}
          </span>
          <span className="mt-1 block">
            <Valeurs item={test} />
          </span>
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${ouvert ? 'rotate-180' : ''}`} />
      </button>

      {ouvert && (
        <div className="space-y-3 border-t border-slate-100 px-4 py-3 text-sm text-slate-700">
          {note && <p className="rounded-lg bg-violet-50 px-3 py-2 text-violet-900">{note}</p>}
          {test.description && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Réalisation</p>
              <p className="mt-1 whitespace-pre-line">{test.description}</p>
            </div>
          )}
          <Medias item={test} />
          {test.interest && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Intérêt</p>
              <p className="mt-1 whitespace-pre-line text-slate-600">{test.interest}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function FicheCluster({ lien, tests, notes }: { lien: ClusterLie; tests: TestOrtho[]; notes: Record<string, string | null> }) {
  const c = lien.cluster
  return (
    <div className="rounded-xl border border-violet-200 bg-violet-50/50 p-4">
      <div className="flex items-start gap-2">
        <Layers className="mt-0.5 h-4 w-4 shrink-0 text-violet-600" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-slate-900">{c.name}</p>
          <div className="mt-1">
            <Valeurs item={c} />
          </div>
        </div>
      </div>
      {lien.note && <p className="mt-2 text-sm text-slate-700">{lien.note}</p>}
      {c.description && <p className="mt-2 whitespace-pre-line text-sm text-slate-600">{c.description}</p>}
      <div className="mt-3 empty:hidden">
        <Medias item={c} />
      </div>
      {tests.length > 0 && (
        <div className="mt-3 space-y-2">
          {tests.map((t) => (
            <FicheTest key={t.id} test={t} note={notes[t.id]} />
          ))}
        </div>
      )}
      {c.interest && <p className="mt-3 border-t border-violet-100 pt-3 text-sm text-slate-600">{c.interest}</p>}
    </div>
  )
}

/**
 * Les tests et clusters rattachés à une section, affichés dans son encart.
 * Un test qui appartient à un cluster de la même section s'affiche dans la
 * fiche du cluster, pas une seconde fois à côté.
 */
export default function OutilsSection({
  tests,
  clusters,
  testsDuCluster,
}: {
  tests: TestLie[]
  clusters: ClusterLie[]
  testsDuCluster: Record<string, TestOrtho[]>
}) {
  if (!tests.length && !clusters.length) return null
  const dansUnCluster = new Set(clusters.flatMap((c) => (testsDuCluster[c.cluster.id] || []).map((t) => t.id)))
  const notes = Object.fromEntries(tests.map((t) => [t.test.id, t.note]))
  const seuls = tests.filter((t) => !dansUnCluster.has(t.test.id))

  return (
    <div className="mt-6 border-t border-slate-200/80 pt-5">
      <p className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
        <Stethoscope className="h-3.5 w-3.5" />
        À l’examen
      </p>
      <div className="space-y-2">
        {clusters.map((c) => (
          <FicheCluster key={c.cluster.id} lien={c} tests={testsDuCluster[c.cluster.id] || []} notes={notes} />
        ))}
        {seuls.map((t) => (
          <FicheTest key={t.test.id} test={t.test} note={t.note} />
        ))}
      </div>
    </div>
  )
}

'use client'

import { Edit, ImageIcon, Layers, PlayCircle, Trash2 } from 'lucide-react'
import Loupe from '@/components/academie/Loupe'
import { youtubeThumbnail } from '@/lib/region-modules'
import { FIGURE_TESTS, zoneDeCategorie, type ClusterOrtho, type TestOrtho } from '@/lib/tests-ortho'
import { BadgesUsage, PastillesValeurs } from './Valeurs'

/**
 * Une fiche de la grille : la vignette (vidéo, image, ou à défaut la loupe sur
 * la région du patient), le nom, l'indication, les valeurs et l'usage du test.
 */
export default function CarteFiche({
  item,
  onOuvrir,
  afficherRegion,
  admin,
  onModifier,
  onSupprimer,
}: {
  item: TestOrtho | ClusterOrtho
  onOuvrir: () => void
  afficherRegion?: boolean
  admin?: boolean
  onModifier?: () => void
  onSupprimer?: () => void
}) {
  const cluster = 'tests' in item
  const miniature = youtubeThumbnail(item.video_url)
  const vignette = miniature || item.image_url
  const zone = zoneDeCategorie(item.region)

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-500/10">
      <button type="button" onClick={onOuvrir} className="flex h-full flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500">
        <div className="relative h-36 w-full shrink-0 overflow-hidden bg-gradient-to-br from-violet-50 via-white to-fuchsia-50">
          {vignette ? (
            <>
              {/* Une image de fiche garde ses proportions (un schéma ne doit pas
                  être rogné) ; un fond flouté de la même image comble les côtés. */}
              {!miniature && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={vignette}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-xl"
                />
              )}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={vignette}
                alt=""
                loading="lazy"
                className={`relative h-full w-full transition-transform duration-500 group-hover:scale-105 ${miniature ? 'object-cover' : 'object-contain'}`}
              />
            </>
          ) : zone?.x !== undefined && zone.y !== undefined ? (
            <div className="flex h-full items-center justify-center">
              <Loupe figure={FIGURE_TESTS} point={{ x: zone.x, y: zone.y }} taille={96} zoom={3.2} />
            </div>
          ) : (
            <div className="flex h-full items-center justify-center text-violet-300">
              <Layers className="h-10 w-10" />
            </div>
          )}

          {miniature && (
            <span className="absolute inset-0 flex items-center justify-center bg-slate-900/25 transition-colors group-hover:bg-slate-900/35">
              <PlayCircle className="h-11 w-11 text-white drop-shadow-lg" />
            </span>
          )}

          <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
            {cluster && (
              <span className="inline-flex items-center gap-1 rounded-full bg-violet-600 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow">
                <Layers className="h-3 w-3" />
                Cluster · {item.tests.length} test{item.tests.length > 1 ? 's' : ''}
              </span>
            )}
            {afficherRegion && (
              <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 shadow">
                {item.region}
              </span>
            )}
          </div>

          <div className="absolute bottom-2.5 right-2.5 flex gap-1">
            {item.video_url && !miniature && (
              <span className="rounded-full bg-white/95 p-1 text-violet-600 shadow" title="Vidéo">
                <PlayCircle className="h-3.5 w-3.5" />
              </span>
            )}
            {item.image_url && miniature && (
              <span className="rounded-full bg-white/95 p-1 text-violet-600 shadow" title="Image en plus de la vidéo">
                <ImageIcon className="h-3.5 w-3.5" />
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-2 p-4">
          <h3 className="font-semibold leading-snug text-slate-900 group-hover:text-violet-700">{item.name.trim()}</h3>
          {item.indications ? (
            <p className="line-clamp-2 text-xs text-slate-500">{item.indications}</p>
          ) : cluster && item.tests.length > 0 ? (
            <p className="line-clamp-2 text-xs text-slate-500">{item.tests.map((t) => t.name.trim()).join(' · ')}</p>
          ) : item.description ? (
            <p className="line-clamp-2 text-xs text-slate-500">{item.description}</p>
          ) : null}
          <div className="mt-auto space-y-2 pt-1">
            <PastillesValeurs item={item} />
            <BadgesUsage item={item} />
          </div>
        </div>
      </button>

      {admin && (
        <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            onClick={onModifier}
            className="rounded-lg bg-white/95 p-1.5 text-slate-600 shadow hover:text-violet-700"
            aria-label={`Modifier ${item.name}`}
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onSupprimer}
            className="rounded-lg bg-white/95 p-1.5 text-slate-600 shadow hover:text-rose-600"
            aria-label={`Supprimer ${item.name}`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}
    </article>
  )
}

'use client'

import { ExternalLink } from 'lucide-react'
import { youtubeId } from '@/lib/region-modules'

/**
 * Médias d'un test ou d'un cluster dans une fiche de détail : la vidéo, puis
 * l'image. L'un ou l'autre peut manquer.
 */
export default function TestMedia({
  videoUrl,
  imageUrl,
  title,
}: {
  videoUrl?: string | null
  imageUrl?: string | null
  title: string
}) {
  const id = youtubeId(videoUrl)
  if (!videoUrl && !imageUrl) return null

  return (
    <div className="space-y-3">
      {videoUrl &&
        (id ? (
          <div className="aspect-video rounded-lg overflow-hidden bg-gray-100">
            <iframe src={`https://www.youtube.com/embed/${id}?rel=0`} className="w-full h-full" allowFullScreen title={title} />
          </div>
        ) : (
          <a
            href={videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700"
          >
            <ExternalLink className="h-4 w-4" />
            Voir la vidéo
          </a>
        ))}
      {imageUrl && (
        <a href={imageUrl} target="_blank" rel="noopener noreferrer" className="block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageUrl} alt={title} className="w-full max-h-[28rem] rounded-lg object-contain bg-gray-50 border border-gray-100" />
        </a>
      )}
    </div>
  )
}

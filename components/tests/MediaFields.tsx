'use client'

import { useRef, useState } from 'react'
import { ImageIcon, Loader2, PlayCircle, Trash2, Upload } from 'lucide-react'
import { youtubeId } from '@/lib/region-modules'

/**
 * Champs « Médias » des formulaires admin de tests et de clusters : une vidéo
 * YouTube, une image, ou les deux. L'image s'envoie sur Vercel Blob
 * (`/api/tests/image-upload`) ou se colle sous forme d'URL.
 */
export default function MediaFields({
  videoUrl,
  imageUrl,
  onVideoChange,
  onImageChange,
  inputClassName = 'bg-white/70 backdrop-blur-sm border border-blue-200/60 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-purple-300 outline-none w-full',
}: {
  videoUrl: string
  imageUrl: string
  onVideoChange: (url: string) => void
  onImageChange: (url: string) => void
  inputClassName?: string
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const videoId = youtubeId(videoUrl)

  const upload = async (file: File) => {
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/tests/image-upload', { method: 'POST', body: formData })
      const data = await res.json()
      if (!res.ok || !data.url) throw new Error(data.error || 'Envoi impossible')
      onImageChange(data.url)
    } catch (e: any) {
      alert("Erreur lors de l'envoi de l'image : " + e.message)
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-500">
        Vidéo, image ou les deux : quand les deux sont renseignées, l&apos;image s&apos;affiche sous la vidéo.
      </p>

      <div>
        <label className="text-sm font-medium text-slate-700 block mb-1.5">
          <PlayCircle className="h-4 w-4 inline mr-1" />
          URL de la vidéo YouTube
        </label>
        <input
          type="url"
          value={videoUrl}
          onChange={(e) => onVideoChange(e.target.value)}
          className={inputClassName}
          placeholder="https://www.youtube.com/watch?v=..."
        />
        {videoId && (
          <div className="mt-2 aspect-video max-w-md rounded-lg overflow-hidden bg-gray-100">
            <iframe src={`https://www.youtube.com/embed/${videoId}`} className="w-full h-full" allowFullScreen />
          </div>
        )}
      </div>

      <div>
        <label className="text-sm font-medium text-slate-700 block mb-1.5">
          <ImageIcon className="h-4 w-4 inline mr-1" />
          Image
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => onImageChange(e.target.value)}
            className={inputClassName}
            placeholder="https://… ou téléversez un fichier"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-purple-500/90 text-white text-sm font-medium hover:bg-purple-600/90 disabled:opacity-50"
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {uploading ? 'Envoi…' : 'Téléverser'}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) upload(file)
            }}
          />
        </div>
        <p className="text-xs text-slate-500 mt-1">PNG, JPG, WebP ou GIF, 10 Mo maximum.</p>
        {imageUrl && (
          <div className="mt-2 relative inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl} alt="Aperçu" className="max-h-56 max-w-md rounded-lg border border-slate-200 object-contain bg-white" />
            <button
              type="button"
              onClick={() => onImageChange('')}
              className="absolute top-2 right-2 p-1.5 rounded-md bg-white/90 text-red-600 shadow hover:bg-white"
              aria-label="Retirer l'image"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

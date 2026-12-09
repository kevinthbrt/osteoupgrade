'use client'

import { useRef, useState } from 'react'
import { upload } from '@vercel/blob/client'
import { Loader2, UploadCloud } from 'lucide-react'
import { MEDIA_MAX_BYTES, slugifier } from '@/lib/equipe'

/** Dimensions et durée d'un fichier image ou vidéo, lues dans le navigateur. */
async function mesurer(fichier: File): Promise<{ width?: number; height?: number; duration_seconds?: number }> {
  const url = URL.createObjectURL(fichier)
  try {
    if (fichier.type.startsWith('image/')) {
      const img = new Image()
      img.src = url
      await img.decode()
      return { width: img.naturalWidth, height: img.naturalHeight }
    }
    if (fichier.type.startsWith('video/')) {
      const v = document.createElement('video')
      v.preload = 'metadata'
      v.src = url
      await new Promise((ok, ko) => {
        v.onloadedmetadata = ok
        v.onerror = ko
        setTimeout(ok, 5000)
      })
      return { width: v.videoWidth || undefined, height: v.videoHeight || undefined, duration_seconds: Number.isFinite(v.duration) ? Math.round(v.duration) : undefined }
    }
  } catch {
    // Format non lisible par le navigateur : on envoie sans dimensions.
  } finally {
    URL.revokeObjectURL(url)
  }
  return {}
}

/**
 * Dépôt de médias dans la médiathèque. Les fichiers partent directement du
 * navigateur vers Vercel Blob, en plusieurs morceaux pour les vidéos.
 */
export default function MediaUploader({
  sortieId,
  publicationId,
  onAjout,
  compact,
}: {
  sortieId?: string | null
  publicationId?: string | null
  onAjout: (media: any) => void
  compact?: boolean
}) {
  const entree = useRef<HTMLInputElement>(null)
  const [envois, setEnvois] = useState<{ nom: string; pct: number; erreur?: string }[]>([])
  const [survol, setSurvol] = useState(false)

  async function envoyer(fichiers: FileList | File[]) {
    for (const f of Array.from(fichiers)) {
      const nom = f.name
      if (f.size > MEDIA_MAX_BYTES) {
        setEnvois((e) => [...e, { nom, pct: 0, erreur: 'Plus de 2 Go' }])
        continue
      }
      setEnvois((e) => [...e, { nom, pct: 0 }])
      try {
        const mesures = await mesurer(f)
        const ext = (nom.split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '')
        const base = slugifier(nom.replace(/\.[^.]+$/, '')) || 'media'
        const blob = await upload(`equipe/${base}.${ext || 'bin'}`, f, {
          access: 'public',
          handleUploadUrl: '/api/equipe/medias/upload',
          multipart: f.size > 20 * 1024 * 1024,
          onUploadProgress: ({ percentage }) => setEnvois((e) => e.map((x) => (x.nom === nom ? { ...x, pct: Math.round(percentage) } : x))),
        })
        const r = await fetch('/api/equipe/medias', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            url: blob.url,
            pathname: blob.pathname,
            filename: nom,
            mime: f.type,
            size_bytes: f.size,
            ...mesures,
            sortie_id: sortieId || null,
            publication_id: publicationId || null,
          }),
        })
        const d = await r.json()
        if (!r.ok) throw new Error(d.error || 'Enregistrement impossible')
        onAjout(d.media)
        setEnvois((e) => e.filter((x) => x.nom !== nom))
      } catch (err: any) {
        setEnvois((e) => e.map((x) => (x.nom === nom ? { ...x, erreur: err?.message || 'Échec' } : x)))
      }
    }
  }

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setSurvol(true)
        }}
        onDragLeave={() => setSurvol(false)}
        onDrop={(e) => {
          e.preventDefault()
          setSurvol(false)
          if (e.dataTransfer.files?.length) envoyer(e.dataTransfer.files)
        }}
        onClick={() => entree.current?.click()}
        className={`cursor-pointer rounded-2xl border-2 border-dashed text-center transition ${compact ? 'px-3 py-3' : 'px-4 py-8'} ${
          survol ? 'border-violet-400 bg-violet-50' : 'border-slate-300 hover:border-violet-300 hover:bg-violet-50/40'
        }`}
      >
        <UploadCloud className={`mx-auto text-violet-500 ${compact ? 'h-5 w-5' : 'h-8 w-8'}`} />
        <p className="mt-1 text-sm font-medium text-slate-700">Déposer des images ou des vidéos</p>
        {!compact && <p className="text-xs text-slate-400">Glisser ici ou toucher pour choisir. Jusqu’à 2 Go par fichier.</p>}
        <input
          ref={entree}
          type="file"
          multiple
          accept="image/*,video/*,audio/*,application/pdf"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) envoyer(e.target.files)
            e.target.value = ''
          }}
        />
      </div>
      {envois.length > 0 && (
        <ul className="mt-2 space-y-1">
          {envois.map((e) => (
            <li key={e.nom} className="text-xs flex items-center gap-2">
              {!e.erreur && <Loader2 className="h-3.5 w-3.5 animate-spin text-violet-500" />}
              <span className="truncate flex-1">{e.nom}</span>
              {e.erreur ? (
                <button type="button" className="text-rose-600" onClick={() => setEnvois((l) => l.filter((x) => x.nom !== e.nom))}>
                  {e.erreur} ✕
                </button>
              ) : (
                <span className="text-slate-500">{e.pct} %</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Aperçu d'un média (image, vidéo ou icône de fichier). */
export function ApercuMedia({ media, className = 'h-32 w-full' }: { media: any; className?: string }) {
  if (media.kind === 'image') return <img src={media.url} alt={media.title || media.filename} className={`${className} object-cover bg-slate-100`} loading="lazy" />
  if (media.kind === 'video') return <video src={`${media.url}#t=0.5`} preload="metadata" muted playsInline controls className={`${className} object-cover bg-black`} />
  return <div className={`${className} flex items-center justify-center bg-slate-100 text-xs text-slate-500`}>{media.filename}</div>
}

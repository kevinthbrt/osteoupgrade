'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Download, Trash2 } from 'lucide-react'
import { formatTaille, MEDIA_STATUT_LABELS, MEDIA_STATUTS, orientation, prenomDe, type MediaStatut } from '@/lib/equipe'
import MediaUploader, { ApercuMedia } from '@/components/equipe/MediaUploader'
import { api, Avatar, Bouton, champ, Chargement, Commentaires, EnTete, Modale, Pastille, useMembres, Vide } from '@/components/equipe/ui'

function FicheMedia({ media, membres, sorties, onFermer, onChange }: { media: any; membres: any[]; sorties: any[]; onFermer: () => void; onChange: () => void }) {
  const [m, setM] = useState<any>(media)
  async function maj(champs: any) {
    const d = await api(`/api/equipe/medias/${m.id}`, { method: 'PATCH', body: champs })
    setM((x: any) => ({ ...x, ...d.media }))
    onChange()
  }
  return (
    <Modale ouverte onFermer={onFermer} titre={m.title || m.filename} large>
      <div className="space-y-4">
        <div className="rounded-2xl overflow-hidden bg-slate-100">
          <ApercuMedia media={m} className="max-h-[50vh] w-full !object-contain" />
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>{m.filename}</span>
          {m.size_bytes && <span>· {formatTaille(m.size_bytes)}</span>}
          {orientation(m.width, m.height) && <span>· {orientation(m.width, m.height)} ({m.width}×{m.height})</span>}
          {m.duration_seconds && <span>· {Math.round(m.duration_seconds)} s</span>}
          <span>· déposé par {prenomDe(membres.find((x) => x.id === m.uploaded_by))}</span>
          <a href={m.url} download={m.filename} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-violet-600 text-white font-medium">
            <Download className="h-3.5 w-3.5" /> Télécharger
          </a>
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          <label className="text-xs text-slate-500">
            Titre
            <input defaultValue={m.title || ''} onBlur={(e) => e.target.value !== (m.title || '') && maj({ title: e.target.value })} className={champ} />
          </label>
          <label className="text-xs text-slate-500">
            État
            <select value={m.status} onChange={(e) => maj({ status: e.target.value })} className={champ}>
              {MEDIA_STATUTS.map((s) => (
                <option key={s} value={s}>
                  {MEDIA_STATUT_LABELS[s].label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs text-slate-500">
            Fiche de sortie
            <select value={m.sortie_id || ''} onChange={(e) => maj({ sortie_id: e.target.value || null })} className={champ}>
              <option value="">Aucune</option>
              {sorties.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title.slice(0, 70)}
                </option>
              ))}
            </select>
          </label>
        </div>
        {m.publications?.length > 0 && (
          <p className="text-xs text-slate-500">
            Utilisé dans :{' '}
            {m.publications.map((x: any) =>
              x.publication ? (
                <Link key={x.publication.id} href={`/equipe/calendrier?id=${x.publication.id}`} className="text-violet-600 underline mr-2">
                  {x.publication.title}
                </Link>
              ) : null
            )}
          </p>
        )}
        <div className="pt-4 border-t border-slate-100">
          <p className="text-sm font-semibold text-slate-800 mb-2">Retours</p>
          <Commentaires type="media" id={m.id} membres={membres} optionTache />
        </div>
        <div className="flex justify-end">
          <Bouton
            variante="danger"
            onClick={async () => {
              if (!confirm('Supprimer ce média ? Le fichier est effacé.')) return
              await api(`/api/equipe/medias/${m.id}`, { method: 'DELETE' })
              onChange()
              onFermer()
            }}
          >
            <Trash2 className="h-4 w-4" /> Supprimer
          </Bouton>
        </div>
      </div>
    </Modale>
  )
}

function Medias() {
  const params = useSearchParams()
  const idTraite = useRef<string | null>(null)
  const { membres } = useMembres()
  const [medias, setMedias] = useState<any[] | null>(null)
  const [sorties, setSorties] = useState<any[]>([])
  const [statut, setStatut] = useState('')
  const [auteur, setAuteur] = useState('')
  const [ouvert, setOuvert] = useState<any>(null)

  const charger = useCallback(() => {
    api(`/api/equipe/medias${statut ? `?statut=${statut}` : ''}`).then((d) => setMedias(d.medias))
  }, [statut])
  useEffect(() => charger(), [charger])
  useEffect(() => {
    api('/api/equipe/sorties').then((d) => setSorties(d.sorties.filter((s: any) => s.com_status !== 'ignoree').slice(0, 300)))
  }, [])
  useEffect(() => {
    const id = params.get('id')
    if (id && medias && idTraite.current !== id) {
      const m = medias.find((x) => x.id === id)
      if (m) {
        idTraite.current = id
        setOuvert(m)
      }
    }
  }, [params, medias])

  const visibles = (medias || []).filter((m) => !auteur || m.uploaded_by === auteur)

  return (
    <div className="space-y-6">
      <EnTete titre="Médiathèque" sousTitre="Vidéos animées, facecams, visuels : tout au même endroit, rattaché aux fiches et aux publications." />

      <MediaUploader onAjout={(m) => setMedias((l) => [m, ...(l || [])])} />

      <div className="flex flex-wrap gap-2">
        <select value={statut} onChange={(e) => setStatut(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
          <option value="">Tous les états</option>
          {MEDIA_STATUTS.map((s) => (
            <option key={s} value={s}>
              {MEDIA_STATUT_LABELS[s].label}
            </option>
          ))}
        </select>
        <select value={auteur} onChange={(e) => setAuteur(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
          <option value="">Déposés par tout le monde</option>
          {membres.map((m) => (
            <option key={m.id} value={m.id}>
              Déposés par {prenomDe(m)}
            </option>
          ))}
        </select>
      </div>

      {!medias ? (
        <Chargement />
      ) : visibles.length === 0 ? (
        <Vide>Aucun média pour l’instant.</Vide>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {visibles.map((m) => (
            <button key={m.id} type="button" onClick={() => setOuvert(m)} className="text-left rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-sm hover:border-violet-300">
              {m.kind === 'video' ? (
                <video src={`${m.url}#t=0.5`} preload="metadata" muted playsInline className="h-36 w-full object-cover bg-black pointer-events-none" />
              ) : (
                <ApercuMedia media={m} className="h-36 w-full" />
              )}
              <div className="p-2 space-y-1">
                <p className="text-xs font-medium text-slate-800 truncate">{m.title || m.filename}</p>
                <div className="flex items-center gap-1.5">
                  <Pastille classes={MEDIA_STATUT_LABELS[m.status as MediaStatut].classes}>{MEDIA_STATUT_LABELS[m.status as MediaStatut].label}</Pastille>
                  <span className="text-[10px] text-slate-400 truncate">{orientation(m.width, m.height)}</span>
                  <span className="ml-auto">
                    <Avatar membres={membres} id={m.uploaded_by} taille="h-5 w-5 text-[9px]" />
                  </span>
                </div>
                {m.sortie && <p className="text-[10px] text-violet-600 truncate">{m.sortie.title}</p>}
              </div>
            </button>
          ))}
        </div>
      )}

      {ouvert && <FicheMedia media={ouvert} membres={membres} sorties={sorties} onFermer={() => setOuvert(null)} onChange={charger} />}
    </div>
  )
}

export default function PageMedias() {
  return (
    <Suspense fallback={<Chargement />}>
      <Medias />
    </Suspense>
  )
}

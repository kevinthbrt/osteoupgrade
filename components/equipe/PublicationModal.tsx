'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AlertTriangle, Download, ExternalLink, Loader2, Sparkles, Trash2, X } from 'lucide-react'
import {
  CANAL_LABELS,
  CANAUX,
  FORMAT_LABELS,
  FORMATS,
  formatConvient,
  orientation,
  PUBLICATION_STATUT_LABELS,
  PUBLICATION_STATUTS,
  RATIOS_CONSEILLES,
  type Canal,
  type Format,
} from '@/lib/equipe'
import MediaUploader, { ApercuMedia } from './MediaUploader'
import { api, Bouton, BoutonCopier, champ, ChoixPersonne, Commentaires, Modale } from './ui'

/** Valeur pour <input type="datetime-local"> en heure locale. */
function versLocal(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}

/**
 * Fiche d'une publication du calendrier : texte à copier, médias à
 * télécharger depuis le téléphone, lien suivi, état. C'est l'écran que
 * Gérald ouvre depuis la notification « À publier ».
 */
export default function PublicationModal({
  publication,
  membres,
  onFermer,
  onChange,
}: {
  publication: any
  membres: any[]
  onFermer: () => void
  onChange: () => void
}) {
  const nouvelle = !publication.id
  const [p, setP] = useState<any>({ ...publication })
  const [medias, setMedias] = useState<any[]>((publication.medias || []).map((x: any) => x.media).filter(Boolean))
  const [bibliotheque, setBibliotheque] = useState<any[] | null>(null)
  const [occupe, setOccupe] = useState<string | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)

  useEffect(() => {
    setP({ ...publication })
    setMedias((publication.medias || []).map((x: any) => x.media).filter(Boolean))
  }, [publication])

  async function enregistrer(extra: Record<string, any> = {}, fermer = true) {
    if (!p.title?.trim()) return
    setOccupe('enregistrer')
    setErreur(null)
    try {
      const corps = { ...p, ...extra, scheduled_at: p.scheduled_at || null, media_ids: medias.map((m) => m.id) }
      if (nouvelle) await api('/api/equipe/publications', { body: corps })
      else await api(`/api/equipe/publications/${p.id}`, { method: 'PATCH', body: corps })
      onChange()
      if (fermer) onFermer()
    } catch (e: any) {
      setErreur(e.message)
    } finally {
      setOccupe(null)
    }
  }

  async function rediger() {
    if (!p.sortie_id || nouvelle) return
    setOccupe('ia')
    setErreur(null)
    try {
      const d = await api('/api/equipe/ia/brouillons', { body: { sortie_id: p.sortie_id, publication_id: p.id } })
      if (d.publications?.[0]) setP((x: any) => ({ ...x, body: d.publications[0].body, status: d.publications[0].status }))
      onChange()
    } catch (e: any) {
      setErreur(e.message)
    } finally {
      setOccupe(null)
    }
  }

  const canal = p.channel as Canal
  const texteComplet = [p.body || '', p.link_url ? `\n${p.link_url}` : ''].join('')

  return (
    <Modale ouverte onFermer={onFermer} titre={nouvelle ? 'Nouvelle publication' : p.title} large>
      <div className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-3">
          <input value={p.title || ''} onChange={(e) => setP({ ...p, title: e.target.value })} placeholder="Titre interne" className={`${champ} sm:col-span-2`} />
          <label className="text-xs text-slate-500">
            Réseau
            <select value={p.channel} onChange={(e) => setP({ ...p, channel: e.target.value })} className={champ}>
              {CANAUX.map((c) => (
                <option key={c} value={c}>
                  {CANAL_LABELS[c].label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs text-slate-500">
            Format
            <select value={p.format} onChange={(e) => setP({ ...p, format: e.target.value })} className={champ}>
              {FORMATS.map((f) => (
                <option key={f} value={f}>
                  {FORMAT_LABELS[f]}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs text-slate-500">
            Date et heure
            <input
              type="datetime-local"
              value={versLocal(p.scheduled_at)}
              onChange={(e) => setP({ ...p, scheduled_at: e.target.value ? new Date(e.target.value).toISOString() : null })}
              className={champ}
            />
          </label>
          <label className="text-xs text-slate-500">
            Qui publie
            <ChoixPersonne membres={membres} valeur={p.assignee_id} onChange={(v) => setP({ ...p, assignee_id: v })} libelleVide="Non attribué" />
          </label>
          <label className="text-xs text-slate-500 sm:col-span-2">
            État
            <div className="flex flex-wrap gap-1.5 mt-1">
              {PUBLICATION_STATUTS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setP({ ...p, status: s })}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium ${p.status === s ? PUBLICATION_STATUT_LABELS[s].classes + ' ring-2 ring-violet-300' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'}`}
                >
                  {PUBLICATION_STATUT_LABELS[s].label}
                </button>
              ))}
            </div>
          </label>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs text-slate-500">Texte {p.ai_generated && <span className="text-violet-600">(brouillon IA, à relire)</span>}</p>
            <div className="flex gap-1.5">
              {p.sortie_id && !nouvelle && (
                <button
                  type="button"
                  onClick={rediger}
                  disabled={occupe === 'ia'}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-violet-50 text-violet-700 hover:bg-violet-100"
                >
                  {occupe === 'ia' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  {p.body ? 'Réécrire avec l’IA' : 'Rédiger avec l’IA'}
                </button>
              )}
              <BoutonCopier texte={texteComplet} libelle="Copier texte + lien" />
            </div>
          </div>
          <textarea value={p.body || ''} onChange={(e) => setP({ ...p, body: e.target.value })} rows={10} className={`${champ} font-[inherit]`} placeholder="Le texte de la publication" />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500">Lien suivi :</span>
          <code className="px-2 py-1 rounded-lg bg-slate-100 text-slate-700 break-all">{p.link_url || 'généré à l’enregistrement'}</code>
          {p.link_url && <BoutonCopier texte={p.link_url} libelle="Copier le lien" />}
        </div>

        <div>
          <p className="text-xs text-slate-500 mb-1">
            Médias {RATIOS_CONSEILLES[canal] && <span className="text-slate-400">(conseillé : {RATIOS_CONSEILLES[canal]})</span>}
          </p>
          {medias.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-2">
              {medias.map((m) => {
                const ok = formatConvient(canal, p.format as Format, m.width, m.height)
                return (
                  <div key={m.id} className="relative rounded-xl overflow-hidden border border-slate-200">
                    <ApercuMedia media={m} className="h-28 w-full" />
                    <div className="flex items-center justify-between gap-1 px-2 py-1 text-[11px]">
                      <span className={`truncate ${ok ? 'text-slate-500' : 'text-amber-700'}`}>
                        {!ok && <AlertTriangle className="inline h-3 w-3 mr-0.5" />}
                        {orientation(m.width, m.height) || m.filename}
                      </span>
                      <a href={m.url} download={m.filename} target="_blank" rel="noreferrer" className="p-1 rounded text-violet-600 hover:bg-violet-50" title="Télécharger">
                        <Download className="h-3.5 w-3.5" />
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMedias((l) => l.filter((x) => x.id !== m.id))}
                      className="absolute top-1 right-1 p-1 rounded-full bg-white/90 text-slate-600 hover:text-rose-600"
                      aria-label="Retirer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                )
              })}
            </div>
          )}
          <div className="grid sm:grid-cols-2 gap-2">
            <MediaUploader compact sortieId={p.sortie_id} onAjout={(m) => setMedias((l) => [...l, m])} />
            <button
              type="button"
              onClick={() => api(`/api/equipe/medias${p.sortie_id ? `?sortie=${p.sortie_id}` : ''}`).then((d) => setBibliotheque(d.medias))}
              className="rounded-2xl border-2 border-dashed border-slate-300 text-sm font-medium text-slate-700 hover:border-violet-300 hover:bg-violet-50/40 py-3"
            >
              Choisir dans la médiathèque
            </button>
          </div>
          {bibliotheque && (
            <div className="mt-2 rounded-2xl border border-slate-200 p-2">
              <div className="flex justify-between items-center mb-2 text-xs text-slate-500">
                <span>{p.sortie_id ? 'Médias de cette fiche' : 'Derniers médias'}</span>
                <button type="button" onClick={() => setBibliotheque(null)} className="text-slate-400 hover:text-slate-700">
                  Fermer
                </button>
              </div>
              {bibliotheque.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">Aucun média.</p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-60 overflow-y-auto">
                  {bibliotheque.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => !medias.some((x) => x.id === m.id) && setMedias((l) => [...l, m])}
                      className={`rounded-lg overflow-hidden border-2 ${medias.some((x) => x.id === m.id) ? 'border-violet-500' : 'border-transparent'}`}
                    >
                      {m.kind === 'image' ? <img src={m.url} alt="" className="h-16 w-full object-cover" /> : <div className="h-16 flex items-center justify-center bg-slate-100 text-[10px] p-1 break-all">{m.filename}</div>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {(p.status === 'publie' || p.published_url) && (
          <label className="text-xs text-slate-500 block">
            Lien de la publication en ligne
            <input value={p.published_url || ''} onChange={(e) => setP({ ...p, published_url: e.target.value })} placeholder="https://www.instagram.com/p/…" className={champ} />
          </label>
        )}

        {p.sortie && (
          <Link href={`/equipe/sorties/${p.sortie.id}`} className="text-xs text-violet-600 inline-flex items-center gap-1 hover:underline">
            <ExternalLink className="h-3.5 w-3.5" /> Fiche de sortie : {p.sortie.title}
          </Link>
        )}

        {erreur && <p className="text-sm text-rose-600">{erreur}</p>}

        <div className="flex flex-wrap justify-between gap-2 pt-2">
          {!nouvelle ? (
            <Bouton
              variante="danger"
              onClick={async () => {
                if (!confirm('Supprimer cette publication ?')) return
                await api(`/api/equipe/publications/${p.id}`, { method: 'DELETE' })
                onChange()
                onFermer()
              }}
            >
              <Trash2 className="h-4 w-4" />
            </Bouton>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            {!nouvelle && p.status !== 'publie' && (
              <Bouton variante="secondaire" onClick={() => enregistrer({ status: 'publie' })} occupe={occupe === 'enregistrer'}>
                C’est publié
              </Bouton>
            )}
            <Bouton onClick={() => enregistrer()} occupe={occupe === 'enregistrer'}>
              Enregistrer
            </Bouton>
          </div>
        </div>

        {!nouvelle && (
          <div className="pt-4 border-t border-slate-100">
            <p className="text-sm font-semibold text-slate-800 mb-2">Commentaires</p>
            <Commentaires type="publication" id={p.id} membres={membres} />
          </div>
        )}
      </div>
    </Modale>
  )
}

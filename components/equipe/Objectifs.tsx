'use client'

import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Copy, Plus, Trash2 } from 'lucide-react'
import { ajouterMois, aujourdhuiParis, debutMois, libelleMois, OBJECTIFS_AUTO } from '@/lib/equipe'
import { api, Avatar, Bouton, Carte, champ, ChoixPersonne, useMembres, Vide } from './ui'

export default function Objectifs() {
  const { membres } = useMembres()
  const [mois, setMois] = useState(debutMois(aujourdhuiParis()))
  const [objectifs, setObjectifs] = useState<any[] | null>(null)
  const [nouveau, setNouveau] = useState<any>(null)

  const charger = useCallback(() => api(`/api/equipe/objectifs?mois=${mois}`).then((d) => setObjectifs(d.objectifs)), [mois])
  useEffect(() => {
    setObjectifs(null)
    charger()
  }, [charger])

  async function enregistrer(o: any) {
    const d = await api('/api/equipe/objectifs', { body: { mois, ...o } })
    setObjectifs(d.objectifs)
  }

  return (
    <Carte
      titre={
        <span className="inline-flex items-center gap-1">
          <button type="button" onClick={() => setMois(ajouterMois(mois, -1))} className="p-1 rounded hover:bg-slate-100" aria-label="Mois précédent">
            <ChevronLeft className="h-4 w-4" />
          </button>
          Objectifs de {libelleMois(mois).toLowerCase()}
          <button type="button" onClick={() => setMois(ajouterMois(mois, 1))} className="p-1 rounded hover:bg-slate-100" aria-label="Mois suivant">
            <ChevronRight className="h-4 w-4" />
          </button>
        </span>
      }
      action={
        <div className="flex gap-1.5">
          {objectifs?.length === 0 && (
            <Bouton variante="secondaire" className="!py-1.5 !text-xs" onClick={() => api('/api/equipe/objectifs', { body: { mois, copier_depuis_precedent: true } }).then((d) => setObjectifs(d.objectifs))}>
              <Copy className="h-3.5 w-3.5" /> Reprendre le mois dernier
            </Bouton>
          )}
          <Bouton className="!py-1.5 !text-xs" onClick={() => setNouveau({ key: 'essais', target: '' })}>
            <Plus className="h-3.5 w-3.5" /> Objectif
          </Bouton>
        </div>
      }
    >
      <p className="text-xs text-slate-500 mb-3">Des objectifs d’équipe, peu nombreux, mesurés automatiquement quand c’est possible.</p>
      {nouveau && (
        <div className="mb-3 rounded-2xl bg-violet-50 p-3 grid sm:grid-cols-4 gap-2 items-end">
          <label className="text-xs text-slate-600 sm:col-span-2">
            Quoi
            <select value={nouveau.key} onChange={(e) => setNouveau({ ...nouveau, key: e.target.value, label: e.target.value === 'autre' ? '' : OBJECTIFS_AUTO[e.target.value] })} className={champ}>
              {Object.entries(OBJECTIFS_AUTO).map(([k, l]) => (
                <option key={k} value={k}>
                  {l} (mesuré seul)
                </option>
              ))}
              <option value="autre">Autre (saisi à la main)</option>
            </select>
          </label>
          <label className="text-xs text-slate-600">
            Cible
            <input value={nouveau.target} onChange={(e) => setNouveau({ ...nouveau, target: e.target.value })} inputMode="numeric" className={champ} />
          </label>
          <label className="text-xs text-slate-600">
            Porté par
            <ChoixPersonne membres={membres} valeur={nouveau.owner_id || null} onChange={(v) => setNouveau({ ...nouveau, owner_id: v })} libelleVide="L’équipe" />
          </label>
          {nouveau.key === 'autre' && <input value={nouveau.label || ''} onChange={(e) => setNouveau({ ...nouveau, label: e.target.value })} placeholder="Libellé de l’objectif" className={`${champ} sm:col-span-4`} />}
          <div className="sm:col-span-4 flex justify-end gap-2">
            <Bouton variante="discret" onClick={() => setNouveau(null)}>
              Annuler
            </Bouton>
            <Bouton
              onClick={async () => {
                await enregistrer({ key: nouveau.key === 'autre' ? undefined : nouveau.key, label: nouveau.label || OBJECTIFS_AUTO[nouveau.key], target: Number(nouveau.target), owner_id: nouveau.owner_id })
                setNouveau(null)
              }}
            >
              Enregistrer
            </Bouton>
          </div>
        </div>
      )}
      {!objectifs ? null : objectifs.length === 0 ? (
        <Vide>Aucun objectif pour ce mois.</Vide>
      ) : (
        <div className="space-y-4">
          {objectifs.map((o) => {
            const pct = o.valeur == null || !o.target ? 0 : Math.min(100, Math.round((o.valeur / o.target) * 100))
            return (
              <div key={o.id}>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="flex items-center gap-2 text-slate-700 min-w-0">
                    <Avatar membres={membres} id={o.owner_id} taille="h-5 w-5 text-[9px]" />
                    <span className="truncate">{o.label}</span>
                  </span>
                  <span className="flex items-center gap-2 shrink-0">
                    {o.auto ? (
                      <span className="font-semibold text-slate-900">{o.valeur ?? '?'}</span>
                    ) : (
                      <input
                        defaultValue={o.valeur ?? ''}
                        onBlur={(e) => enregistrer({ key: o.key, label: o.label, target: o.target, owner_id: o.owner_id, manual_value: e.target.value })}
                        className="w-16 rounded-lg border border-slate-200 px-2 py-0.5 text-sm text-right"
                        inputMode="decimal"
                      />
                    )}
                    <span className="text-slate-400">/ {o.target}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        await api(`/api/equipe/objectifs?id=${o.id}`, { method: 'DELETE' })
                        charger()
                      }}
                      className="p-1 text-slate-300 hover:text-rose-600"
                      aria-label="Supprimer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className={`h-full rounded-full ${pct >= 100 ? 'bg-emerald-500' : 'bg-violet-500'}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Carte>
  )
}


'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AlertTriangle, Minus, Plus, Repeat, Star, Trash2 } from 'lucide-react'
import {
  aujourdhuiParis,
  lundiDe,
  PRODUIT_LABELS,
  PRODUITS,
  TACHE_STATUT_LABELS,
  TACHE_STATUTS,
  type Produit,
} from '@/lib/equipe'
import { api, Avatar, Bouton, champ, ChoixPersonne, Commentaires, Modale, Pastille } from './ui'

/**
 * Une tâche, partout pareille : sur la page Tâches comme dans les priorités
 * de l'Accueil. Une case à cocher, un avancement (« 13 / 43 chapitres »)
 * qu'on fait progresser d'un geste, une étoile pour la mettre en priorité
 * cette semaine.
 */

export type Tache = Record<string, any>

/** Appels communs, avec mise à jour optimiste par la page appelante. */
export const actionsTache = {
  cocher: (t: Tache, fait: boolean) => api(`/api/equipe/taches/${t.id}`, { method: 'PATCH', body: { status: fait ? 'terminee' : t.progress_current ? 'en_cours' : 'a_faire' } }),
  avancer: (t: Tache, valeur: number) => api(`/api/equipe/taches/${t.id}`, { method: 'PATCH', body: { progress_current: valeur } }),
  etoile: (t: Tache, semaine: string | null) => api(`/api/equipe/taches/${t.id}`, { method: 'PATCH', body: { priorite_semaine: semaine } }),
  blocage: (t: Tache, texte: string) => api(`/api/equipe/taches/${t.id}`, { method: 'PATCH', body: { blocage: texte } }),
}

/** Nouvel état local d'une tâche après une action (même règle que le serveur). */
export function apresAvancement(t: Tache, valeur: number): Tache {
  const status = t.progress_total && valeur >= t.progress_total ? 'terminee' : valeur > 0 && (t.status === 'a_faire' || t.status === 'terminee') ? 'en_cours' : t.status
  return { ...t, progress_current: valeur, status }
}

export function LigneTache({
  tache: t,
  membres,
  semaine,
  avecPersonne,
  modifiable = true,
  onChange,
  onOuvrir,
}: {
  tache: Tache
  membres: any[]
  /** Lundi de la semaine en cours, pour l'étoile « prioritaire ». */
  semaine: string
  avecPersonne?: boolean
  /** Faux : la tâche de l'autre, visible mais l'étoile et le blocage restent à lui. */
  modifiable?: boolean
  onChange: (t: Tache) => void
  onOuvrir: (t: Tache) => void
}) {
  const fait = t.status === 'terminee'
  const jour = aujourdhuiParis()
  const retard = !fait && t.due_date && t.due_date < jour
  const prioritaire = t.priorite_semaine === semaine
  const total = t.progress_total as number | null
  const courant = (t.progress_current as number | null) ?? 0
  const pct = total ? Math.min(100, Math.round((courant / total) * 100)) : 0

  const cocher = async () => {
    const maj = { ...t, status: fait ? (courant ? 'en_cours' : 'a_faire') : 'terminee' }
    onChange(maj)
    await actionsTache.cocher(t, !fait)
  }
  const avancer = async (delta: number) => {
    const valeur = Math.max(0, Math.min(total || Infinity, courant + delta))
    onChange(apresAvancement(t, valeur))
    await actionsTache.avancer(t, valeur)
  }
  const etoile = async () => {
    const valeur = prioritaire ? null : semaine
    onChange({ ...t, priorite_semaine: valeur })
    await actionsTache.etoile(t, valeur)
  }

  return (
    <div className={`flex items-start gap-3 rounded-xl border px-3 py-2.5 bg-white ${retard ? 'border-rose-200' : 'border-slate-200'}`}>
      <input
        type="checkbox"
        checked={fait}
        onChange={cocher}
        className="mt-0.5 h-5 w-5 shrink-0 rounded accent-violet-600 cursor-pointer"
        aria-label={fait ? 'Rouvrir' : 'Marquer comme faite'}
      />
      <div className="min-w-0 flex-1">
        <button type="button" onClick={() => onOuvrir(t)} className={`block w-full text-left text-sm leading-snug break-words ${fait ? 'line-through text-slate-400' : 'text-slate-800'}`}>
          {t.title}
        </button>

        {total ? (
          <div className="mt-1.5 flex items-center gap-2">
            <div className="h-1.5 flex-1 rounded-full bg-slate-100 overflow-hidden">
              <div className={`h-full rounded-full ${fait ? 'bg-emerald-500' : 'bg-violet-500'}`} style={{ width: `${pct}%` }} />
            </div>
            <span className="text-xs font-medium text-slate-600 whitespace-nowrap">
              {courant} / {total}
              {t.progress_label ? ` ${t.progress_label}` : ''}
            </span>
            {!fait && (
              <span className="flex shrink-0">
                <button type="button" onClick={() => avancer(-1)} disabled={courant <= 0} className="h-7 w-7 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30" aria-label="Reculer d'un">
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => avancer(1)} className="h-7 w-7 inline-flex items-center justify-center rounded-lg bg-violet-50 text-violet-700 hover:bg-violet-100" aria-label="Avancer d'un">
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </span>
            )}
          </div>
        ) : null}

        <div className="mt-1 flex flex-wrap items-center gap-1.5 empty:hidden">
          {avecPersonne && <Avatar membres={membres} id={t.assignee_id} taille="h-5 w-5 text-[9px]" />}
          {!fait && t.status !== 'a_faire' && (
            <Pastille classes={TACHE_STATUT_LABELS[t.status as keyof typeof TACHE_STATUT_LABELS].classes}>{TACHE_STATUT_LABELS[t.status as keyof typeof TACHE_STATUT_LABELS].label}</Pastille>
          )}
          {t.due_date && (
            <span className={`text-[11px] inline-flex items-center gap-0.5 ${retard ? 'text-rose-600 font-semibold' : 'text-slate-400'}`}>
              {retard && <AlertTriangle className="h-3 w-3" />}
              {t.due_date.split('-').reverse().slice(0, 2).join('/')}
            </span>
          )}
          {t.product && <Pastille classes={PRODUIT_LABELS[t.product as Produit].classes}>{PRODUIT_LABELS[t.product as Produit].label}</Pastille>}
          {t.glissee && !fait && <Pastille classes="bg-amber-50 text-amber-700">Reportée</Pastille>}
          {t.recurrence_parent_id && <Repeat className="h-3 w-3 text-slate-400" />}
        </div>

        {!fait && t.blocage && <p className="mt-1 text-xs text-amber-700 break-words">Bloqué : {t.blocage}</p>}
      </div>

      <button
        type="button"
        onClick={etoile}
        disabled={!modifiable}
        className={`shrink-0 p-1 -m-1 rounded-lg ${prioritaire ? 'text-amber-500' : 'text-slate-300 hover:text-amber-400'} disabled:cursor-default disabled:hover:text-slate-300`}
        aria-label={prioritaire ? 'Retirer des priorités de la semaine' : 'Prioritaire cette semaine'}
        title={prioritaire ? 'Prioritaire cette semaine' : 'Mettre dans les priorités de la semaine'}
      >
        <Star className="h-5 w-5" fill={prioritaire ? 'currentColor' : 'none'} />
      </button>
    </div>
  )
}

/** Création et modification d'une tâche. */
export function FicheTache({ tache, membres, onFermer, onChange }: { tache: Tache; membres: any[]; onFermer: () => void; onChange: () => void }) {
  const [t, setT] = useState<Tache>(tache)
  const nouvelle = !tache.id
  const [occupe, setOccupe] = useState(false)
  const semaine = lundiDe(aujourdhuiParis())
  const [avecAvancement, setAvecAvancement] = useState(Boolean(tache.progress_total))

  async function enregistrer() {
    if (!t.title?.trim()) return
    setOccupe(true)
    try {
      const corps = avecAvancement ? t : { ...t, progress_total: null, progress_current: null, progress_label: null }
      if (nouvelle) await api('/api/equipe/taches', { body: corps })
      else await api(`/api/equipe/taches/${t.id}`, { method: 'PATCH', body: corps })
      onChange()
      onFermer()
    } finally {
      setOccupe(false)
    }
  }

  async function supprimer() {
    if (!confirm('Supprimer cette tâche ?')) return
    await api(`/api/equipe/taches/${t.id}`, { method: 'DELETE' })
    onChange()
    onFermer()
  }

  return (
    <Modale ouverte onFermer={onFermer} titre={nouvelle ? 'Nouvelle tâche' : 'Tâche'}>
      <div className="space-y-3">
        <input value={t.title || ''} onChange={(e) => setT({ ...t, title: e.target.value })} placeholder="Ce qu’il faut faire" className={champ} autoFocus={nouvelle} />
        <textarea value={t.description || ''} onChange={(e) => setT({ ...t, description: e.target.value })} placeholder="Détails (facultatif)" rows={2} className={champ} />

        <label className="flex items-center gap-3 rounded-xl bg-amber-50 px-3 py-2.5 text-sm text-slate-800 cursor-pointer">
          <input
            type="checkbox"
            checked={t.priorite_semaine === semaine}
            onChange={(e) => setT({ ...t, priorite_semaine: e.target.checked ? semaine : null })}
            className="h-5 w-5 rounded accent-amber-500"
          />
          <Star className="h-4 w-4 text-amber-500" fill="currentColor" />
          Prioritaire cette semaine
          <span className="text-xs text-slate-500 ml-auto hidden sm:inline">apparaît dans les priorités</span>
        </label>

        <div className="rounded-xl border border-slate-200 p-3 space-y-2">
          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={avecAvancement}
              onChange={(e) => {
                setAvecAvancement(e.target.checked)
                if (e.target.checked && !t.progress_total) setT({ ...t, progress_total: 10, progress_current: t.progress_current ?? 0 })
              }}
              className="h-4 w-4 rounded accent-violet-600"
            />
            Suivre l’avancement (ex. chapitre 13 / 43)
          </label>
          {avecAvancement && (
            <div className="grid grid-cols-3 gap-2">
              <label className="text-xs text-slate-500">
                J’en suis à
                <input type="number" min={0} inputMode="numeric" value={t.progress_current ?? 0} onChange={(e) => setT({ ...t, progress_current: e.target.value })} className={champ} />
              </label>
              <label className="text-xs text-slate-500">
                Sur
                <input type="number" min={1} inputMode="numeric" value={t.progress_total ?? ''} onChange={(e) => setT({ ...t, progress_total: e.target.value })} className={champ} />
              </label>
              <label className="text-xs text-slate-500">
                Unité
                <input value={t.progress_label || ''} onChange={(e) => setT({ ...t, progress_label: e.target.value })} placeholder="chapitres" className={champ} />
              </label>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs text-slate-500">
            Qui
            <ChoixPersonne membres={membres} valeur={t.assignee_id} onChange={(v) => setT({ ...t, assignee_id: v })} />
          </label>
          <label className="text-xs text-slate-500">
            Pour quand
            <input type="date" value={t.due_date || ''} onChange={(e) => setT({ ...t, due_date: e.target.value || null })} className={champ} />
          </label>
          <label className="text-xs text-slate-500">
            Où ça en est
            <select value={t.status || 'a_faire'} onChange={(e) => setT({ ...t, status: e.target.value })} className={champ}>
              {TACHE_STATUTS.map((s) => (
                <option key={s} value={s}>
                  {TACHE_STATUT_LABELS[s].label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs text-slate-500">
            Produit
            <select value={t.product || ''} onChange={(e) => setT({ ...t, product: e.target.value || null })} className={champ}>
              <option value="">Aucun</option>
              {PRODUITS.map((p) => (
                <option key={p} value={p}>
                  {PRODUIT_LABELS[p].label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {t.status !== 'terminee' && (
          <label className="block text-xs text-slate-500">
            Ce qui bloque (facultatif)
            <input value={t.blocage || ''} onChange={(e) => setT({ ...t, blocage: e.target.value })} placeholder="Ex. : j’attends les extraits animés" className={champ} />
          </label>
        )}

        {nouvelle && (
          <label className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={t.recurrence === 'mensuelle'}
              onChange={(e) => setT({ ...t, recurrence: e.target.checked ? 'mensuelle' : null, recurrence_day: t.recurrence_day || 5 })}
              className="h-4 w-4 rounded accent-violet-600"
            />
            Tous les mois, le
            <input
              type="number"
              min={1}
              max={28}
              value={t.recurrence_day || 5}
              onChange={(e) => setT({ ...t, recurrence_day: Number(e.target.value) })}
              className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-sm"
            />
          </label>
        )}

        {(t.idee || t.sortie) && (
          <p className="text-xs text-slate-500 flex flex-wrap gap-2">
            {t.idee && (
              <Link href={`/equipe/idees?id=${t.idee.id}`} className="text-violet-600 underline">
                Idée : {t.idee.title}
              </Link>
            )}
            {t.sortie && (
              <Link href={`/equipe/sorties/${t.sortie.id}`} className="text-violet-600 underline">
                À annoncer : {t.sortie.title}
              </Link>
            )}
          </p>
        )}

        <div className="flex justify-between gap-2 pt-2">
          {!nouvelle ? (
            <Bouton variante="danger" onClick={supprimer}>
              <Trash2 className="h-4 w-4" /> Supprimer
            </Bouton>
          ) : (
            <span />
          )}
          <Bouton onClick={enregistrer} occupe={occupe}>
            Enregistrer
          </Bouton>
        </div>

        {!nouvelle && (
          <div className="pt-4 border-t border-slate-100">
            <p className="text-sm font-semibold text-slate-800 mb-2">Commentaires</p>
            <Commentaires type="tache" id={t.id} membres={membres} />
          </div>
        )}
      </div>
    </Modale>
  )
}

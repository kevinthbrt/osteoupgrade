'use client'

import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Check, Copy, Loader2, Send, X } from 'lucide-react'
import { prenomDe, type Membre } from '@/lib/equipe'

/** Appel JSON aux routes /api/equipe. Lève une erreur lisible. */
export async function api<T = any>(url: string, options: { method?: string; body?: any } = {}): Promise<T> {
  const r = await fetch(url, {
    method: options.method || (options.body ? 'POST' : 'GET'),
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: 'no-store',
  })
  const d = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(d.error || `Erreur ${r.status}`)
  return d as T
}

/** Membres de l'équipe et identifiant de l'utilisateur courant. */
export function useMembres() {
  const [membres, setMembres] = useState<Membre[]>([])
  const [moi, setMoi] = useState<string | null>(null)
  useEffect(() => {
    api('/api/equipe/membres')
      .then((d) => {
        setMembres(d.membres)
        setMoi(d.moi)
      })
      .catch(() => {})
  }, [])
  const nom = useCallback((id: string | null | undefined) => (id ? prenomDe(membres.find((m) => m.id === id)) : 'Les deux'), [membres])
  return { membres, moi, nom }
}

const COULEURS = ['bg-violet-600', 'bg-sky-600', 'bg-emerald-600', 'bg-amber-600']
export function Avatar({
  membres,
  id,
  taille = 'h-6 w-6 text-[10px]',
  personne,
}: {
  membres: Membre[]
  id: string | null | undefined
  taille?: string
  /** Sans `id` : « personne » (?) plutôt que « les deux » (2). */
  personne?: boolean
}) {
  if (!id) {
    return (
      <span className={`${taille} inline-flex items-center justify-center rounded-full bg-slate-200 text-slate-600 font-semibold shrink-0`} title={personne ? 'Personne' : 'Les deux'}>
        {personne ? '?' : '2'}
      </span>
    )
  }
  const i = Math.max(0, membres.findIndex((m) => m.id === id))
  const m = membres.find((x) => x.id === id)
  return (
    <span className={`${taille} inline-flex items-center justify-center rounded-full ${COULEURS[i % COULEURS.length]} text-white font-semibold shrink-0`} title={prenomDe(m)}>
      {prenomDe(m).charAt(0).toUpperCase()}
    </span>
  )
}

export function Pastille({ classes, children }: { classes: string; children: ReactNode }) {
  return <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap ${classes}`}>{children}</span>
}

/**
 * En-tête de page. Sans `titre` (écrans à onglets, dont l'onglet dit déjà
 * où l'on est), seules les actions s'affichent, alignées à droite.
 */
export function EnTete({ titre, sousTitre, actions }: { titre?: string; sousTitre?: string; actions?: ReactNode }) {
  if (!titre) {
    return actions ? <div className="flex flex-wrap items-center justify-end gap-2 mb-4 -mt-2">{actions}</div> : null
  }
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold text-slate-900">{titre}</h1>
        {sousTitre && <p className="text-sm text-slate-500 mt-1">{sousTitre}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function Carte({ titre, action, children, className = '' }: { titre?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl bg-white border border-slate-200 shadow-sm ${className}`}>
      {titre && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4 pb-2">
          <h2 className="text-sm font-semibold text-slate-800">{titre}</h2>
          {action}
        </div>
      )}
      <div className={titre ? 'px-4 pb-4' : 'p-4'}>{children}</div>
    </section>
  )
}

export function Bouton({
  children,
  onClick,
  variante = 'primaire',
  type = 'button',
  disabled,
  occupe,
  className = '',
  title,
}: {
  children: ReactNode
  onClick?: () => void
  variante?: 'primaire' | 'secondaire' | 'discret' | 'danger'
  type?: 'button' | 'submit'
  disabled?: boolean
  occupe?: boolean
  className?: string
  title?: string
}) {
  const styles = {
    primaire: 'bg-violet-600 text-white hover:bg-violet-700 shadow-sm',
    secondaire: 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50',
    discret: 'text-slate-600 hover:bg-slate-100',
    danger: 'text-rose-600 hover:bg-rose-50',
  }[variante]
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || occupe}
      title={title}
      className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition disabled:opacity-50 ${styles} ${className}`}
    >
      {occupe && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  )
}

export const champ = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-violet-300 focus:border-violet-300'

export function Modale({ ouverte, onFermer, titre, children, large }: { ouverte: boolean; onFermer: () => void; titre: ReactNode; children: ReactNode; large?: boolean }) {
  useEffect(() => {
    if (!ouverte) return
    const f = (e: KeyboardEvent) => e.key === 'Escape' && onFermer()
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [ouverte, onFermer])
  if (!ouverte) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/40 backdrop-blur-sm" onClick={onFermer}>
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${large ? 'sm:max-w-3xl' : 'sm:max-w-xl'} max-h-[92vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl`}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-100 bg-white/95 backdrop-blur">
          <h2 className="font-semibold text-slate-900 min-w-0 truncate">{titre}</h2>
          <button type="button" onClick={onFermer} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Fermer">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

export function BoutonCopier({ texte, libelle = 'Copier' }: { texte: string; libelle?: string }) {
  const [copie, setCopie] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(texte)
          setCopie(true)
          setTimeout(() => setCopie(false), 1500)
        } catch {}
      }}
      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 hover:bg-slate-200"
    >
      {copie ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
      {copie ? 'Copié' : libelle}
    </button>
  )
}

/** Fil de commentaires d'un élément (idée, tâche, fiche, média, publication). */
export function Commentaires({
  type,
  id,
  membres,
  optionTache,
}: {
  type: 'idee' | 'tache' | 'sortie' | 'media' | 'publication'
  id: string
  membres: Membre[]
  optionTache?: boolean
}) {
  const [liste, setListe] = useState<any[]>([])
  const [texte, setTexte] = useState('')
  const [tache, setTache] = useState(false)
  const [envoi, setEnvoi] = useState(false)

  useEffect(() => {
    api(`/api/equipe/commentaires?type=${type}&id=${id}`)
      .then((d) => setListe(d.commentaires))
      .catch(() => {})
  }, [type, id])

  async function envoyer() {
    if (!texte.trim()) return
    setEnvoi(true)
    try {
      const d = await api('/api/equipe/commentaires', { body: { entity_type: type, entity_id: id, body: texte, creer_tache: tache } })
      setListe((l) => [...l, d.commentaire])
      setTexte('')
      setTache(false)
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <div className="space-y-3">
      {liste.length === 0 && <p className="text-xs text-slate-400">Pas encore de commentaire.</p>}
      {liste.map((c) => (
        <div key={c.id} className="flex gap-2">
          <Avatar membres={membres} id={c.author_id} />
          <div className="min-w-0">
            <p className="text-xs text-slate-500">
              <span className="font-semibold text-slate-800">{prenomDe(c.auteur)}</span>{' '}
              {new Date(c.created_at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
            </p>
            <p className="text-sm text-slate-700 whitespace-pre-wrap break-words">{c.body}</p>
          </div>
        </div>
      ))}
      <div className="flex gap-2 items-end">
        <textarea
          value={texte}
          onChange={(e) => setTexte(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) envoyer()
          }}
          rows={2}
          placeholder="Écrire un commentaire (Ctrl + Entrée pour envoyer)"
          className={champ}
        />
        <Bouton onClick={envoyer} occupe={envoi} title="Envoyer">
          <Send className="h-4 w-4" />
        </Bouton>
      </div>
      {optionTache && (
        <label className="flex items-center gap-2 text-xs text-slate-600">
          <input type="checkbox" checked={tache} onChange={(e) => setTache(e.target.checked)} className="rounded" />
          En faire une tâche pour la personne qui a déposé le fichier
        </label>
      )}
    </div>
  )
}

export function Chargement() {
  return (
    <div className="flex items-center justify-center py-20 text-slate-400">
      <Loader2 className="h-6 w-6 animate-spin" />
    </div>
  )
}

export function Vide({ children }: { children: ReactNode }) {
  return <p className="text-sm text-slate-400 py-6 text-center">{children}</p>
}

/** Sélecteur de personne (ou « Les deux »). */
export function ChoixPersonne({
  membres,
  valeur,
  onChange,
  libelleVide = 'Les deux',
  className = champ,
}: {
  membres: Membre[]
  valeur: string | null
  onChange: (v: string | null) => void
  libelleVide?: string
  className?: string
}) {
  return (
    <select value={valeur || ''} onChange={(e) => onChange(e.target.value || null)} className={className}>
      <option value="">{libelleVide}</option>
      {membres.map((m) => (
        <option key={m.id} value={m.id}>
          {prenomDe(m)}
        </option>
      ))}
    </select>
  )
}

'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { EyeOff, Flame, Image as ImageIcon, Plus, RefreshCw, Search } from 'lucide-react'
import {
  aujourdhuiParis,
  COM_STATUT_LABELS,
  COM_STATUTS,
  POTENTIEL_LABELS,
  PRODUIT_LABELS,
  PRODUITS,
  SORTIE_KIND_LABELS,
  SORTIE_KINDS,
  type ComStatut,
  type Produit,
  type SortieKind,
} from '@/lib/equipe'
import { api, Bouton, champ, Chargement, ChoixPersonne, EnTete, Modale, Pastille, useMembres, Vide } from '@/components/equipe/ui'

function NouvelleFiche({ membres, moi, onFermer }: { membres: any[]; moi: string | null; onFermer: () => void }) {
  const [f, setF] = useState<any>({ product: 'osteoupgrade', kind: 'fonctionnalite', potentiel: 2, released_at: aujourdhuiParis(), owner_id: moi })
  const [occupe, setOccupe] = useState(false)
  async function creer() {
    if (!f.title?.trim()) return
    setOccupe(true)
    try {
      const d = await api('/api/equipe/sorties', { body: f })
      window.location.href = `/equipe/sorties/${d.sortie.id}`
    } finally {
      setOccupe(false)
    }
  }
  return (
    <Modale ouverte onFermer={onFermer} titre="Nouvelle fiche de sortie">
      <div className="space-y-3">
        <p className="text-xs text-slate-500">Une vidéo, une nouveauté de MyOsteoflow, une offre : tout ce qui mérite d’être connu des clients et des prospects.</p>
        <input value={f.title || ''} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Ce qui sort" className={champ} autoFocus />
        <textarea value={f.description || ''} onChange={(e) => setF({ ...f, description: e.target.value })} placeholder="En quelques lignes : ce que c’est, ce que ça change pour le praticien" rows={4} className={champ} />
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs text-slate-500">
            Produit
            <select value={f.product} onChange={(e) => setF({ ...f, product: e.target.value })} className={champ}>
              {PRODUITS.map((p) => (
                <option key={p} value={p}>
                  {PRODUIT_LABELS[p].label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs text-slate-500">
            Type
            <select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })} className={champ}>
              {SORTIE_KINDS.map((k) => (
                <option key={k} value={k}>
                  {SORTIE_KIND_LABELS[k]}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs text-slate-500">
            Date de sortie
            <input type="date" value={f.released_at} onChange={(e) => setF({ ...f, released_at: e.target.value })} className={champ} />
          </label>
          <label className="text-xs text-slate-500">
            Potentiel de vente
            <select value={f.potentiel} onChange={(e) => setF({ ...f, potentiel: Number(e.target.value) })} className={champ}>
              {[3, 2, 1].map((p) => (
                <option key={p} value={p}>
                  {POTENTIEL_LABELS[p]}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs text-slate-500 col-span-2">
            Auteur du contenu (remplit le kit com)
            <ChoixPersonne membres={membres} valeur={f.owner_id} onChange={(v) => setF({ ...f, owner_id: v })} />
          </label>
        </div>
        <div className="flex justify-end">
          <Bouton onClick={creer} occupe={occupe}>
            Créer la fiche
          </Bouton>
        </div>
      </div>
    </Modale>
  )
}

function Sorties() {
  const params = useSearchParams()
  const { membres, moi } = useMembres()
  const [sorties, setSorties] = useState<any[] | null>(null)
  const [filtre, setFiltre] = useState<string>(params.get('filtre') || 'a_faire')
  const [produit, setProduit] = useState('')
  const [type, setType] = useState('')
  const [q, setQ] = useState('')
  const [sync, setSync] = useState<string | null>(null)
  const [nouvelle, setNouvelle] = useState(false)

  const charger = useCallback(() => api('/api/equipe/sorties').then((d) => setSorties(d.sorties)), [])
  useEffect(() => {
    charger()
  }, [charger])

  async function synchroniser() {
    setSync('…')
    try {
      const d = await api('/api/equipe/sorties/sync', { method: 'POST' })
      const morceaux = [d.creees ? `${d.creees} fiche(s) importée(s)` : null, d.retirees ? `${d.retirees} fiche(s) de correctifs ou de technique retirée(s)` : null].filter(Boolean)
      setSync(morceaux.length ? morceaux.join(', ') : 'Tout est déjà là')
      charger()
    } catch (e: any) {
      setSync(e.message)
    }
  }

  /** Un clic pour sortir une fiche de la liste « à communiquer ». */
  async function ignorer(id: string) {
    setSorties((l) => l!.map((s) => (s.id === id ? { ...s, com_status: 'ignoree' } : s)))
    await api(`/api/equipe/sorties/${id}`, { method: 'PATCH', body: { com_status: 'ignoree' } })
  }

  const visibles = useMemo(() => {
    if (!sorties) return []
    const recherche = q.trim().toLowerCase()
    return sorties
      .filter((s) =>
        filtre === 'a_faire'
          ? ['jamais', 'planifiee', 'en_cours'].includes(s.com_status)
          : filtre === 'avenir'
            ? !s.released_at
            : filtre === 'toutes'
              ? true
              : s.com_status === filtre
      )
      .filter((s) => !produit || s.product === produit)
      .filter((s) => !type || s.kind === type)
      .filter((s) => !recherche || `${s.title} ${s.description || ''}`.toLowerCase().includes(recherche))
  }, [sorties, filtre, produit, type, q])

  const dette = sorties?.filter((s) => s.com_status === 'jamais' && s.released_at).length || 0
  const forte = sorties?.filter((s) => s.com_status === 'jamais' && s.released_at && s.potentiel === 3).length || 0

  return (
    <div className="space-y-6">
      <EnTete
        titre="Fiches de sortie"
        sousTitre="Chaque contenu livré devient du travail de communication. Rien ne sort sans être vendu."
        actions={
          <>
            <Bouton variante="secondaire" onClick={synchroniser} occupe={sync === '…'} title="Importer le CHANGELOG, MyOsteoflow et les chapitres animés">
              <RefreshCw className="h-4 w-4" /> Importer l’existant
            </Bouton>
            <Bouton onClick={() => setNouvelle(true)}>
              <Plus className="h-4 w-4" /> Nouvelle fiche
            </Bouton>
          </>
        }
      />
      {sync && sync !== '…' && <p className="text-sm text-emerald-700 -mt-3">{sync}</p>}

      {sorties && (
        <div className="rounded-2xl bg-gradient-to-r from-violet-600 to-violet-700 text-white p-5 flex flex-wrap items-center gap-6">
          <div>
            <p className="text-3xl font-bold">{dette}</p>
            <p className="text-sm text-violet-100">sorties jamais communiquées</p>
          </div>
          <div>
            <p className="text-3xl font-bold inline-flex items-center gap-1">
              <Flame className="h-6 w-6" /> {forte}
            </p>
            <p className="text-sm text-violet-100">à fort potentiel de vente</p>
          </div>
          <p className="text-sm text-violet-100 max-w-md">
            C’est la dette de communication : du contenu déjà payé en temps de travail, que les clients et les prospects ne connaissent pas. On l’attaque par les fiches à fort potentiel.
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher" className="rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm w-48" />
        </div>
        <select value={filtre} onChange={(e) => setFiltre(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
          <option value="a_faire">À communiquer (jamais, planifiée, en cours)</option>
          <option value="avenir">À venir (pas encore en ligne)</option>
          <option value="toutes">Toutes</option>
          {COM_STATUTS.map((s) => (
            <option key={s} value={s}>
              {COM_STATUT_LABELS[s].label}
            </option>
          ))}
        </select>
        <select value={produit} onChange={(e) => setProduit(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
          <option value="">Tous les produits</option>
          {PRODUITS.map((p) => (
            <option key={p} value={p}>
              {PRODUIT_LABELS[p].label}
            </option>
          ))}
        </select>
        <select value={type} onChange={(e) => setType(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
          <option value="">Tous les types</option>
          {SORTIE_KINDS.map((k) => (
            <option key={k} value={k}>
              {SORTIE_KIND_LABELS[k]}
            </option>
          ))}
        </select>
      </div>

      {!sorties ? (
        <Chargement />
      ) : sorties.length === 0 ? (
        <Vide>
          Aucune fiche. « Importer l’existant » crée les fiches de tout ce qui a déjà été livré : nouveautés d’OsteoUpgrade, versions de MyOsteoflow, chapitres animés de l’Académie.
        </Vide>
      ) : visibles.length === 0 ? (
        <Vide>Rien avec ces filtres.</Vide>
      ) : (
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm divide-y divide-slate-100">
          {visibles.map((s) => (
            <div key={s.id} className="group flex items-stretch hover:bg-violet-50/40">
            <Link href={`/equipe/sorties/${s.id}`} className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-2 px-4 py-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">
                  {s.potentiel === 3 && <Flame className="inline h-3.5 w-3.5 text-orange-500 mr-1 -mt-0.5" />}
                  {s.title}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <Pastille classes={PRODUIT_LABELS[s.product as Produit].classes}>{PRODUIT_LABELS[s.product as Produit].label}</Pastille>
                  <Pastille classes="bg-slate-100 text-slate-600">{SORTIE_KIND_LABELS[s.kind as SortieKind]}</Pastille>
                  {s.kit_status === 'rempli' ? <Pastille classes="bg-emerald-50 text-emerald-700">Kit com prêt</Pastille> : null}
                  <span className="text-[11px] text-slate-400">
                    {s.released_at ? `sorti le ${s.released_at.split('-').reverse().join('/')}` : 'à venir'}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {s.medias > 0 && (
                  <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                    <ImageIcon className="h-3.5 w-3.5" /> {s.medias}
                  </span>
                )}
                {s.publications > 0 && <span className="text-xs text-slate-500">{s.publiees}/{s.publications} publiées</span>}
                <Pastille classes={COM_STATUT_LABELS[s.com_status as ComStatut].classes}>{COM_STATUT_LABELS[s.com_status as ComStatut].label}</Pastille>
              </div>
            </Link>
            {s.com_status === 'jamais' && (
              <button
                type="button"
                onClick={() => ignorer(s.id)}
                title="Pas à communiquer"
                aria-label="Pas à communiquer"
                className="px-3 text-slate-300 hover:text-slate-600 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100"
              >
                <EyeOff className="h-4 w-4" />
              </button>
            )}
            </div>
          ))}
        </div>
      )}

      {nouvelle && <NouvelleFiche membres={membres} moi={moi} onFermer={() => setNouvelle(false)} />}
    </div>
  )
}

export default function PageSorties() {
  return (
    <Suspense fallback={<Chargement />}>
      <Sorties />
    </Suspense>
  )
}

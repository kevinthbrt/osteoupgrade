'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ListChecks, Mail, MessageSquare, Plus, ThumbsUp, Trash2, Users } from 'lucide-react'
import {
  aujourdhuiParis,
  debutMois,
  EFFORT_LABELS,
  EFFORTS,
  IDEE_STATUT_LABELS,
  IDEE_STATUTS,
  PRIORITE_LABELS,
  PRIORITES,
  PRODUIT_LABELS,
  PRODUITS,
  type IdeeStatut,
  type Produit,
} from '@/lib/equipe'
import { api, Avatar, Bouton, champ, Chargement, ChoixPersonne, Commentaires, EnTete, Modale, Pastille, useMembres, Vide } from '@/components/equipe/ui'

function FicheIdee({ idee, membres, moi, onFermer, onChange }: { idee: any; membres: any[]; moi: string | null; onFermer: () => void; onChange: () => void }) {
  const [i, setI] = useState<any>(idee)
  const nouvelle = !idee.id
  const [occupe, setOccupe] = useState(false)
  const [versTache, setVersTache] = useState<{ assignee_id: string | null; due_date: string } | null>(null)

  async function enregistrer() {
    if (!i.title?.trim()) return
    setOccupe(true)
    try {
      if (nouvelle) await api('/api/equipe/idees', { body: i })
      else await api(`/api/equipe/idees/${i.id}`, { method: 'PATCH', body: i })
      onChange()
      onFermer()
    } finally {
      setOccupe(false)
    }
  }

  async function creerTache() {
    if (!versTache) return
    setOccupe(true)
    try {
      await api('/api/equipe/taches', {
        body: {
          title: i.title,
          description: i.description,
          product: i.product,
          idee_id: i.id,
          assignee_id: versTache.assignee_id,
          due_date: versTache.due_date || null,
          month: debutMois(versTache.due_date || aujourdhuiParis()),
        },
      })
      if (['nouvelle', 'a_etudier'].includes(i.status)) await api(`/api/equipe/idees/${i.id}`, { method: 'PATCH', body: { status: 'planifiee' } })
      onChange()
      onFermer()
    } finally {
      setOccupe(false)
    }
  }

  return (
    <Modale ouverte onFermer={onFermer} titre={nouvelle ? 'Nouvelle idée' : 'Idée'} large>
      <div className="space-y-3">
        <input value={i.title || ''} onChange={(e) => setI({ ...i, title: e.target.value })} placeholder="L’idée en une phrase" className={champ} autoFocus={nouvelle} />
        <textarea value={i.description || ''} onChange={(e) => setI({ ...i, description: e.target.value })} placeholder="Pourquoi, pour qui, comment (facultatif)" rows={4} className={champ} />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <label className="text-xs text-slate-500">
            Produit
            <select value={i.product} onChange={(e) => setI({ ...i, product: e.target.value })} className={champ}>
              {PRODUITS.map((p) => (
                <option key={p} value={p}>
                  {PRODUIT_LABELS[p].label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs text-slate-500">
            Statut
            <select value={i.status || 'nouvelle'} onChange={(e) => setI({ ...i, status: e.target.value })} className={champ}>
              {IDEE_STATUTS.map((s) => (
                <option key={s} value={s}>
                  {IDEE_STATUT_LABELS[s].label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs text-slate-500">
            Priorité
            <select value={i.priority || 'moyenne'} onChange={(e) => setI({ ...i, priority: e.target.value })} className={champ}>
              {PRIORITES.map((p) => (
                <option key={p} value={p}>
                  {PRIORITE_LABELS[p]}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs text-slate-500">
            Effort
            <select value={i.effort || ''} onChange={(e) => setI({ ...i, effort: e.target.value || null })} className={champ}>
              <option value="">Non estimé</option>
              {EFFORTS.map((p) => (
                <option key={p} value={p}>
                  {EFFORT_LABELS[p]}
                </option>
              ))}
            </select>
          </label>
        </div>
        {!nouvelle && (
          <label className="text-xs text-slate-500 flex items-center gap-2">
            <Users className="h-4 w-4" /> Clients qui l’ont demandée
            <input type="number" min={0} value={i.requests_count ?? 0} onChange={(e) => setI({ ...i, requests_count: Number(e.target.value) })} className="w-20 rounded-lg border border-slate-200 px-2 py-1 text-sm" />
          </label>
        )}
        {(i.email || i.ticket) && (
          <p className="text-xs text-slate-500 flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5" /> Vient de :{' '}
            {i.email ? (
              <Link href="/equipe/emails" className="text-violet-600 underline">
                email « {i.email.subject} » ({i.email.from_email})
              </Link>
            ) : (
              <Link href="/equipe/support" className="text-violet-600 underline">
                ticket « {i.ticket.title} »
              </Link>
            )}
          </p>
        )}
        {i.taches?.length > 0 && (
          <div className="text-xs text-slate-500">
            Tâches liées :{' '}
            {i.taches.map((t: any) => (
              <Link key={t.id} href={`/equipe/taches?id=${t.id}`} className="text-violet-600 underline mr-2">
                {t.title}
              </Link>
            ))}
          </div>
        )}

        <div className="flex flex-wrap justify-between gap-2 pt-2">
          <div className="flex gap-2">
            {!nouvelle && (
              <Bouton
                variante="danger"
                onClick={async () => {
                  if (!confirm('Supprimer cette idée ?')) return
                  await api(`/api/equipe/idees/${i.id}`, { method: 'DELETE' })
                  onChange()
                  onFermer()
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Bouton>
            )}
            {!nouvelle && !versTache && (
              <Bouton variante="secondaire" onClick={() => setVersTache({ assignee_id: moi, due_date: '' })}>
                <ListChecks className="h-4 w-4" /> En faire une tâche
              </Bouton>
            )}
          </div>
          <Bouton onClick={enregistrer} occupe={occupe}>
            Enregistrer
          </Bouton>
        </div>

        {versTache && (
          <div className="rounded-2xl bg-violet-50 p-3 grid sm:grid-cols-[1fr_1fr_auto] gap-2 items-end">
            <label className="text-xs text-slate-600">
              Qui s’en charge
              <ChoixPersonne membres={membres} valeur={versTache.assignee_id} onChange={(v) => setVersTache({ ...versTache, assignee_id: v })} />
            </label>
            <label className="text-xs text-slate-600">
              Pour quand
              <input type="date" value={versTache.due_date} onChange={(e) => setVersTache({ ...versTache, due_date: e.target.value })} className={champ} />
            </label>
            <Bouton onClick={creerTache} occupe={occupe}>
              Créer la tâche
            </Bouton>
          </div>
        )}

        {!nouvelle && (
          <div className="pt-4 border-t border-slate-100">
            <p className="text-sm font-semibold text-slate-800 mb-2">Discussion</p>
            <Commentaires type="idee" id={i.id} membres={membres} />
          </div>
        )}
      </div>
    </Modale>
  )
}

function Idees() {
  const params = useSearchParams()
  // Ouverture par lien (?id=…) une seule fois : un rechargement de la liste
  // ne doit pas rouvrir la fiche qu'on vient de fermer.
  const idTraite = useRef<string | null>(null)
  const { membres, moi } = useMembres()
  const [idees, setIdees] = useState<any[] | null>(null)
  const [ouverte, setOuverte] = useState<any>(null)
  const [produit, setProduit] = useState<string>('')
  const [statut, setStatut] = useState<string>('actives')

  const charger = useCallback(() => {
    api('/api/equipe/idees').then((d) => setIdees(d.idees))
  }, [])
  useEffect(() => charger(), [charger])
  useEffect(() => {
    const id = params.get('id')
    if (id && idees && idTraite.current !== id) {
      const i = idees.find((x) => x.id === id)
      if (i) {
        idTraite.current = id
        setOuverte(i)
      }
    }
  }, [params, idees])

  async function voter(i: any) {
    const d = await api(`/api/equipe/idees/${i.id}/vote`, { method: 'POST' })
    setIdees((l) =>
      l!.map((x) => (x.id === i.id ? { ...x, a_vote: d.a_vote, votes: d.a_vote ? [...x.votes, moi] : x.votes.filter((v: string) => v !== moi) } : x))
    )
  }

  const visibles = useMemo(() => {
    if (!idees) return []
    const poidsPriorite: Record<string, number> = { haute: 3, moyenne: 2, basse: 1 }
    return idees
      .filter((i) => !produit || i.product === produit || i.product === 'les_deux')
      .filter((i) => (statut === 'actives' ? !['livree', 'abandonnee'].includes(i.status) : statut === 'toutes' ? true : i.status === statut))
      .sort(
        (a, b) =>
          b.votes.length + b.requests_count * 2 + poidsPriorite[b.priority] - (a.votes.length + a.requests_count * 2 + poidsPriorite[a.priority]) ||
          b.created_at.localeCompare(a.created_at)
      )
  }, [idees, produit, statut])

  return (
    <div className="space-y-6">
      <EnTete
        titre="Boîte à idées"
        sousTitre="Pour MyOsteoflow et OsteoUpgrade. Les plus demandées par les clients et les plus votées remontent."
        actions={
          <Bouton onClick={() => setOuverte({ product: 'osteoupgrade', priority: 'moyenne', status: 'nouvelle' })}>
            <Plus className="h-4 w-4" /> Nouvelle idée
          </Bouton>
        }
      />

      <div className="flex flex-wrap gap-2">
        <select value={produit} onChange={(e) => setProduit(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
          <option value="">Tous les produits</option>
          <option value="osteoupgrade">OsteoUpgrade</option>
          <option value="osteoflow">MyOsteoflow</option>
        </select>
        <select value={statut} onChange={(e) => setStatut(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm">
          <option value="actives">En cours de réflexion ou de réalisation</option>
          <option value="toutes">Toutes</option>
          {IDEE_STATUTS.map((s) => (
            <option key={s} value={s}>
              {IDEE_STATUT_LABELS[s].label}
            </option>
          ))}
        </select>
      </div>

      {!idees ? (
        <Chargement />
      ) : visibles.length === 0 ? (
        <Vide>Aucune idée ici. Les tickets et emails de clients peuvent devenir des idées en un clic.</Vide>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
          {visibles.map((i) => (
            <div key={i.id} className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 flex flex-col">
              <div className="flex flex-wrap gap-1.5 mb-2">
                <Pastille classes={PRODUIT_LABELS[i.product as Produit].classes}>{PRODUIT_LABELS[i.product as Produit].label}</Pastille>
                <Pastille classes={IDEE_STATUT_LABELS[i.status as IdeeStatut].classes}>{IDEE_STATUT_LABELS[i.status as IdeeStatut].label}</Pastille>
                {i.priority === 'haute' && <Pastille classes="bg-rose-50 text-rose-700">Priorité haute</Pastille>}
                {i.effort && <Pastille classes="bg-slate-100 text-slate-600">{EFFORT_LABELS[i.effort as keyof typeof EFFORT_LABELS]}</Pastille>}
              </div>
              <button type="button" onClick={() => setOuverte(i)} className="text-left font-semibold text-slate-900 hover:text-violet-700">
                {i.title}
              </button>
              {i.description && <p className="mt-1 text-sm text-slate-500 line-clamp-3 whitespace-pre-line">{i.description}</p>}
              <div className="mt-auto pt-3 flex items-center gap-3 text-xs text-slate-500">
                <button
                  type="button"
                  onClick={() => voter(i)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg ${i.a_vote ? 'bg-violet-100 text-violet-700' : 'hover:bg-slate-100'}`}
                >
                  <ThumbsUp className="h-3.5 w-3.5" /> {i.votes.length}
                </button>
                {i.requests_count > 0 && (
                  <span className="inline-flex items-center gap-1" title="Clients qui l’ont demandée">
                    <Users className="h-3.5 w-3.5" /> {i.requests_count} client{i.requests_count > 1 ? 's' : ''}
                  </span>
                )}
                {i.commentaires > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare className="h-3.5 w-3.5" /> {i.commentaires}
                  </span>
                )}
                <span className="ml-auto flex items-center gap-1.5">
                  <Avatar membres={membres} id={i.created_by} taille="h-5 w-5 text-[9px]" />
                  {new Date(i.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {ouverte && <FicheIdee idee={ouverte} membres={membres} moi={moi} onFermer={() => setOuverte(null)} onChange={charger} />}
    </div>
  )
}

export default function PageIdees() {
  return (
    <Suspense fallback={<Chargement />}>
      <Idees />
    </Suspense>
  )
}

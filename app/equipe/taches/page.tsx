'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, ChevronLeft, ChevronRight, Plus, Repeat, Trash2 } from 'lucide-react'
import {
  ajouterJours,
  ajouterMois,
  aujourdhuiParis,
  debutMois,
  libelleJour,
  libelleMois,
  lundiDe,
  PRODUIT_LABELS,
  PRODUITS,
  prenomDe,
  TACHE_STATUT_LABELS,
  TACHE_STATUTS,
  type Produit,
  type TacheStatut,
} from '@/lib/equipe'
import { api, Avatar, Bouton, Carte, champ, Chargement, ChoixPersonne, Commentaires, EnTete, Modale, Pastille, useMembres } from '@/components/equipe/ui'

type Tache = any

// ── Priorités de la semaine ────────────────────────────────────────────────

function Priorites({ membres, moi }: { membres: any[]; moi: string | null }) {
  const [semaine, setSemaine] = useState(lundiDe(aujourdhuiParis()))
  const [liste, setListe] = useState<any[]>([])
  const [brouillons, setBrouillons] = useState<Record<number, string>>({})

  const charger = useCallback(() => {
    api(`/api/equipe/priorites?semaine=${semaine}`).then((d) => {
      setListe(d.priorites)
      const b: Record<number, string> = {}
      for (const p of d.priorites) if (p.profile_id === moi) b[p.position] = p.title
      setBrouillons(b)
    })
  }, [semaine, moi])
  useEffect(() => {
    if (moi) charger()
  }, [charger, moi])

  async function enregistrer(position: number, maj: Record<string, any>) {
    const actuelle = liste.find((p) => p.profile_id === moi && p.position === position)
    await api('/api/equipe/priorites', {
      method: 'PUT',
      body: { week_start: semaine, position, title: brouillons[position] ?? actuelle?.title ?? '', done: actuelle?.done, blocage: actuelle?.blocage, ...maj },
    })
    charger()
  }

  const estCetteSemaine = semaine === lundiDe(aujourdhuiParis())

  return (
    <Carte
      titre={
        <span id="priorites" className="inline-flex items-center gap-2">
          Les 3 priorités de la semaine du {libelleJour(semaine, { day: 'numeric', month: 'long' })}
        </span>
      }
      action={
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setSemaine(ajouterJours(semaine, -7))} className="p-1.5 rounded-lg hover:bg-slate-100" aria-label="Semaine précédente">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button type="button" onClick={() => setSemaine(ajouterJours(semaine, 7))} className="p-1.5 rounded-lg hover:bg-slate-100" aria-label="Semaine suivante">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      }
    >
      <p className="text-xs text-slate-500 mb-4">
        Le lundi, chacun pose trois priorités. Le vendredi, on coche, ou on écrit en une ligne ce qui a bloqué. On voit l’avancée, jamais les heures.
      </p>
      <div className="grid md:grid-cols-2 gap-6">
        {membres.map((m) => {
          const moiMeme = m.id === moi
          return (
            <div key={m.id}>
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-800 mb-2">
                <Avatar membres={membres} id={m.id} /> {prenomDe(m)} {moiMeme && <span className="text-xs font-normal text-slate-400">(vous)</span>}
              </p>
              <div className="space-y-2">
                {[1, 2, 3].map((pos) => {
                  const p = liste.find((x) => x.profile_id === m.id && x.position === pos)
                  if (!moiMeme) {
                    return (
                      <div key={pos} className={`rounded-xl border px-3 py-2 text-sm ${p?.done ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-slate-200 text-slate-700'}`}>
                        {p ? (
                          <>
                            {p.done ? '✅ ' : ''}
                            {p.title}
                            {p.blocage && <span className="block text-xs text-amber-700">Bloqué : {p.blocage}</span>}
                          </>
                        ) : (
                          <span className="text-slate-400">Priorité {pos} non posée</span>
                        )}
                      </div>
                    )
                  }
                  return (
                    <div key={pos} className="rounded-xl border border-slate-200 p-2 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          disabled={!p}
                          checked={Boolean(p?.done)}
                          onChange={(e) => enregistrer(pos, { done: e.target.checked })}
                          className="h-4 w-4 rounded accent-violet-600"
                          aria-label="Fait"
                        />
                        <input
                          value={brouillons[pos] ?? ''}
                          onChange={(e) => setBrouillons((b) => ({ ...b, [pos]: e.target.value }))}
                          onBlur={() => (brouillons[pos] ?? '') !== (p?.title ?? '') && enregistrer(pos, {})}
                          placeholder={`Priorité ${pos}`}
                          className={`flex-1 bg-transparent text-sm outline-none ${p?.done ? 'line-through text-slate-400' : ''}`}
                        />
                      </div>
                      {p && !p.done && (estCetteSemaine || p.blocage) && (
                        <input
                          defaultValue={p.blocage || ''}
                          onBlur={(e) => e.target.value !== (p.blocage || '') && enregistrer(pos, { blocage: e.target.value })}
                          placeholder="Ce qui bloque (facultatif)"
                          className="w-full bg-amber-50/60 rounded-lg px-2 py-1 text-xs outline-none placeholder:text-amber-700/50"
                        />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </Carte>
  )
}

// ── Formulaire / détail d'une tâche ────────────────────────────────────────

function FicheTache({ tache, membres, onFermer, onChange }: { tache: Tache; membres: any[]; onFermer: () => void; onChange: () => void }) {
  const [t, setT] = useState<Tache>(tache)
  const nouvelle = !tache.id
  const [occupe, setOccupe] = useState(false)

  async function enregistrer() {
    if (!t.title?.trim()) return
    setOccupe(true)
    try {
      if (nouvelle) await api('/api/equipe/taches', { body: t })
      else await api(`/api/equipe/taches/${t.id}`, { method: 'PATCH', body: t })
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
        <input value={t.title || ''} onChange={(e) => setT({ ...t, title: e.target.value })} placeholder="Ce qu’il faut faire" className={champ} autoFocus />
        <textarea value={t.description || ''} onChange={(e) => setT({ ...t, description: e.target.value })} placeholder="Détails (facultatif)" rows={3} className={champ} />
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs text-slate-500">
            Qui
            <ChoixPersonne membres={membres} valeur={t.assignee_id} onChange={(v) => setT({ ...t, assignee_id: v })} />
          </label>
          <label className="text-xs text-slate-500">
            Statut
            <select value={t.status || 'a_faire'} onChange={(e) => setT({ ...t, status: e.target.value })} className={champ}>
              {TACHE_STATUTS.map((s) => (
                <option key={s} value={s}>
                  {TACHE_STATUT_LABELS[s].label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs text-slate-500">
            Échéance
            <input type="date" value={t.due_date || ''} onChange={(e) => setT({ ...t, due_date: e.target.value || null })} className={champ} />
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
        {nouvelle && (
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={t.recurrence === 'mensuelle'}
              onChange={(e) => setT({ ...t, recurrence: e.target.checked ? 'mensuelle' : null, recurrence_day: t.recurrence_day || 5 })}
              className="rounded accent-violet-600"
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
          <p className="text-xs text-slate-500">
            {t.idee && (
              <Link href={`/equipe/idees?id=${t.idee.id}`} className="text-violet-600 underline">
                Idée : {t.idee.title}
              </Link>
            )}
            {t.sortie && (
              <Link href={`/equipe/sorties/${t.sortie.id}`} className="text-violet-600 underline">
                Fiche : {t.sortie.title}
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

// ── Page ───────────────────────────────────────────────────────────────────

function Taches() {
  const params = useSearchParams()
  // Ouverture par lien (?id=…) une seule fois : un rechargement de la liste
  // ne doit pas rouvrir la fiche qu'on vient de fermer.
  const idTraite = useRef<string | null>(null)
  const { membres, moi } = useMembres()
  const [mois, setMois] = useState(debutMois(aujourdhuiParis()))
  const [taches, setTaches] = useState<Tache[] | null>(null)
  const [modeles, setModeles] = useState<Tache[]>([])
  const [ouverte, setOuverte] = useState<Tache | null>(null)
  const [vue, setVue] = useState<'personnes' | 'statuts'>('personnes')
  const [rapide, setRapide] = useState<Record<string, string>>({})

  const charger = useCallback(() => {
    api(`/api/equipe/taches?mois=${mois}`).then((d) => {
      setTaches(d.taches)
      setModeles(d.modeles)
    })
  }, [mois])
  useEffect(() => charger(), [charger])

  useEffect(() => {
    const id = params.get('id')
    if (id && taches && idTraite.current !== id) {
      const t = taches.find((x) => x.id === id)
      if (t) {
        idTraite.current = id
        setOuverte(t)
      }
    }
  }, [params, taches])

  async function changerStatut(t: Tache, status: TacheStatut) {
    setTaches((l) => l!.map((x) => (x.id === t.id ? { ...x, status } : x)))
    await api(`/api/equipe/taches/${t.id}`, { method: 'PATCH', body: { status } })
  }

  async function ajoutRapide(cle: string, assignee: string | null, status?: TacheStatut) {
    const title = (rapide[cle] || '').trim()
    if (!title) return
    setRapide((r) => ({ ...r, [cle]: '' }))
    await api('/api/equipe/taches', { body: { title, assignee_id: assignee, month: mois, status } })
    charger()
  }

  const colonnes = useMemo(() => {
    if (vue === 'personnes') {
      return [
        ...membres.map((m) => ({ cle: m.id, titre: prenomDe(m), assignee: m.id as string | null, filtre: (t: Tache) => t.assignee_id === m.id })),
        { cle: 'deux', titre: 'Les deux', assignee: null, filtre: (t: Tache) => !t.assignee_id },
      ]
    }
    return TACHE_STATUTS.map((s) => ({ cle: s, titre: TACHE_STATUT_LABELS[s].label, assignee: moi, filtre: (t: Tache) => t.status === s, status: s }))
  }, [vue, membres, moi])

  const jour = aujourdhuiParis()
  const stats = taches
    ? {
        total: taches.length,
        finies: taches.filter((t) => t.status === 'terminee').length,
        enCours: taches.filter((t) => t.status === 'en_cours').length,
        retard: taches.filter((t) => t.status !== 'terminee' && t.due_date && t.due_date < jour).length,
      }
    : null

  return (
    <div className="space-y-6">
      <EnTete
        titre="Tâches et priorités"
        sousTitre="Qui fait quoi ce mois-ci, où ça en est, et ce qui glisse."
        actions={
          <Bouton onClick={() => setOuverte({ month: mois, assignee_id: moi, status: 'a_faire' })}>
            <Plus className="h-4 w-4" /> Nouvelle tâche
          </Bouton>
        }
      />

      <Priorites membres={membres} moi={moi} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setMois(ajouterMois(mois, -1))} className="p-2 rounded-lg hover:bg-white" aria-label="Mois précédent">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <h2 className="text-lg font-semibold text-slate-900 w-40 text-center">{libelleMois(mois)}</h2>
          <button type="button" onClick={() => setMois(ajouterMois(mois, 1))} className="p-2 rounded-lg hover:bg-white" aria-label="Mois suivant">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        {stats && (
          <p className="text-sm text-slate-500">
            {stats.finies}/{stats.total} terminées · {stats.enCours} en cours
            {stats.retard > 0 && <span className="text-rose-600"> · {stats.retard} en retard</span>}
          </p>
        )}
        <div className="inline-flex p-0.5 rounded-xl bg-slate-200/60 text-xs font-medium">
          {(['personnes', 'statuts'] as const).map((v) => (
            <button key={v} type="button" onClick={() => setVue(v)} className={`px-3 py-1.5 rounded-lg ${vue === v ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500'}`}>
              Par {v === 'personnes' ? 'personne' : 'statut'}
            </button>
          ))}
        </div>
      </div>

      {!taches ? (
        <Chargement />
      ) : (
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(260px, 1fr))` }}>
          {colonnes.map((c: any) => {
            const liste = taches.filter(c.filtre).sort((a, b) => (a.status === 'terminee' ? 1 : 0) - (b.status === 'terminee' ? 1 : 0) || String(a.due_date || '9').localeCompare(String(b.due_date || '9')))
            return (
              <div key={c.cle} className="rounded-2xl bg-slate-100/70 p-3">
                <div className="flex items-center justify-between mb-2 px-1">
                  <p className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                    {vue === 'personnes' && <Avatar membres={membres} id={c.assignee} />}
                    {c.titre}
                  </p>
                  <span className="text-xs text-slate-400">{liste.length}</span>
                </div>
                <div className="space-y-2">
                  {liste.map((t) => {
                    const retard = t.status !== 'terminee' && t.due_date && t.due_date < jour
                    return (
                      <div key={t.id} className={`rounded-xl bg-white border p-3 shadow-sm ${retard ? 'border-rose-200' : 'border-slate-200'}`}>
                        <button type="button" onClick={() => setOuverte(t)} className={`text-left text-sm w-full ${t.status === 'terminee' ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                          {t.title}
                        </button>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <select
                            value={t.status}
                            onChange={(e) => changerStatut(t, e.target.value as TacheStatut)}
                            className={`text-[11px] font-medium rounded-full px-2 py-0.5 outline-none cursor-pointer ${TACHE_STATUT_LABELS[t.status as TacheStatut].classes}`}
                          >
                            {TACHE_STATUTS.map((s) => (
                              <option key={s} value={s}>
                                {TACHE_STATUT_LABELS[s].label}
                              </option>
                            ))}
                          </select>
                          {vue === 'statuts' && <Avatar membres={membres} id={t.assignee_id} taille="h-5 w-5 text-[9px]" />}
                          {t.product && <Pastille classes={PRODUIT_LABELS[t.product as Produit].classes}>{PRODUIT_LABELS[t.product as Produit].label}</Pastille>}
                          {t.due_date && (
                            <span className={`text-[11px] ${retard ? 'text-rose-600 font-semibold inline-flex items-center gap-0.5' : 'text-slate-400'}`}>
                              {retard && <AlertTriangle className="h-3 w-3" />}
                              {t.due_date.split('-').reverse().slice(0, 2).join('/')}
                            </span>
                          )}
                          {t.glissee && <Pastille classes="bg-amber-50 text-amber-700">Reportée</Pastille>}
                          {t.recurrence_parent_id && <Repeat className="h-3 w-3 text-slate-400" />}
                        </div>
                      </div>
                    )
                  })}
                  <input
                    value={rapide[c.cle] || ''}
                    onChange={(e) => setRapide((r) => ({ ...r, [c.cle]: e.target.value }))}
                    onKeyDown={(e) => e.key === 'Enter' && ajoutRapide(c.cle, c.assignee, c.status)}
                    placeholder="+ Ajouter (Entrée)"
                    className="w-full rounded-xl border border-dashed border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:bg-white focus:border-violet-300"
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}

      {modeles.length > 0 && (
        <Carte titre={<span className="inline-flex items-center gap-2"><Repeat className="h-4 w-4 text-violet-600" /> Tâches récurrentes (recréées chaque mois)</span>}>
          <ul className="divide-y divide-slate-100">
            {modeles.map((m) => (
              <li key={m.id} className="py-2 flex items-center justify-between gap-2 text-sm">
                <span className="flex items-center gap-2 min-w-0">
                  <Avatar membres={membres} id={m.assignee_id} />
                  <span className="truncate">{m.title}</span>
                  <span className="text-xs text-slate-400 shrink-0">le {m.recurrence_day} du mois</span>
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    if (!confirm('Arrêter cette tâche récurrente ? Les tâches déjà créées restent.')) return
                    await api(`/api/equipe/taches/${m.id}`, { method: 'DELETE' })
                    charger()
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  aria-label="Arrêter"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </Carte>
      )}

      {ouverte && <FicheTache tache={ouverte} membres={membres} onFermer={() => setOuverte(null)} onChange={charger} />}
    </div>
  )
}

export default function PageTaches() {
  return (
    <Suspense fallback={<Chargement />}>
      <Taches />
    </Suspense>
  )
}

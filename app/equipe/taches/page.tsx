'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, Plus, Repeat, Trash2 } from 'lucide-react'
import { ajouterMois, aujourdhuiParis, debutMois, libelleMois, lundiDe, prenomDe } from '@/lib/equipe'
import { api, Avatar, Bouton, Carte, Chargement, EnTete, useMembres } from '@/components/equipe/ui'
import { FicheTache, LigneTache, type Tache } from '@/components/equipe/taches'

/**
 * Les tâches du mois, en listes à cocher : une par personne, les deux
 * visibles. Ce qui reste à faire d'abord (en retard et prioritaire en tête),
 * ce qui est fait replié en bas.
 */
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
  const [rapide, setRapide] = useState<Record<string, string>>({})
  const [faitesOuvertes, setFaitesOuvertes] = useState<Record<string, boolean>>({})
  const semaine = lundiDe(aujourdhuiParis())
  const jour = aujourdhuiParis()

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

  const maj = (t: Tache) => setTaches((l) => l!.map((x) => (x.id === t.id ? { ...x, ...t } : x)))

  async function ajoutRapide(cle: string, assignee: string | null) {
    const title = (rapide[cle] || '').trim()
    if (!title) return
    setRapide((r) => ({ ...r, [cle]: '' }))
    await api('/api/equipe/taches', { body: { title, assignee_id: assignee, month: mois } })
    charger()
  }

  // Moi d'abord : c'est ma liste que je viens cocher. Puis l'autre, puis « Les deux ».
  const sections = useMemo(() => {
    const ordre = [...membres].sort((a, b) => (a.id === moi ? -1 : b.id === moi ? 1 : 0))
    return [
      ...ordre.map((m) => ({ cle: m.id as string, titre: prenomDe(m), assignee: m.id as string | null, moiMeme: m.id === moi })),
      { cle: 'deux', titre: 'Les deux', assignee: null as string | null, moiMeme: false },
    ]
  }, [membres, moi])

  const tri = (a: Tache, b: Tache) => {
    const poids = (t: Tache) => (t.due_date && t.due_date < jour ? 0 : t.priorite_semaine === semaine ? 1 : t.status === 'en_cours' ? 2 : 3)
    return poids(a) - poids(b) || String(a.due_date || '9').localeCompare(String(b.due_date || '9'))
  }

  const total = taches?.length || 0
  const finies = taches?.filter((t) => t.status === 'terminee').length || 0

  return (
    <div className="space-y-6">
      <EnTete
        actions={
          <Bouton onClick={() => setOuverte({ month: mois, assignee_id: moi, status: 'a_faire' })}>
            <Plus className="h-4 w-4" /> Nouvelle tâche
          </Bouton>
        }
      />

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
        {taches && total > 0 && (
          <div className="flex items-center gap-3 min-w-[180px] flex-1 sm:flex-none">
            <div className="h-2 flex-1 sm:w-40 rounded-full bg-slate-200 overflow-hidden">
              <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.round((finies / total) * 100)}%` }} />
            </div>
            <span className="text-sm text-slate-600 whitespace-nowrap">
              {finies}/{total} faites
            </span>
          </div>
        )}
      </div>

      {!taches ? (
        <Chargement />
      ) : (
        <div className="grid lg:grid-cols-3 gap-4 items-start">
          {sections.map((s) => {
            const siennes = taches.filter((t) => (s.assignee ? t.assignee_id === s.assignee : !t.assignee_id))
            const aFaire = siennes.filter((t) => t.status !== 'terminee').sort(tri)
            const faites = siennes.filter((t) => t.status === 'terminee')
            const ouvert = faitesOuvertes[s.cle]
            return (
              <section key={s.cle} className="rounded-2xl bg-slate-100/70 p-3 min-w-0">
                <div className="flex items-center gap-2 mb-2 px-1">
                  {s.assignee ? <Avatar membres={membres} id={s.assignee} /> : <Avatar membres={membres} id={null} />}
                  <p className="text-sm font-semibold text-slate-800">
                    {s.titre} {s.moiMeme && <span className="text-xs font-normal text-slate-400">(vous)</span>}
                  </p>
                  <span className="ml-auto text-xs text-slate-400">
                    {faites.length}/{siennes.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {aFaire.map((t) => (
                    <LigneTache
                      key={t.id}
                      tache={t}
                      membres={membres}
                      semaine={semaine}
                      modifiable={s.moiMeme || !s.assignee}
                      onChange={maj}
                      onOuvrir={setOuverte}
                    />
                  ))}
                  {aFaire.length === 0 && <p className="text-xs text-slate-400 px-1 py-2">Rien à faire ce mois-ci.</p>}
                  <input
                    value={rapide[s.cle] || ''}
                    onChange={(e) => setRapide((r) => ({ ...r, [s.cle]: e.target.value }))}
                    onKeyDown={(e) => e.key === 'Enter' && ajoutRapide(s.cle, s.assignee)}
                    placeholder="+ Ajouter une tâche (Entrée)"
                    className="w-full rounded-xl border border-dashed border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:bg-white focus:border-violet-300"
                  />
                  {faites.length > 0 && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setFaitesOuvertes((o) => ({ ...o, [s.cle]: !o[s.cle] }))}
                        className="w-full flex items-center gap-1 px-1 py-1.5 text-xs text-slate-500 hover:text-slate-800"
                      >
                        <ChevronDown className={`h-3.5 w-3.5 transition ${ouvert ? '' : '-rotate-90'}`} />
                        Faites ({faites.length})
                      </button>
                      {ouvert && (
                        <div className="space-y-2 opacity-80">
                          {faites.map((t) => (
                            <LigneTache key={t.id} tache={t} membres={membres} semaine={semaine} modifiable={s.moiMeme || !s.assignee} onChange={maj} onOuvrir={setOuverte} />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </section>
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

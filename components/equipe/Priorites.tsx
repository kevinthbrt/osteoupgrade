'use client'

import { useCallback, useEffect, useState } from 'react'
import { Star } from 'lucide-react'
import { aujourdhuiParis, debutMois, prenomDe } from '@/lib/equipe'
import { api, Avatar, Carte } from './ui'
import { actionsTache, FicheTache, LigneTache, type Tache } from './taches'

/**
 * Les priorités : les tâches étoilées de chacun, sans date limite. Une tâche
 * reste ici jusqu'à ce qu'elle soit cochée (elle s'affiche alors barrée
 * jusqu'à la fin de la semaine) ou qu'on retire son étoile. Les deux
 * colonnes sont visibles de tous.
 */
const CONSEILLE = 3

export default function Priorites({ membres, moi }: { membres: any[]; moi: string | null }) {
  const [liste, setListe] = useState<Tache[]>([])
  const [mesTaches, setMesTaches] = useState<Tache[]>([])
  const [nouvelle, setNouvelle] = useState('')
  const [ouverte, setOuverte] = useState<Tache | null>(null)

  const charger = useCallback(() => {
    api('/api/equipe/taches?prioritaires=1').then((d) => setListe(d.taches))
    // Mes tâches ouvertes, pour en étoiler une plutôt que de la réécrire.
    api(`/api/equipe/taches?mois=${debutMois(aujourdhuiParis())}`).then((d) =>
      setMesTaches(d.taches.filter((t: Tache) => t.status !== 'terminee' && !t.prioritaire && (t.assignee_id === moi || !t.assignee_id)))
    )
  }, [moi])
  useEffect(() => {
    if (moi) charger()
  }, [charger, moi])

  // Étoile retirée : la tâche quitte la liste ; sinon elle est mise à jour.
  const maj = (t: Tache) => setListe((l) => (t.prioritaire ? l.map((x) => (x.id === t.id ? t : x)) : l.filter((x) => x.id !== t.id)))

  async function ajouter() {
    const title = nouvelle.trim()
    if (!title || !moi) return
    setNouvelle('')
    await api('/api/equipe/taches', { body: { title, assignee_id: moi, prioritaire: true } })
    charger()
  }

  async function etoiler(id: string) {
    const t = mesTaches.find((x) => x.id === id)
    if (!t) return
    await actionsTache.etoile(t, true)
    charger()
  }

  // Ouvertes d'abord, terminées cette semaine ensuite.
  const ordre = (a: Tache, b: Tache) => (a.status === 'terminee' ? 1 : 0) - (b.status === 'terminee' ? 1 : 0)

  return (
    <Carte
      titre={
        <span id="priorites" className="inline-flex items-center gap-2">
          <Star className="h-4 w-4 text-amber-500" fill="currentColor" />
          Priorités
        </span>
      }
    >
      <p className="text-xs text-slate-500 mb-4">
        Les tâches étoilées ☆ de chacun. Elles restent ici jusqu’à ce qu’elles soient faites : la cocher ici la coche partout.
      </p>
      <div className="grid md:grid-cols-2 gap-6">
        {membres.map((m) => {
          const moiMeme = m.id === moi
          const siennes = liste.filter((t) => t.assignee_id === m.id).sort(ordre)
          const ouvertes = siennes.filter((t) => t.status !== 'terminee').length
          const faites = siennes.length - ouvertes
          return (
            <div key={m.id} className="min-w-0">
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-800 mb-2">
                <Avatar membres={membres} id={m.id} /> {prenomDe(m)}
                {moiMeme && <span className="text-xs font-normal text-slate-400">(vous)</span>}
                {siennes.length > 0 && (
                  <span className="ml-auto text-xs font-normal text-slate-400">
                    {ouvertes} en cours{faites ? `, ${faites} faite${faites > 1 ? 's' : ''} cette semaine` : ''}
                  </span>
                )}
              </p>
              <div className="space-y-2">
                {siennes.length === 0 && <p className="text-xs text-slate-400 py-1">Aucune tâche étoilée.</p>}
                {siennes.map((t) => (
                  <LigneTache key={t.id} tache={t} membres={membres} modifiable={moiMeme} onChange={maj} onOuvrir={setOuverte} />
                ))}
                {moiMeme && ouvertes > CONSEILLE && (
                  <p className="text-xs text-amber-700">
                    {ouvertes} priorités ouvertes : si tout est prioritaire, plus rien ne l’est. Retirez l’étoile de celles qui peuvent attendre.
                  </p>
                )}
                {moiMeme && (
                  <div className="space-y-2 pt-1">
                    <input
                      value={nouvelle}
                      onChange={(e) => setNouvelle(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && ajouter()}
                      onBlur={ajouter}
                      placeholder="+ Nouvelle priorité (Entrée)"
                      className="w-full rounded-xl border border-dashed border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:bg-white focus:border-violet-300"
                    />
                    {mesTaches.length > 0 && (
                      <select
                        value=""
                        onChange={(e) => e.target.value && etoiler(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600"
                      >
                        <option value="">☆ Ou étoiler une de mes tâches…</option>
                        {mesTaches.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.title}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
      {ouverte && <FicheTache tache={ouverte} membres={membres} onFermer={() => setOuverte(null)} onChange={charger} />}
    </Carte>
  )
}

'use client'

import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Star } from 'lucide-react'
import { ajouterJours, aujourdhuiParis, debutMois, libelleJour, lundiDe, prenomDe } from '@/lib/equipe'
import { api, Avatar, Carte } from './ui'
import { actionsTache, FicheTache, LigneTache, type Tache } from './taches'

/**
 * Les priorités de la semaine : les tâches marquées d'une étoile pour ce
 * lundi. Les deux colonnes sont visibles de tous ; chacun ajoute les siennes,
 * en écrivant une nouvelle tâche ou en étoilant une tâche déjà prévue.
 */
const CONSEILLE = 3

export default function Priorites({ membres, moi }: { membres: any[]; moi: string | null }) {
  const cetteSemaine = lundiDe(aujourdhuiParis())
  const [semaine, setSemaine] = useState(cetteSemaine)
  const [liste, setListe] = useState<Tache[]>([])
  const [mesTaches, setMesTaches] = useState<Tache[]>([])
  const [nouvelle, setNouvelle] = useState('')
  const [ouverte, setOuverte] = useState<Tache | null>(null)

  const charger = useCallback(() => {
    api(`/api/equipe/taches?semaine=${semaine}`).then((d) => setListe(d.taches))
    // Mes tâches ouvertes, pour en étoiler une plutôt que de la réécrire.
    api(`/api/equipe/taches?mois=${debutMois(aujourdhuiParis())}`).then((d) =>
      setMesTaches(d.taches.filter((t: Tache) => t.status !== 'terminee' && (t.assignee_id === moi || !t.assignee_id)))
    )
  }, [semaine, moi])
  useEffect(() => {
    if (moi) charger()
  }, [charger, moi])

  const maj = (t: Tache) => setListe((l) => (t.priorite_semaine === semaine ? l.map((x) => (x.id === t.id ? t : x)) : l.filter((x) => x.id !== t.id)))

  async function ajouter() {
    const title = nouvelle.trim()
    if (!title || !moi) return
    setNouvelle('')
    await api('/api/equipe/taches', { body: { title, assignee_id: moi, priorite_semaine: semaine, month: debutMois(semaine < cetteSemaine ? semaine : aujourdhuiParis()) } })
    charger()
  }

  async function etoiler(id: string) {
    const t = mesTaches.find((x) => x.id === id)
    if (!t) return
    await actionsTache.etoile(t, semaine)
    charger()
  }

  const estCetteSemaine = semaine === cetteSemaine

  return (
    <Carte
      titre={
        <span id="priorites" className="inline-flex items-center gap-2">
          <Star className="h-4 w-4 text-amber-500" fill="currentColor" />
          Priorités {estCetteSemaine ? 'de la semaine' : `semaine du ${libelleJour(semaine, { day: 'numeric', month: 'long' })}`}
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
        Trois tâches par personne qui comptent vraiment cette semaine. L’étoile ☆ d’une tâche l’ajoute ici ; la cocher la termine partout.
      </p>
      <div className="grid md:grid-cols-2 gap-6">
        {membres.map((m) => {
          const moiMeme = m.id === moi
          const siennes = liste.filter((t) => t.assignee_id === m.id)
          const faites = siennes.filter((t) => t.status === 'terminee').length
          const candidates = moiMeme ? mesTaches.filter((t) => t.priorite_semaine !== semaine) : []
          return (
            <div key={m.id} className="min-w-0">
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-800 mb-2">
                <Avatar membres={membres} id={m.id} /> {prenomDe(m)}
                {moiMeme && <span className="text-xs font-normal text-slate-400">(vous)</span>}
                {siennes.length > 0 && (
                  <span className="ml-auto text-xs font-normal text-slate-400">
                    {faites}/{siennes.length} faites
                  </span>
                )}
              </p>
              <div className="space-y-2">
                {siennes.length === 0 && <p className="text-xs text-slate-400 py-1">Pas encore de priorité cette semaine.</p>}
                {siennes.map((t) => (
                  <LigneTache key={t.id} tache={t} membres={membres} semaine={semaine} modifiable={moiMeme} onChange={maj} onOuvrir={setOuverte} />
                ))}
                {moiMeme && siennes.length > CONSEILLE && (
                  <p className="text-xs text-amber-700">Plus de {CONSEILLE} priorités : toutes ne pourront pas l’être vraiment.</p>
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
                    {candidates.length > 0 && (
                      <select
                        value=""
                        onChange={(e) => e.target.value && etoiler(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600"
                      >
                        <option value="">☆ Ou choisir une de mes tâches…</option>
                        {candidates.map((t) => (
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

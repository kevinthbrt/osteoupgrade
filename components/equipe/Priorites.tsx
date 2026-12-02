'use client'

import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { ajouterJours, aujourdhuiParis, libelleJour, lundiDe, prenomDe } from '@/lib/equipe'
import { api, Avatar, Carte } from './ui'

// ── Priorités de la semaine ────────────────────────────────────────────────

export default function Priorites({ membres, moi }: { membres: any[]; moi: string | null }) {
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


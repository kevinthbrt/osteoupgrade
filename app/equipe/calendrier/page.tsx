'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import {
  ajouterJours,
  ajouterMois,
  aujourdhuiParis,
  CANAL_LABELS,
  CANAUX,
  debutMois,
  libelleJour,
  libelleMois,
  lundiDe,
  PUBLICATION_STATUT_LABELS,
  type Canal,
  type PublicationStatut,
} from '@/lib/equipe'
import PublicationModal from '@/components/equipe/PublicationModal'
import { api, Avatar, Bouton, Chargement, EnTete, Pastille, useMembres, Vide } from '@/components/equipe/ui'

const JOURS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

/** Jour (AAAA-MM-JJ) d'une date ISO, à l'heure du navigateur. */
function jourLocal(iso: string): string {
  const d = new Date(iso)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function Calendrier() {
  const params = useSearchParams()
  // Ouverture par lien (?id=…) une seule fois : un rechargement de la liste
  // ne doit pas rouvrir la fiche qu'on vient de fermer.
  const idTraite = useRef<string | null>(null)
  const { membres, moi } = useMembres()
  const [mois, setMois] = useState(debutMois(aujourdhuiParis()))
  const [pubs, setPubs] = useState<any[] | null>(null)
  const [sansDate, setSansDate] = useState<any[]>([])
  const [ouverte, setOuverte] = useState<any>(null)
  const [canal, setCanal] = useState('')

  const debutGrille = lundiDe(mois)
  const finGrille = ajouterJours(lundiDe(ajouterJours(ajouterMois(mois, 1), -1)), 7)

  const charger = useCallback(() => {
    const de = new Date(`${debutGrille}T00:00:00`).toISOString()
    const a = new Date(`${finGrille}T00:00:00`).toISOString()
    api(`/api/equipe/publications?de=${encodeURIComponent(de)}&a=${encodeURIComponent(a)}`).then((d) => {
      setPubs(d.publications)
      setSansDate(d.sansDate)
    })
  }, [debutGrille, finGrille])
  useEffect(() => charger(), [charger])

  // Ouverture directe depuis une notification (?id=…).
  useEffect(() => {
    const id = params.get('id')
    if (!id || idTraite.current === id) return
    const trouvee = [...(pubs || []), ...sansDate].find((p) => p.id === id)
    if (trouvee) {
      idTraite.current = id
      setOuverte(trouvee)
    } else if (pubs) {
      idTraite.current = id
      api(`/api/equipe/publications`).then((d) => {
        const p = [...d.publications, ...d.sansDate].find((x: any) => x.id === id)
        if (p) setOuverte(p)
      })
    }
  }, [params, pubs, sansDate])

  const jours = useMemo(() => {
    const l: string[] = []
    for (let j = debutGrille; j < finGrille; j = ajouterJours(j, 1)) l.push(j)
    return l
  }, [debutGrille, finGrille])

  const filtrees = (pubs || []).filter((p) => !canal || p.channel === canal)
  const parJour = useMemo(() => {
    const m: Record<string, any[]> = {}
    for (const p of filtrees) (m[jourLocal(p.scheduled_at)] ||= []).push(p)
    return m
  }, [filtrees])
  const aujourdhui = aujourdhuiParis()

  const nouvelle = (jour?: string) =>
    setOuverte({ channel: 'instagram', format: 'post', status: 'brouillon', assignee_id: moi, scheduled_at: jour ? new Date(`${jour}T18:00:00`).toISOString() : null })

  const Puce = ({ p }: { p: any }) => (
    <button
      type="button"
      onClick={() => setOuverte(p)}
      className={`w-full text-left rounded-lg px-1.5 py-1 text-[11px] leading-tight border ${
        p.status === 'publie' ? 'bg-emerald-50 border-emerald-100 text-emerald-900' : p.status === 'annule' ? 'bg-slate-50 border-slate-100 text-slate-400 line-through' : 'bg-white border-slate-200 text-slate-700 hover:border-violet-300'
      }`}
    >
      <span className="flex items-center gap-1">
        <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${CANAL_LABELS[p.channel as Canal].dot}`} />
        <span className="text-slate-400">{new Date(p.scheduled_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
      </span>
      <span className="block truncate">{p.title}</span>
    </button>
  )

  return (
    <div className="space-y-6">
      <EnTete
        titre="Calendrier éditorial"
        sousTitre="Instagram, TikTok, LinkedIn, newsletter. À l’heure prévue, une notification arrive avec le texte et les médias prêts à copier."
        actions={
          <Bouton onClick={() => nouvelle()}>
            <Plus className="h-4 w-4" /> Nouvelle publication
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
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => setCanal('')} className={`px-3 py-1.5 rounded-xl text-xs font-medium ${!canal ? 'bg-violet-600 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}>
            Tout
          </button>
          {CANAUX.filter((c) => c !== 'autre').map((c) => (
            <button key={c} type="button" onClick={() => setCanal(c)} className={`px-3 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 ${canal === c ? 'bg-violet-600 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}>
              <span className={`h-2 w-2 rounded-full ${CANAL_LABELS[c].dot}`} />
              {CANAL_LABELS[c].label}
            </button>
          ))}
        </div>
      </div>

      {!pubs ? (
        <Chargement />
      ) : (
        <>
          {/* Grille (ordinateur) */}
          <div className="hidden md:block rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
            <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
              {JOURS.map((j) => (
                <div key={j} className="px-2 py-2">
                  {j}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {jours.map((j) => {
                const horsMois = j.slice(0, 7) !== mois.slice(0, 7)
                return (
                  <div
                    key={j}
                    onDoubleClick={() => nouvelle(j)}
                    className={`min-h-[110px] border-b border-r border-slate-100 p-1.5 space-y-1 ${horsMois ? 'bg-slate-50/60' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs ${j === aujourdhui ? 'bg-violet-600 text-white rounded-full px-1.5 font-semibold' : horsMois ? 'text-slate-300' : 'text-slate-500'}`}>
                        {Number(j.slice(8))}
                      </span>
                      <button type="button" onClick={() => nouvelle(j)} className="opacity-0 hover:opacity-100 focus:opacity-100 p-0.5 text-slate-400 hover:text-violet-600" aria-label="Ajouter">
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    {(parJour[j] || []).map((p) => (
                      <Puce key={p.id} p={p} />
                    ))}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Liste (téléphone) */}
          <div className="md:hidden space-y-3">
            {jours.filter((j) => j.slice(0, 7) === mois.slice(0, 7) && parJour[j]?.length).length === 0 && <Vide>Rien de prévu ce mois-ci.</Vide>}
            {jours
              .filter((j) => j.slice(0, 7) === mois.slice(0, 7) && parJour[j]?.length)
              .map((j) => (
                <div key={j}>
                  <p className={`text-xs font-semibold mb-1 first-letter:uppercase ${j === aujourdhui ? 'text-violet-700' : 'text-slate-500'}`}>{libelleJour(j)}</p>
                  <div className="space-y-1.5">
                    {parJour[j].map((p) => (
                      <button key={p.id} type="button" onClick={() => setOuverte(p)} className="w-full text-left rounded-xl bg-white border border-slate-200 p-3 flex items-center gap-3">
                        <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${CANAL_LABELS[p.channel as Canal].dot}`} />
                        <span className="flex-1 min-w-0">
                          <span className="block text-sm text-slate-800 truncate">{p.title}</span>
                          <span className="block text-xs text-slate-400">
                            {new Date(p.scheduled_at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} · {CANAL_LABELS[p.channel as Canal].label}
                          </span>
                        </span>
                        <Avatar membres={membres} id={p.assignee_id} taille="h-5 w-5 text-[9px]" />
                        <Pastille classes={PUBLICATION_STATUT_LABELS[p.status as PublicationStatut].classes}>{PUBLICATION_STATUT_LABELS[p.status as PublicationStatut].label}</Pastille>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
          </div>

          {sansDate.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-slate-800 mb-2">À caler ({sansDate.length})</h2>
              <p className="text-xs text-slate-500 mb-2">Brouillons écrits (souvent par l’IA) qui n’ont pas encore de date.</p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {sansDate.map((p) => (
                  <button key={p.id} type="button" onClick={() => setOuverte(p)} className="text-left rounded-xl bg-white border border-dashed border-slate-300 p-3 hover:border-violet-300">
                    <span className="flex items-center gap-2 text-xs text-slate-500">
                      <span className={`h-2 w-2 rounded-full ${CANAL_LABELS[p.channel as Canal].dot}`} />
                      {CANAL_LABELS[p.channel as Canal].label}
                      {p.sortie && <span className="truncate">· {p.sortie.title}</span>}
                    </span>
                    <span className="block text-sm text-slate-800 mt-1 line-clamp-2">{p.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {ouverte && <PublicationModal publication={ouverte} membres={membres} onFermer={() => setOuverte(null)} onChange={charger} />}
    </div>
  )
}

export default function PageCalendrier() {
  return (
    <Suspense fallback={<Chargement />}>
      <Calendrier />
    </Suspense>
  )
}

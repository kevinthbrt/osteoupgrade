'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { AlertTriangle, ArrowRight, CalendarDays, Coins, Inbox, LifeBuoy, Lightbulb, ListChecks, Rocket, Target, UserSearch } from 'lucide-react'
import { URGENCE_STYLES } from '@/lib/customer-tracking'
import { CANAL_LABELS, formatEuros, libelleJour, prenomDe, PUBLICATION_STATUT_LABELS, type Canal, type PublicationStatut } from '@/lib/equipe'
import { api, Avatar, Carte, Chargement, Pastille, Vide } from '@/components/equipe/ui'

function Indicateur({ href, icone: Icone, valeur, libelle, detail, alerte }: { href: string; icone: any; valeur: string | number; libelle: string; detail?: string; alerte?: boolean }) {
  return (
    <Link href={href} className="group rounded-2xl bg-white border border-slate-200 shadow-sm p-4 hover:border-violet-300 transition">
      <div className="flex items-center justify-between">
        <span className={`h-9 w-9 rounded-xl flex items-center justify-center ${alerte ? 'bg-rose-50 text-rose-600' : 'bg-violet-50 text-violet-600'}`}>
          <Icone className="h-4 w-4" />
        </span>
        <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-violet-500" />
      </div>
      <p className="mt-3 text-2xl font-bold text-slate-900">{valeur}</p>
      <p className="text-sm text-slate-600">{libelle}</p>
      {detail && <p className="text-xs text-slate-400 mt-0.5">{detail}</p>}
    </Link>
  )
}

export default function TableauDeBord() {
  const [d, setD] = useState<any>(null)
  const [erreur, setErreur] = useState<string | null>(null)

  useEffect(() => {
    api('/api/equipe/dashboard').then(setD).catch((e) => setErreur(e.message))
  }, [])

  if (erreur) return <p className="text-rose-600">{erreur}</p>
  if (!d) return <Chargement />

  const moi = d.membres.find((m: any) => m.id === d.moi)
  const heure = new Date().getHours()
  const salut = heure < 18 ? 'Bonjour' : 'Bonsoir'
  const pubsDuJour = d.publications.filter((p: any) => p.scheduled_at.slice(0, 10) === d.jour)
  const pubsSemaine = d.publications.filter((p: any) => p.scheduled_at.slice(0, 10) !== d.jour)

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-500">{(() => {
          const j = libelleJour(d.jour)
          return j.charAt(0).toUpperCase() + j.slice(1)
        })()}</p>
        <h1 className="text-2xl font-bold text-slate-900">
          {salut} {prenomDe(moi)}
        </h1>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Indicateur
          href="/equipe/emails"
          icone={Inbox}
          valeur={d.boite.aTraiter}
          libelle="emails à traiter"
          detail={`${d.boite.pourMoi} pour vous, ${d.boite.sansResponsable} sans responsable`}
        />
        <Indicateur href="/equipe/clients" icone={UserSearch} valeur={d.relances.total} libelle="clients à relancer" detail={d.relances.urgentes ? `${d.relances.urgentes} urgent(s)` : undefined} alerte={d.relances.urgentes > 0} />
        <Indicateur href="/equipe/support" icone={LifeBuoy} valeur={d.support.ouverts} libelle="tickets ouverts" />
        <Indicateur href="/equipe/compta" icone={Coins} valeur={d.ventesMois == null ? '…' : formatEuros(d.ventesMois)} libelle="encaissés ce mois-ci" />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Priorités de la semaine */}
        <Carte
          className="lg:col-span-2"
          titre={<span className="inline-flex items-center gap-2"><Target className="h-4 w-4 text-violet-600" /> Les priorités de la semaine</span>}
          action={<Link href="/equipe/taches#priorites" className="text-xs text-violet-600 hover:underline">Modifier</Link>}
        >
          <div className="grid sm:grid-cols-2 gap-4">
            {d.membres.map((m: any) => {
              const prio = d.priorites.filter((p: any) => p.profile_id === m.id)
              return (
                <div key={m.id}>
                  <p className="flex items-center gap-2 text-sm font-semibold text-slate-800 mb-2">
                    <Avatar membres={d.membres} id={m.id} /> {prenomDe(m)}
                    {prio.length > 0 && <span className="text-xs font-normal text-slate-400">{prio.filter((p: any) => p.done).length}/{prio.length}</span>}
                  </p>
                  {prio.length === 0 ? (
                    <p className="text-xs text-slate-400">Pas encore posées cette semaine.</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {prio.map((p: any) => (
                        <li key={p.id} className={`text-sm flex gap-2 ${p.done ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                          <span>{p.done ? '✅' : '⬜'}</span>
                          <span className="min-w-0">
                            {p.title}
                            {p.blocage && <span className="block text-xs text-amber-700 no-underline">Bloqué : {p.blocage}</span>}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )
            })}
          </div>
        </Carte>

        {/* Objectifs */}
        <Carte titre="Objectifs du mois" action={<Link href="/equipe/roles" className="text-xs text-violet-600 hover:underline">Voir</Link>}>
          {d.objectifs.length === 0 ? (
            <Vide>
              Aucun objectif fixé. <Link href="/equipe/roles" className="text-violet-600 underline">En poser</Link>
            </Vide>
          ) : (
            <div className="space-y-3">
              {d.objectifs.map((o: any) => {
                const pct = o.valeur == null || !o.target ? 0 : Math.min(100, Math.round((o.valeur / o.target) * 100))
                return (
                  <div key={o.id}>
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-700">{o.label}</span>
                      <span className="font-semibold text-slate-900">
                        {o.valeur ?? '?'} / {o.target}
                      </span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className={`h-full rounded-full ${pct >= 100 ? 'bg-emerald-500' : 'bg-violet-500'}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </Carte>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Tâches */}
        <Carte titre={<span className="inline-flex items-center gap-2"><ListChecks className="h-4 w-4 text-violet-600" /> Mes tâches</span>} action={<Link href="/equipe/taches" className="text-xs text-violet-600 hover:underline">Tout voir</Link>}>
          {d.taches.enRetard.length > 0 && (
            <p className="mb-2 text-xs text-rose-700 bg-rose-50 rounded-lg px-2.5 py-1.5 inline-flex items-center gap-1">
              <AlertTriangle className="h-3.5 w-3.5" /> {d.taches.enRetard.length} tâche(s) en retard dans l’équipe
            </p>
          )}
          {d.taches.miennes.length === 0 ? (
            <Vide>Rien d’assigné. Bonne journée !</Vide>
          ) : (
            <ul className="divide-y divide-slate-100">
              {d.taches.miennes.slice(0, 8).map((t: any) => (
                <li key={t.id} className="py-2 flex items-center justify-between gap-2">
                  <Link href={`/equipe/taches?id=${t.id}`} className="text-sm text-slate-700 hover:text-violet-700 min-w-0 truncate">
                    {t.title}
                  </Link>
                  {t.due_date && (
                    <span className={`text-[11px] shrink-0 ${t.due_date < d.jour ? 'text-rose-600 font-semibold' : 'text-slate-400'}`}>
                      {t.due_date.split('-').reverse().slice(0, 2).join('/')}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Carte>

        {/* Publications */}
        <Carte titre={<span className="inline-flex items-center gap-2"><CalendarDays className="h-4 w-4 text-violet-600" /> À publier</span>} action={<Link href="/equipe/calendrier" className="text-xs text-violet-600 hover:underline">Calendrier</Link>}>
          {d.publications.length === 0 ? (
            <Vide>Rien de prévu cette semaine. La dette de com attend : {d.detteCom} fiche(s) à fort potentiel.</Vide>
          ) : (
            <div className="space-y-3">
              {[
                ['Aujourd’hui', pubsDuJour],
                ['Cette semaine', pubsSemaine],
              ].map(([titre, liste]: any) =>
                liste.length ? (
                  <div key={titre}>
                    <p className="text-[11px] uppercase tracking-wide text-slate-400 mb-1">{titre}</p>
                    <ul className="space-y-1.5">
                      {liste.map((p: any) => (
                        <li key={p.id}>
                          <Link href={`/equipe/calendrier?id=${p.id}`} className="flex items-center gap-2 text-sm hover:text-violet-700">
                            <span className={`h-2 w-2 rounded-full shrink-0 ${CANAL_LABELS[p.channel as Canal].dot}`} />
                            <span className="text-slate-400 text-xs w-20 shrink-0">
                              {new Date(p.scheduled_at).toLocaleString('fr-FR', { weekday: titre === 'Aujourd’hui' ? undefined : 'short', hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <span className="truncate text-slate-700">{p.title}</span>
                            <Pastille classes={PUBLICATION_STATUT_LABELS[p.status as PublicationStatut].classes}>{PUBLICATION_STATUT_LABELS[p.status as PublicationStatut].label}</Pastille>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null
              )}
            </div>
          )}
        </Carte>

        {/* Relances */}
        <Carte titre={<span className="inline-flex items-center gap-2"><UserSearch className="h-4 w-4 text-violet-600" /> Relances du jour</span>} action={<Link href="/equipe/clients" className="text-xs text-violet-600 hover:underline">Suivi client</Link>}>
          {d.relances.premieres.length === 0 ? (
            <Vide>Personne à relancer.</Vide>
          ) : (
            <ul className="space-y-2">
              {d.relances.premieres.map((r: any) => (
                <li key={r.id} className="flex gap-2">
                  <span className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${URGENCE_STYLES[r.urgence as 1 | 2 | 3 | 4].point}`} />
                  <div className="min-w-0">
                    <p className="text-sm text-slate-800 truncate">{r.nom}</p>
                    <p className="text-xs text-slate-500 truncate">{r.raison}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Carte>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Carte titre={<span className="inline-flex items-center gap-2"><Inbox className="h-4 w-4 text-violet-600" /> Derniers emails à traiter</span>} className="lg:col-span-2">
          {d.boite.derniers.length === 0 ? (
            <Vide>Boîte à zéro.</Vide>
          ) : (
            <ul className="divide-y divide-slate-100">
              {d.boite.derniers.map((e: any) => (
                <li key={e.id} className="py-2 flex items-start gap-2">
                  <Avatar membres={d.membres} id={e.assigned_to} personne />
                  <Link href="/equipe/emails" className="min-w-0 flex-1">
                    <p className="text-sm text-slate-800 truncate">
                      <span className="font-medium">{e.from_name || e.from_email}</span> : {e.subject || '(sans objet)'}
                    </p>
                    {e.ai_summary && <p className="text-xs text-slate-500 truncate">{e.ai_summary}</p>}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Carte>

        <Carte titre="Communication">
          <div className="space-y-2 text-sm">
            <Link href="/equipe/sorties?filtre=jamais" className="flex items-center justify-between rounded-xl bg-rose-50 px-3 py-2 text-rose-800 hover:bg-rose-100">
              <span className="inline-flex items-center gap-2"><Rocket className="h-4 w-4" /> Dette de com (fort potentiel)</span>
              <span className="font-bold">{d.detteCom}</span>
            </Link>
            <Link href="/equipe/sorties" className="flex items-center justify-between rounded-xl bg-amber-50 px-3 py-2 text-amber-800 hover:bg-amber-100">
              <span className="inline-flex items-center gap-2"><ListChecks className="h-4 w-4" /> Kits com à remplir</span>
              <span className="font-bold">{d.kitsAFaire.length}</span>
            </Link>
            <Link href="/equipe/idees" className="flex items-center justify-between rounded-xl bg-violet-50 px-3 py-2 text-violet-800 hover:bg-violet-100">
              <span className="inline-flex items-center gap-2"><Lightbulb className="h-4 w-4" /> Nouvelles idées</span>
              <span className="font-bold">{d.nouvellesIdees}</span>
            </Link>
          </div>
        </Carte>
      </div>
    </div>
  )
}

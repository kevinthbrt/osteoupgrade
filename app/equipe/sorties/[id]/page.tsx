'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, BarChart3, CalendarPlus, Check, Download, Flame, Loader2, Plus, Sparkles, Trash2 } from 'lucide-react'
import {
  ajouterJours,
  aujourdhuiParis,
  CANAL_LABELS,
  CANAUX,
  COM_STATUT_LABELS,
  COM_STATUTS,
  MEDIA_STATUT_LABELS,
  PLAN_DIFFUSION,
  POTENTIEL_LABELS,
  PRODUIT_LABELS,
  PUBLICATION_STATUT_LABELS,
  SORTIE_KIND_LABELS,
  TACHE_STATUT_LABELS,
  type Canal,
  type ComStatut,
  type MediaStatut,
  type Produit,
  type PublicationStatut,
  type SortieKind,
  type TacheStatut,
} from '@/lib/equipe'
import MediaUploader, { ApercuMedia } from '@/components/equipe/MediaUploader'
import PublicationModal from '@/components/equipe/PublicationModal'
import { api, Avatar, Bouton, Carte, champ, Chargement, ChoixPersonne, Commentaires, Pastille, useMembres, Vide } from '@/components/equipe/ui'

function KitCom({ sortie, membres, onSave }: { sortie: any; membres: any[]; onSave: (maj: any) => Promise<void> }) {
  const [points, setPoints] = useState<string[]>(sortie.kit_points?.length ? sortie.kit_points : ['', '', ''])
  const [message, setMessage] = useState(sortie.kit_message || '')
  const [cible, setCible] = useState(sortie.kit_cible || '')
  const [landing, setLanding] = useState(sortie.landing_url || '')
  const [occupe, setOccupe] = useState(false)

  async function enregistrer(rempli: boolean) {
    setOccupe(true)
    try {
      await onSave({
        kit_points: points.filter((p) => p.trim()),
        kit_message: message,
        kit_cible: cible,
        landing_url: landing,
        ...(rempli ? { kit_status: 'rempli' } : {}),
      })
    } finally {
      setOccupe(false)
    }
  }

  return (
    <Carte
      titre="Kit com"
      action={
        sortie.kit_status === 'rempli' ? (
          <Pastille classes="bg-emerald-50 text-emerald-700">
            <Check className="h-3 w-3" /> Prêt
          </Pastille>
        ) : (
          <span className="text-xs text-amber-700 inline-flex items-center gap-1">
            À remplir par <Avatar membres={membres} id={sortie.owner_id} taille="h-5 w-5 text-[9px]" />
          </span>
        )
      }
    >
      <p className="text-xs text-slate-500 mb-3">Cinq minutes pour l’auteur du contenu, et la com sait quoi dire. Les médias bruts vont dans la médiathèque ci-dessous.</p>
      <div className="space-y-3">
        <div>
          <p className="text-xs text-slate-500 mb-1">Les points clés (ce qu’un praticien doit retenir)</p>
          <div className="space-y-1.5">
            {points.map((p, i) => (
              <div key={i} className="flex gap-1.5">
                <input
                  value={p}
                  onChange={(e) => setPoints((l) => l.map((x, j) => (j === i ? e.target.value : x)))}
                  placeholder={`Point clé ${i + 1}`}
                  className={champ}
                />
                {points.length > 1 && (
                  <button type="button" onClick={() => setPoints((l) => l.filter((_, j) => j !== i))} className="px-2 text-slate-400 hover:text-rose-600" aria-label="Retirer">
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
            {points.length < 8 && (
              <button type="button" onClick={() => setPoints((l) => [...l, ''])} className="text-xs text-violet-600 inline-flex items-center gap-1">
                <Plus className="h-3.5 w-3.5" /> Ajouter un point
              </button>
            )}
          </div>
        </div>
        <label className="block text-xs text-slate-500">
          Le message à faire passer
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={2} placeholder="Ex. : vous ne passez plus à côté d’un drapeau rouge, même un soir de fatigue." className={champ} />
        </label>
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="block text-xs text-slate-500">
            Cible
            <input value={cible} onChange={(e) => setCible(e.target.value)} placeholder="Ex. : jeunes diplômés, cabinets installés" className={champ} />
          </label>
          <label className="block text-xs text-slate-500">
            Page de destination des liens
            <input value={landing} onChange={(e) => setLanding(e.target.value)} placeholder="https://www.osteo-upgrade.fr/…" className={champ} />
          </label>
        </div>
        <div className="flex justify-end gap-2">
          <Bouton variante="secondaire" onClick={() => enregistrer(false)} occupe={occupe}>
            Enregistrer
          </Bouton>
          {sortie.kit_status !== 'rempli' && (
            <Bouton onClick={() => enregistrer(true)} occupe={occupe}>
              Kit prêt, prévenir la com
            </Bouton>
          )}
        </div>
      </div>
    </Carte>
  )
}

function Resultats({ campagne }: { campagne: string }) {
  const [r, setR] = useState<any>(null)
  useEffect(() => {
    api(`/api/equipe/resultats?campagne=${encodeURIComponent(campagne)}`).then(setR).catch(() => setR({ erreur: true }))
  }, [campagne])
  if (!r) return <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
  if (r.erreur) return <p className="text-xs text-slate-400">Résultats indisponibles.</p>
  return (
    <div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          ['Inscrits funnel', r.total.leads],
          ['Essais', r.total.essais],
          ['Abonnés', r.total.abonnes],
        ].map(([l, v]) => (
          <div key={l as string} className="rounded-xl bg-slate-50 py-2">
            <p className="text-xl font-bold text-slate-900">{v as number}</p>
            <p className="text-[11px] text-slate-500">{l as string}</p>
          </div>
        ))}
      </div>
      {Object.keys(r.parSource).length > 0 && (
        <ul className="mt-2 text-xs text-slate-600 space-y-0.5">
          {Object.entries(r.parSource).map(([s, v]: any) => (
            <li key={s}>
              {CANAL_LABELS[s as Canal]?.label ?? s} : {v.essais} essai(s), {v.abonnes} abonné(s){v.leads ? `, ${v.leads} inscrit(s)` : ''}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-[11px] text-slate-400">Campagne « {campagne} ». Compte les essais et abonnements arrivés par les liens suivis.</p>
    </div>
  )
}

export default function FicheSortie({ params }: { params: { id: string } }) {
  const { membres } = useMembres()
  const [d, setD] = useState<any>(null)
  const [plan, setPlan] = useState<{ depart: string; responsable_id: string | null; canaux: string[] } | null>(null)
  const [ia, setIa] = useState<{ canaux: string[]; consigne: string } | null>(null)
  const [occupe, setOccupe] = useState<string | null>(null)
  const [erreur, setErreur] = useState<string | null>(null)
  const [publication, setPublication] = useState<any>(null)

  const charger = useCallback(() => api(`/api/equipe/sorties/${params.id}`).then(setD).catch((e) => setErreur(e.message)), [params.id])
  useEffect(() => {
    charger()
  }, [charger])

  async function maj(champs: any) {
    const r = await api(`/api/equipe/sorties/${params.id}`, { method: 'PATCH', body: champs })
    setD((x: any) => ({ ...x, sortie: r.sortie }))
  }

  async function lancerPlan() {
    if (!plan) return
    setOccupe('plan')
    setErreur(null)
    try {
      await api(`/api/equipe/sorties/${params.id}/plan`, { body: plan })
      setPlan(null)
      charger()
    } catch (e: any) {
      setErreur(e.message)
    } finally {
      setOccupe(null)
    }
  }

  async function lancerIa() {
    if (!ia) return
    setOccupe('ia')
    setErreur(null)
    try {
      await api('/api/equipe/ia/brouillons', { body: { sortie_id: params.id, canaux: ia.canaux, consigne: ia.consigne } })
      setIa(null)
      charger()
    } catch (e: any) {
      setErreur(e.message)
    } finally {
      setOccupe(null)
    }
  }

  if (erreur && !d) return <p className="text-rose-600">{erreur}</p>
  if (!d) return <Chargement />
  const s = d.sortie
  // Par défaut, la com revient à l'autre membre que l'auteur du contenu.
  const comDefaut = s.owner_id ? membres.find((m) => m.id !== s.owner_id)?.id ?? null : null
  const campagne = d.publications.find((p: any) => p.utm_campaign)?.utm_campaign

  return (
    <div className="space-y-6">
      <Link href="/equipe/sorties" className="text-sm text-slate-500 hover:text-violet-700 inline-flex items-center gap-1">
        <ArrowLeft className="h-4 w-4" /> Fiches de sortie
      </Link>

      <div>
        <div className="flex flex-wrap gap-1.5 mb-2">
          <Pastille classes={PRODUIT_LABELS[s.product as Produit].classes}>{PRODUIT_LABELS[s.product as Produit].label}</Pastille>
          <Pastille classes="bg-slate-100 text-slate-600">{SORTIE_KIND_LABELS[s.kind as SortieKind]}</Pastille>
          <span className="text-xs text-slate-400">{s.released_at ? `Sorti le ${s.released_at.split('-').reverse().join('/')}` : 'Pas encore en ligne'}</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">{s.title}</h1>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <select value={s.com_status} onChange={(e) => maj({ com_status: e.target.value })} className={`rounded-xl px-3 py-1.5 text-xs font-medium outline-none ${COM_STATUT_LABELS[s.com_status as ComStatut].classes}`}>
            {COM_STATUTS.map((c) => (
              <option key={c} value={c}>
                {COM_STATUT_LABELS[c].label}
              </option>
            ))}
          </select>
          <select value={s.potentiel} onChange={(e) => maj({ potentiel: Number(e.target.value) })} className="rounded-xl px-3 py-1.5 text-xs font-medium bg-orange-50 text-orange-800 outline-none">
            {[3, 2, 1].map((p) => (
              <option key={p} value={p}>
                Potentiel {POTENTIEL_LABELS[p].toLowerCase()}
              </option>
            ))}
          </select>
          {s.potentiel === 3 && <Flame className="h-5 w-5 text-orange-500" />}
          <label className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            Auteur
            <ChoixPersonne membres={membres} valeur={s.owner_id} onChange={(v) => maj({ owner_id: v })} libelleVide="Non défini" className="rounded-xl border border-slate-200 bg-white px-2 py-1 text-xs" />
          </label>
        </div>
      </div>

      {erreur && <p className="text-sm text-rose-600">{erreur}</p>}

      <div className="grid lg:grid-cols-5 gap-4">
        <div className="lg:col-span-3 space-y-4">
          {s.description && (
            <Carte titre="Le contenu">
              <p className="text-sm text-slate-700 whitespace-pre-line">{s.description}</p>
            </Carte>
          )}

          <KitCom sortie={s} membres={membres} onSave={maj} />

          <Carte
            titre="Plan de diffusion"
            action={
              <div className="flex gap-2">
                <Bouton variante="secondaire" onClick={() => setIa({ canaux: ['instagram', 'tiktok', 'linkedin', 'newsletter'], consigne: '' })} className="!py-1.5 !text-xs">
                  <Sparkles className="h-3.5 w-3.5" /> Brouillons IA
                </Bouton>
                <Bouton onClick={() => setPlan({ depart: ajouterJours(aujourdhuiParis(), 1), responsable_id: comDefaut, canaux: PLAN_DIFFUSION.map((e) => e.channel) })} className="!py-1.5 !text-xs">
                  <CalendarPlus className="h-3.5 w-3.5" /> Planifier
                </Bouton>
              </div>
            }
          >
            {plan && (
              <div className="mb-4 rounded-2xl bg-violet-50 p-3 space-y-3">
                <p className="text-xs text-violet-900">
                  Crée {PLAN_DIFFUSION.filter((e) => plan.canaux.includes(e.channel)).length} publications sur 8 jours avec leurs liens suivis, et une tâche pour chacune. Le kit com est demandé à l’auteur s’il manque.
                </p>
                <div className="grid sm:grid-cols-2 gap-2">
                  <label className="text-xs text-slate-600">
                    À partir du
                    <input type="date" value={plan.depart} onChange={(e) => setPlan({ ...plan, depart: e.target.value })} className={champ} />
                  </label>
                  <label className="text-xs text-slate-600">
                    Qui publie
                    <ChoixPersonne membres={membres} valeur={plan.responsable_id} onChange={(v) => setPlan({ ...plan, responsable_id: v })} />
                  </label>
                </div>
                <div className="flex flex-wrap gap-2">
                  {PLAN_DIFFUSION.map((e, i) => (
                    <label key={i} className="text-xs inline-flex items-center gap-1.5 bg-white rounded-lg px-2 py-1">
                      <input
                        type="checkbox"
                        checked={plan.canaux.includes(e.channel)}
                        onChange={(ev) =>
                          setPlan({ ...plan, canaux: ev.target.checked ? Array.from(new Set([...plan.canaux, e.channel])) : plan.canaux.filter((c) => c !== e.channel) })
                        }
                        className="accent-violet-600"
                      />
                      J+{e.jour} {CANAL_LABELS[e.channel].label} ({e.titre.toLowerCase()})
                    </label>
                  ))}
                </div>
                <div className="flex justify-end gap-2">
                  <Bouton variante="discret" onClick={() => setPlan(null)}>
                    Annuler
                  </Bouton>
                  <Bouton onClick={lancerPlan} occupe={occupe === 'plan'}>
                    Créer le plan
                  </Bouton>
                </div>
              </div>
            )}

            {ia && (
              <div className="mb-4 rounded-2xl bg-violet-50 p-3 space-y-3">
                <p className="text-xs text-violet-900">
                  Claude écrit un brouillon par réseau à partir du contenu, du kit com et du guide de ton. Les brouillons arrivent sans date : à relire, puis à caler dans le calendrier. Pour remplir une publication déjà planifiée, ouvrez-la et utilisez « Rédiger avec l’IA ».
                </p>
                <div className="flex flex-wrap gap-2">
                  {CANAUX.filter((c) => c !== 'autre').map((c) => (
                    <label key={c} className="text-xs inline-flex items-center gap-1.5 bg-white rounded-lg px-2 py-1">
                      <input
                        type="checkbox"
                        checked={ia.canaux.includes(c)}
                        onChange={(e) => setIa({ ...ia, canaux: e.target.checked ? [...ia.canaux, c] : ia.canaux.filter((x) => x !== c) })}
                        className="accent-violet-600"
                      />
                      {CANAL_LABELS[c].label}
                    </label>
                  ))}
                </div>
                <input value={ia.consigne} onChange={(e) => setIa({ ...ia, consigne: e.target.value })} placeholder="Consigne pour cette fois (facultatif) : angle, ton, offre en cours…" className={champ} />
                <div className="flex justify-end gap-2">
                  <Bouton variante="discret" onClick={() => setIa(null)}>
                    Annuler
                  </Bouton>
                  <Bouton onClick={lancerIa} occupe={occupe === 'ia'} disabled={!ia.canaux.length}>
                    {occupe === 'ia' ? 'Rédaction en cours (une minute)…' : 'Écrire les brouillons'}
                  </Bouton>
                </div>
              </div>
            )}

            {d.publications.length === 0 ? (
              <Vide>Rien de planifié. « Planifier » crée le plan de diffusion standard, à ajuster ensuite.</Vide>
            ) : (
              <ul className="divide-y divide-slate-100">
                {d.publications.map((p: any) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => setPublication({ ...p, sortie: { id: s.id, title: s.title } })} className="w-full text-left py-2.5 flex items-center gap-3 hover:bg-slate-50 rounded-lg px-1">
                      <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${CANAL_LABELS[p.channel as Canal].dot}`} />
                      <span className="flex-1 min-w-0">
                        <span className="block text-sm text-slate-800 truncate">{p.title}</span>
                        <span className="block text-xs text-slate-400">
                          {p.scheduled_at ? new Date(p.scheduled_at).toLocaleString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Sans date'}
                          {p.body ? '' : ' · texte à écrire'}
                        </span>
                      </span>
                      <Avatar membres={membres} id={p.assignee_id} taille="h-5 w-5 text-[9px]" />
                      <Pastille classes={PUBLICATION_STATUT_LABELS[p.status as PublicationStatut].classes}>{PUBLICATION_STATUT_LABELS[p.status as PublicationStatut].label}</Pastille>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Carte>

          <Carte titre="Médias">
            <MediaUploader sortieId={s.id} onAjout={(m) => setD((x: any) => ({ ...x, medias: [m, ...x.medias] }))} />
            {d.medias.length > 0 && (
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
                {d.medias.map((m: any) => (
                  <div key={m.id} className="rounded-xl overflow-hidden border border-slate-200">
                    <ApercuMedia media={m} className="h-28 w-full" />
                    <div className="flex items-center justify-between px-2 py-1 text-[11px]">
                      <Pastille classes={MEDIA_STATUT_LABELS[m.status as MediaStatut].classes}>{MEDIA_STATUT_LABELS[m.status as MediaStatut].label}</Pastille>
                      <a href={m.url} download={m.filename} target="_blank" rel="noreferrer" className="p-1 text-violet-600" title="Télécharger">
                        <Download className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Carte>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <Carte titre={<span className="inline-flex items-center gap-2"><BarChart3 className="h-4 w-4 text-violet-600" /> Ce que ça rapporte</span>}>
            {campagne ? <Resultats campagne={campagne} /> : <p className="text-xs text-slate-400">Les résultats apparaissent dès qu’une publication avec lien suivi existe.</p>}
          </Carte>

          {d.taches.length > 0 && (
            <Carte titre="Tâches liées">
              <ul className="space-y-1.5">
                {d.taches.map((t: any) => (
                  <li key={t.id} className="flex items-center gap-2 text-sm">
                    <Avatar membres={membres} id={t.assignee_id} taille="h-5 w-5 text-[9px]" />
                    <Link href={`/equipe/taches?id=${t.id}`} className={`flex-1 truncate hover:text-violet-700 ${t.status === 'terminee' ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                      {t.title}
                    </Link>
                    <Pastille classes={TACHE_STATUT_LABELS[t.status as TacheStatut].classes}>{TACHE_STATUT_LABELS[t.status as TacheStatut].label}</Pastille>
                  </li>
                ))}
              </ul>
            </Carte>
          )}

          <Carte titre="Discussion">
            <Commentaires type="sortie" id={s.id} membres={membres} />
          </Carte>

          <button
            type="button"
            onClick={async () => {
              if (!confirm('Supprimer cette fiche ? Les publications restent dans le calendrier.')) return
              await api(`/api/equipe/sorties/${s.id}`, { method: 'DELETE' })
              window.location.href = '/equipe/sorties'
            }}
            className="text-xs text-slate-400 hover:text-rose-600"
          >
            Supprimer la fiche
          </button>
        </div>
      </div>

      {publication && <PublicationModal publication={publication} membres={membres} onFermer={() => setPublication(null)} onChange={charger} />}
    </div>
  )
}

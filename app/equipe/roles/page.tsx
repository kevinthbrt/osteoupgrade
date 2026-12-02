'use client'

import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Copy, Megaphone, Plus, Trash2, Users, Wrench } from 'lucide-react'
import { ajouterMois, aujourdhuiParis, debutMois, libelleMois, OBJECTIFS_AUTO } from '@/lib/equipe'
import { api, Avatar, Bouton, Carte, champ, ChoixPersonne, EnTete, useMembres, Vide } from '@/components/equipe/ui'

/**
 * La fiche des rôles : qui est responsable de quoi, ce que chacun doit à
 * l'autre, et les chiffres qui disent si ça marche. Le texte est ici plutôt
 * qu'en base : il change rarement, et toujours après en avoir parlé.
 */
const ROLES = [
  {
    icone: Wrench,
    titre: 'Kevin : produit et contenu',
    responsable: [
      'Le code d’OsteoUpgrade et de MyOsteoflow',
      'L’Académie : chapitres, vidéos animées, cas cliniques',
      'Les outils, les tests, les nouveautés',
    ],
    doit: [
      'Un kit com rempli pour chaque sortie, dans les 48 heures : trois points clés, le message, la cible',
      'Les médias bruts (extraits animés, captures) déposés dans la médiathèque',
    ],
    chiffres: ['Contenus livrés à la date prévue', 'Kits com remplis'],
  },
  {
    icone: Megaphone,
    titre: 'Gérald : communication et ventes',
    responsable: [
      'Instagram, TikTok, LinkedIn : le calendrier éditorial',
      'Les vidéos facecam',
      'La newsletter et les textes des funnels',
      'Les relances commerciales et les réponses aux prospects',
    ],
    doit: [
      'Les demandes des clients et des prospects, transformées en idées chaque semaine',
      'Un retour sur ce qui a marché ou non (résultats des fiches de sortie)',
    ],
    chiffres: ['Essais gratuits démarrés', 'Essais convertis en abonnés', 'Ventes par campagne', 'Publications réalisées'],
  },
]

const ENSEMBLE = [
  'Prix, offres et promotions',
  'Les priorités du mois et les objectifs',
  'La boîte mail : chaque conversation a un responsable (« Qui répond »)',
  'Le point du lundi, 30 minutes, guidé par le récap',
]

const RITUELS = [
  ['Lundi matin', 'Chacun pose ses trois priorités. Le récap de la semaine arrive par email : c’est l’ordre du jour du point de 30 minutes.'],
  ['À chaque sortie', 'Kit com (Kevin) → plan de diffusion → brouillons IA → relecture et publication (Gérald) → résultats.'],
  ['Chaque jour', 'Notification du matin : emails à traiter, relances, publications du jour.'],
  ['Vendredi', 'On coche ses priorités, ou on écrit en une ligne ce qui a bloqué.'],
  ['Fin de mois', 'Objectifs atteints ou non, ce qui glisse au mois suivant, objectifs du mois d’après.'],
]

function Objectifs() {
  const { membres } = useMembres()
  const [mois, setMois] = useState(debutMois(aujourdhuiParis()))
  const [objectifs, setObjectifs] = useState<any[] | null>(null)
  const [nouveau, setNouveau] = useState<any>(null)

  const charger = useCallback(() => api(`/api/equipe/objectifs?mois=${mois}`).then((d) => setObjectifs(d.objectifs)), [mois])
  useEffect(() => {
    setObjectifs(null)
    charger()
  }, [charger])

  async function enregistrer(o: any) {
    const d = await api('/api/equipe/objectifs', { body: { mois, ...o } })
    setObjectifs(d.objectifs)
  }

  return (
    <Carte
      titre={
        <span className="inline-flex items-center gap-1">
          <button type="button" onClick={() => setMois(ajouterMois(mois, -1))} className="p-1 rounded hover:bg-slate-100" aria-label="Mois précédent">
            <ChevronLeft className="h-4 w-4" />
          </button>
          Objectifs de {libelleMois(mois).toLowerCase()}
          <button type="button" onClick={() => setMois(ajouterMois(mois, 1))} className="p-1 rounded hover:bg-slate-100" aria-label="Mois suivant">
            <ChevronRight className="h-4 w-4" />
          </button>
        </span>
      }
      action={
        <div className="flex gap-1.5">
          {objectifs?.length === 0 && (
            <Bouton variante="secondaire" className="!py-1.5 !text-xs" onClick={() => api('/api/equipe/objectifs', { body: { mois, copier_depuis_precedent: true } }).then((d) => setObjectifs(d.objectifs))}>
              <Copy className="h-3.5 w-3.5" /> Reprendre le mois dernier
            </Bouton>
          )}
          <Bouton className="!py-1.5 !text-xs" onClick={() => setNouveau({ key: 'essais', target: '' })}>
            <Plus className="h-3.5 w-3.5" /> Objectif
          </Bouton>
        </div>
      }
    >
      <p className="text-xs text-slate-500 mb-3">Des objectifs d’équipe, peu nombreux, mesurés automatiquement quand c’est possible.</p>
      {nouveau && (
        <div className="mb-3 rounded-2xl bg-violet-50 p-3 grid sm:grid-cols-4 gap-2 items-end">
          <label className="text-xs text-slate-600 sm:col-span-2">
            Quoi
            <select value={nouveau.key} onChange={(e) => setNouveau({ ...nouveau, key: e.target.value, label: e.target.value === 'autre' ? '' : OBJECTIFS_AUTO[e.target.value] })} className={champ}>
              {Object.entries(OBJECTIFS_AUTO).map(([k, l]) => (
                <option key={k} value={k}>
                  {l} (mesuré seul)
                </option>
              ))}
              <option value="autre">Autre (saisi à la main)</option>
            </select>
          </label>
          <label className="text-xs text-slate-600">
            Cible
            <input value={nouveau.target} onChange={(e) => setNouveau({ ...nouveau, target: e.target.value })} inputMode="numeric" className={champ} />
          </label>
          <label className="text-xs text-slate-600">
            Porté par
            <ChoixPersonne membres={membres} valeur={nouveau.owner_id || null} onChange={(v) => setNouveau({ ...nouveau, owner_id: v })} libelleVide="L’équipe" />
          </label>
          {nouveau.key === 'autre' && <input value={nouveau.label || ''} onChange={(e) => setNouveau({ ...nouveau, label: e.target.value })} placeholder="Libellé de l’objectif" className={`${champ} sm:col-span-4`} />}
          <div className="sm:col-span-4 flex justify-end gap-2">
            <Bouton variante="discret" onClick={() => setNouveau(null)}>
              Annuler
            </Bouton>
            <Bouton
              onClick={async () => {
                await enregistrer({ key: nouveau.key === 'autre' ? undefined : nouveau.key, label: nouveau.label || OBJECTIFS_AUTO[nouveau.key], target: Number(nouveau.target), owner_id: nouveau.owner_id })
                setNouveau(null)
              }}
            >
              Enregistrer
            </Bouton>
          </div>
        </div>
      )}
      {!objectifs ? null : objectifs.length === 0 ? (
        <Vide>Aucun objectif pour ce mois.</Vide>
      ) : (
        <div className="space-y-4">
          {objectifs.map((o) => {
            const pct = o.valeur == null || !o.target ? 0 : Math.min(100, Math.round((o.valeur / o.target) * 100))
            return (
              <div key={o.id}>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="flex items-center gap-2 text-slate-700 min-w-0">
                    <Avatar membres={membres} id={o.owner_id} taille="h-5 w-5 text-[9px]" />
                    <span className="truncate">{o.label}</span>
                  </span>
                  <span className="flex items-center gap-2 shrink-0">
                    {o.auto ? (
                      <span className="font-semibold text-slate-900">{o.valeur ?? '?'}</span>
                    ) : (
                      <input
                        defaultValue={o.valeur ?? ''}
                        onBlur={(e) => enregistrer({ key: o.key, label: o.label, target: o.target, owner_id: o.owner_id, manual_value: e.target.value })}
                        className="w-16 rounded-lg border border-slate-200 px-2 py-0.5 text-sm text-right"
                        inputMode="decimal"
                      />
                    )}
                    <span className="text-slate-400">/ {o.target}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        await api(`/api/equipe/objectifs?id=${o.id}`, { method: 'DELETE' })
                        charger()
                      }}
                      className="p-1 text-slate-300 hover:text-rose-600"
                      aria-label="Supprimer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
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
  )
}

export default function Roles() {
  return (
    <div className="space-y-6">
      <EnTete titre="Rôles et objectifs" sousTitre="Qui est responsable de quoi, ce que chacun doit à l’autre, et comment on sait que ça avance." />

      <div className="grid lg:grid-cols-2 gap-4">
        {ROLES.map((r) => {
          const Icone = r.icone
          return (
            <Carte key={r.titre} titre={<span className="inline-flex items-center gap-2 text-base"><Icone className="h-5 w-5 text-violet-600" /> {r.titre}</span>}>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">Responsable de</p>
                  <ul className="list-disc pl-5 space-y-0.5 text-slate-700">
                    {r.responsable.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">Ce qu’il doit à l’autre</p>
                  <ul className="list-disc pl-5 space-y-0.5 text-slate-700">
                    {r.doit.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">Ses chiffres</p>
                  <div className="flex flex-wrap gap-1.5">
                    {r.chiffres.map((x) => (
                      <span key={x} className="px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 text-xs">
                        {x}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </Carte>
          )
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <Carte titre={<span className="inline-flex items-center gap-2"><Users className="h-4 w-4 text-violet-600" /> Ensemble</span>}>
          <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700">
            {ENSEMBLE.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate-500">
            Le principe : Gérald n’attend plus qu’on lui dise quoi faire. Chaque sortie de contenu lui crée son travail, et chacun voit l’avancée de l’autre sans avoir à demander.
          </p>
        </Carte>
        <Carte titre="Les rituels">
          <dl className="space-y-2 text-sm">
            {RITUELS.map(([q, quoi]) => (
              <div key={q}>
                <dt className="font-semibold text-slate-800">{q}</dt>
                <dd className="text-slate-600">{quoi}</dd>
              </div>
            ))}
          </dl>
        </Carte>
      </div>

      <Objectifs />
    </div>
  )
}

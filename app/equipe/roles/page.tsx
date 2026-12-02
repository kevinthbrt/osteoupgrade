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
      'Un retour sur ce qui a marché ou non (résultats des contenus annoncés)',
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

export default function Roles() {
  return (
    <div className="space-y-6">
      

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

    </div>
  )
}

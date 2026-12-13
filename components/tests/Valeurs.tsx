'use client'

import { CheckCircle2, ShieldCheck, ShieldX, XCircle } from 'lucide-react'
import {
  LIBELLES_FORCE,
  forceRvNegatif,
  forceRvPositif,
  formater,
  nombre,
  teintePourcent,
  utilePourConfirmer,
  utilePourExclure,
  type Force,
  type TestOrtho,
} from '@/lib/tests-ortho'

type Valeurs = Pick<TestOrtho, 'sensitivity' | 'specificity' | 'rv_positive' | 'rv_negative'>

const TEINTES = {
  haut: { texte: 'text-emerald-700', fond: 'bg-emerald-50', barre: 'bg-emerald-500' },
  moyen: { texte: 'text-amber-700', fond: 'bg-amber-50', barre: 'bg-amber-400' },
  bas: { texte: 'text-rose-700', fond: 'bg-rose-50', barre: 'bg-rose-400' },
}

/** Les quatre valeurs en pastilles, pour une carte. */
export function PastillesValeurs({ item }: { item: Valeurs }) {
  const se = nombre(item.sensitivity)
  const sp = nombre(item.specificity)
  const rvp = nombre(item.rv_positive)
  const rvn = nombre(item.rv_negative)
  const pastilles: { cle: string; valeur: string; teinte?: keyof typeof TEINTES }[] = []
  if (se !== null) pastilles.push({ cle: 'Se', valeur: `${formater(se)} %`, teinte: teintePourcent(se) })
  if (sp !== null) pastilles.push({ cle: 'Sp', valeur: `${formater(sp)} %`, teinte: teintePourcent(sp) })
  if (rvp !== null) pastilles.push({ cle: 'RV+', valeur: formater(rvp) })
  if (rvn !== null) pastilles.push({ cle: 'RV-', valeur: formater(rvn) })
  if (!pastilles.length) return null
  return (
    <div className="flex flex-wrap gap-1.5">
      {pastilles.map((p) => (
        <span
          key={p.cle}
          className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
            p.teinte ? `${TEINTES[p.teinte].fond} ${TEINTES[p.teinte].texte}` : 'bg-slate-100 text-slate-600'
          }`}
        >
          {p.cle} {p.valeur}
        </span>
      ))}
    </div>
  )
}

/** « Pour confirmer », « Pour exclure » : à quoi le test sert le mieux. */
export function BadgesUsage({ item, taille = 'sm' }: { item: Valeurs; taille?: 'sm' | 'md' }) {
  const confirmer = utilePourConfirmer(item)
  const exclure = utilePourExclure(item)
  if (!confirmer && !exclure) return null
  const base =
    taille === 'md'
      ? 'gap-1.5 px-3 py-1 text-xs'
      : 'gap-1 px-2 py-0.5 text-[11px]'
  return (
    <div className="flex flex-wrap gap-1.5">
      {confirmer && (
        <span className={`inline-flex items-center rounded-full bg-emerald-100 font-semibold text-emerald-800 ${base}`}>
          <ShieldCheck className="h-3.5 w-3.5" />
          Pour confirmer
        </span>
      )}
      {exclure && (
        <span className={`inline-flex items-center rounded-full bg-sky-100 font-semibold text-sky-800 ${base}`}>
          <ShieldX className="h-3.5 w-3.5" />
          Pour exclure
        </span>
      )}
    </div>
  )
}

function Barre({ libelle, valeur, aide }: { libelle: string; valeur: number; aide: string }) {
  const t = TEINTES[teintePourcent(valeur)]
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-semibold text-slate-700">{libelle}</span>
        <span className={`text-lg font-bold tabular-nums ${t.texte}`}>{formater(valeur)} %</span>
      </div>
      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${t.barre} transition-[width] duration-700`}
          style={{ width: `${Math.max(0, Math.min(100, valeur))}%` }}
        />
      </div>
      <p className="mt-1 text-xs text-slate-500">{aide}</p>
    </div>
  )
}

const FORCES: Force[] = ['nulle', 'faible', 'moderee', 'forte']

/** Le RV et sa force, sur une échelle de trois crans (aucun si l'apport est négligeable). */
function Rapport({ sens, valeur }: { sens: 'confirmer' | 'exclure'; valeur: number }) {
  const force = (sens === 'confirmer' ? forceRvPositif(valeur) : forceRvNegatif(valeur)) as Force
  const rang = FORCES.indexOf(force)
  const couleur = sens === 'confirmer' ? 'bg-emerald-500' : 'bg-sky-500'
  const Icone = sens === 'confirmer' ? CheckCircle2 : XCircle
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-slate-700">
          {sens === 'confirmer' ? 'RV+ (test positif)' : 'RV- (test négatif)'}
        </span>
        <span className="text-lg font-bold tabular-nums text-slate-900">{formater(valeur)}</span>
      </div>
      <div className="mt-2 flex gap-1" aria-hidden="true">
        {FORCES.slice(1).map((f, i) => (
          <span key={f} className={`h-2 flex-1 rounded-full ${i < rang ? couleur : 'bg-slate-100'}`} />
        ))}
      </div>
      <p
        className={`mt-2 inline-flex items-center gap-1.5 text-xs font-semibold ${
          rang >= 2 ? (sens === 'confirmer' ? 'text-emerald-700' : 'text-sky-700') : 'text-slate-500'
        }`}
      >
        <Icone className="h-3.5 w-3.5" />
        {LIBELLES_FORCE[force][sens]}
      </p>
    </div>
  )
}

/** Les valeurs d'une fiche détaillée : barres pour Se et Sp, échelle pour les RV. */
export function PanneauValeurs({ item }: { item: Valeurs }) {
  const se = nombre(item.sensitivity)
  const sp = nombre(item.specificity)
  const rvp = nombre(item.rv_positive)
  const rvn = nombre(item.rv_negative)
  if (se === null && sp === null && rvp === null && rvn === null) {
    return <p className="text-sm text-slate-500">Pas de valeur diagnostique renseignée pour cette fiche.</p>
  }
  return (
    <div className="space-y-4">
      {(se !== null || sp !== null) && (
        <div className="grid gap-4 sm:grid-cols-2">
          {se !== null && (
            <Barre
              libelle="Sensibilité"
              valeur={se}
              aide={se >= 90 ? 'Très sensible : un test négatif aide à exclure.' : 'Part des patients atteints que le test détecte.'}
            />
          )}
          {sp !== null && (
            <Barre
              libelle="Spécificité"
              valeur={sp}
              aide={sp >= 90 ? 'Très spécifique : un test positif aide à confirmer.' : 'Part des patients indemnes chez qui le test est négatif.'}
            />
          )}
        </div>
      )}
      {(rvp !== null || rvn !== null) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {rvp !== null && <Rapport sens="confirmer" valeur={rvp} />}
          {rvn !== null && <Rapport sens="exclure" valeur={rvn} />}
        </div>
      )}
    </div>
  )
}

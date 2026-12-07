'use client'

import { Fragment, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import AuthLayout from '@/components/AuthLayout'
import AdminBackButton from '@/components/AdminBackButton'
import { useDansEspaceEquipe } from '@/components/equipe/cadre'
import {
  Activity,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  Loader2,
  Stethoscope,
  Target,
  Users,
} from 'lucide-react'

/**
 * Suivi d’utilisation de l’Académie (`/api/admin/regions/suivi`) : est-ce que
 * les parcours servent, qui va au bout, où l’on décroche, quels exercices
 * bloquent, ce que donne le simulateur.
 */

type Chapitre = {
  slug: string
  titre: string
  partie: string | null
  ordre: number | null
  lecteurs: number
  termines: number
  achevement: number | null
  enCours: number
  arret: number | null
  reponses: number
  reussite: number | null
}
type Suivi = {
  periode: { jours: number | null; inclureAdmins: boolean }
  kpis: {
    apprenants: number
    apprenantsTotal: number
    nouveaux: number
    chapitresOuverts: number
    chapitresTermines: number
    reponses: number
    reussitePremierEssai: number | null
    consultations: number
    consultationsConclues: number
    scoreMoyen: number | null
  }
  serie: { date: string; apprenants: number }[]
  parcours: { slug: string; titre: string; statut: string; apprenants: number; termines: number; chapitres: Chapitre[] }[]
  exercicesDifficiles: {
    titre: string
    format: string
    chapitre: string
    reponses: number
    reussite: number | null
    premierEssai: boolean
    essaisMoyens: number
  }[]
  simulateur: {
    slug: string
    tableau: string
    prenom: string | null
    consultations: number
    conclues: number
    scoreMoyen: number | null
    securiteJuste: number | null
  }[]
  apprenants: {
    id: string
    nom: string | null
    email: string | null
    admin: boolean
    chapitresTermines: number
    chapitresTotal: number
    chapitresOuverts: number
    consultations: number
    joursEtude: number
    derniereActivite: string
  }[]
}

const PERIODES: { cle: string; libelle: string }[] = [
  { cle: '7', libelle: '7 jours' },
  { cle: '30', libelle: '30 jours' },
  { cle: '90', libelle: '90 jours' },
  { cle: 'tout', libelle: 'Tout' },
]

const FORMATS: Record<string, string> = {
  qcm: 'QCM',
  vrai_faux: 'Vrai ou faux',
  tri_drapeaux: 'Tri',
  que_dire: 'Que dites-vous ?',
  cas_clinique: 'Cas',
  trouver_niveau: 'Trouvez le niveau',
}

const dateCourte = (iso: string) =>
  new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' }).format(new Date(iso))

function depuisQuand(iso: string) {
  const jours = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000)
  if (jours <= 0) return 'aujourd’hui'
  if (jours === 1) return 'hier'
  if (jours < 30) return `il y a ${jours} j`
  return dateCourte(iso)
}

/** Une valeur en pourcentage, ou un tiret court quand il n’y a rien à mesurer. */
const pct = (v: number | null) => (v === null ? '·' : `${v} %`)

export default function SuiviAcademiePage() {
  const router = useRouter()
  const [periode, setPeriode] = useState('30')
  const [admins, setAdmins] = useState(false)
  const [suivi, setSuivi] = useState<Suivi | null>(null)
  const [chargement, setChargement] = useState(true)
  const [erreur, setErreur] = useState<string | null>(null)
  const [ouvert, setOuvert] = useState<string | null>(null)

  useEffect(() => {
    let annule = false
    setChargement(true)
    setErreur(null)
    fetch(`/api/admin/regions/suivi?jours=${periode}${admins ? '&admins=inclus' : ''}`, { cache: 'no-store' })
      .then(async (r) => {
        if (r.status === 401 || r.status === 403) {
          router.push('/dashboard')
          return null
        }
        if (!r.ok) throw new Error((await r.json().catch(() => null))?.error || 'Lecture impossible')
        return r.json()
      })
      .then((d) => {
        if (annule || !d) return
        setSuivi(d)
        setOuvert((o) => o ?? d.parcours?.[0]?.slug ?? null)
      })
      .catch((e) => !annule && setErreur(e.message))
      .finally(() => !annule && setChargement(false))
    return () => {
      annule = true
    }
  }, [periode, admins, router])

  const dansEquipe = useDansEspaceEquipe()
  const k = suivi?.kpis
  const libellePeriode = periode === 'tout' ? 'depuis le début' : `sur ${periode} jours`

  return (
    <AuthLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <AdminBackButton light />

        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
              <GraduationCap className="h-6 w-6 text-violet-600" />
              Suivi de l’Académie
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Qui utilise les parcours, qui va au bout, où l’on décroche, quels exercices bloquent. Les
              ouvertures de chapitre et les essais par exercice sont enregistrés depuis le 7 décembre 2026.
            </p>
          </div>
          {!dansEquipe && (
            <Link href="/admin/regions" className="text-sm font-medium text-violet-700 hover:text-violet-900">
              Publication des parcours
            </Link>
          )}
        </header>

        {/* Les filtres, sur une seule ligne au-dessus des chiffres. */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1" role="tablist" aria-label="Période">
            {PERIODES.map((p) => (
              <button
                key={p.cle}
                type="button"
                role="tab"
                aria-selected={periode === p.cle}
                onClick={() => setPeriode(p.cle)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  periode === p.cle ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {p.libelle}
              </button>
            ))}
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={admins}
              onChange={(e) => setAdmins(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-violet-600"
            />
            Inclure les administrateurs
          </label>
          {chargement && <Loader2 className="h-4 w-4 animate-spin text-violet-500" />}
        </div>

        {erreur && <p className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{erreur}</p>}

        {suivi && k && (
          <>
            <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Tuile
                icone={Users}
                titre="Apprenants actifs"
                valeur={k.apprenants}
                detail={`${libellePeriode} · ${k.nouveaux} nouveau${k.nouveaux > 1 ? 'x' : ''} · ${k.apprenantsTotal} depuis le début`}
              />
              <Tuile
                icone={BookOpen}
                titre="Chapitres terminés"
                valeur={k.chapitresTermines}
                detail={`${libellePeriode} · ${k.chapitresOuverts} chapitre${k.chapitresOuverts > 1 ? 's' : ''} lu${k.chapitresOuverts > 1 ? 's' : ''}`}
              />
              <Tuile
                icone={Target}
                titre="Réussite du premier coup"
                valeur={pct(k.reussitePremierEssai)}
                detail={`${k.reponses} réponse${k.reponses > 1 ? 's' : ''} aux exercices ${libellePeriode}`}
              />
              <Tuile
                icone={Stethoscope}
                titre="Consultations simulées"
                valeur={k.consultations}
                detail={`${k.consultationsConclues} conclue${k.consultationsConclues > 1 ? 's' : ''} · score moyen ${pct(k.scoreMoyen)}`}
              />
            </section>

            <Activite serie={suivi.serie} />

            {/* Parcours et chapitres : tout l’historique. */}
            <section className="space-y-3">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                <Activity className="h-5 w-5 text-violet-600" />
                Chapitre par chapitre
              </h2>
              <p className="text-sm text-slate-500">
                Depuis le début. « Arrêt » : pour ceux qui ont ouvert le chapitre sans le terminer, l’étape
                médiane atteinte dans le lecteur. Un achèvement qui chute d’un chapitre à l’autre signale où
                l’on décroche.
              </p>
              {suivi.parcours.map((p) => (
                <div key={p.slug} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                  <button
                    type="button"
                    onClick={() => setOuvert(ouvert === p.slug ? null : p.slug)}
                    aria-expanded={ouvert === p.slug}
                    className="flex w-full flex-wrap items-center justify-between gap-3 px-5 py-4 text-left"
                  >
                    <span className="flex items-center gap-2 font-semibold text-slate-900">
                      {p.titre}
                      {p.statut !== 'published' && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
                          {p.statut === 'draft' ? 'Brouillon' : p.statut}
                        </span>
                      )}
                    </span>
                    <span className="flex items-center gap-4 text-sm text-slate-600">
                      <span>
                        <strong className="tabular-nums text-slate-900">{p.apprenants}</strong> apprenant
                        {p.apprenants > 1 ? 's' : ''}
                      </span>
                      <span>
                        <strong className="tabular-nums text-slate-900">{p.termines}</strong> au bout
                      </span>
                      <ChevronDown className={`h-4 w-4 transition-transform ${ouvert === p.slug ? 'rotate-180' : ''}`} />
                    </span>
                  </button>
                  {ouvert === p.slug && <TableauChapitres chapitres={p.chapitres} />}
                </div>
              ))}
            </section>

            <div className="grid gap-6 lg:grid-cols-2">
              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="font-semibold text-slate-900">Les exercices qui bloquent</h2>
                <p className="mt-1 text-sm text-slate-500">Trois réponses au moins, du moins réussi au plus réussi.</p>
                {suivi.exercicesDifficiles.length ? (
                  <ul className="mt-4 divide-y divide-slate-100">
                    {suivi.exercicesDifficiles.map((e, i) => (
                      <li key={i} className="flex items-center gap-3 py-2.5">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-slate-800">{e.titre}</p>
                          <p className="truncate text-xs text-slate-500">
                            {FORMATS[e.format] || e.format} · {e.chapitre}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold tabular-nums text-slate-900">{pct(e.reussite)}</p>
                          <p className="text-[11px] text-slate-500">
                            {e.premierEssai ? 'du premier coup' : 'au dernier essai'} · {e.reponses} rép.
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Vide>Pas encore assez de réponses pour classer les exercices.</Vide>
                )}
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h2 className="font-semibold text-slate-900">Le simulateur, cas par cas</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Depuis le début. Score : axes justes. Sécurité : premier axe juste.
                </p>
                <div className="mt-3 max-h-[420px] overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-white text-left text-xs text-slate-500">
                      <tr>
                        <th className="py-2 pr-2 font-medium">Cas</th>
                        <th className="px-2 py-2 text-right font-medium">Reçu</th>
                        <th className="px-2 py-2 text-right font-medium">Conclu</th>
                        <th className="px-2 py-2 text-right font-medium">Score</th>
                        <th className="py-2 pl-2 text-right font-medium">Sécurité</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {suivi.simulateur.map((c) => (
                        <tr key={c.slug} className={c.consultations ? '' : 'text-slate-400'}>
                          <td className="py-2 pr-2">
                            <span className="font-medium text-slate-800">{c.tableau}</span>
                            {c.prenom && <span className="text-slate-400"> · {c.prenom}</span>}
                          </td>
                          <td className="px-2 py-2 text-right tabular-nums">{c.consultations}</td>
                          <td className="px-2 py-2 text-right tabular-nums">{c.conclues}</td>
                          <td className="whitespace-nowrap px-2 py-2 text-right tabular-nums">{pct(c.scoreMoyen)}</td>
                          <td className="whitespace-nowrap py-2 pl-2 text-right tabular-nums">{pct(c.securiteJuste)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>

            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-semibold text-slate-900">Les apprenants</h2>
              <p className="mt-1 text-sm text-slate-500">Du plus récemment actif au plus ancien, cent au plus.</p>
              {suivi.apprenants.length ? (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full min-w-[640px] text-sm">
                    <thead className="text-left text-xs text-slate-500">
                      <tr>
                        <th className="py-2 pr-2 font-medium">Apprenant</th>
                        <th className="px-2 py-2 font-medium">Chapitres terminés</th>
                        <th className="px-2 py-2 text-right font-medium">Ouverts</th>
                        <th className="px-2 py-2 text-right font-medium">Consultations</th>
                        <th className="px-2 py-2 text-right font-medium">Jours d’étude</th>
                        <th className="py-2 pl-2 text-right font-medium">Dernière activité</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {suivi.apprenants.map((a) => (
                        <tr key={a.id}>
                          <td className="py-2 pr-2">
                            <p className="font-medium text-slate-800">
                              {a.nom || 'Sans nom'}
                              {a.admin && (
                                <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                                  admin
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-slate-500">{a.email}</p>
                          </td>
                          <td className="px-2 py-2">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className="h-full rounded-full bg-violet-500"
                                  style={{ width: `${a.chapitresTotal ? (a.chapitresTermines / a.chapitresTotal) * 100 : 0}%` }}
                                />
                              </div>
                              <span className="tabular-nums text-slate-700">
                                {a.chapitresTermines}/{a.chapitresTotal}
                              </span>
                            </div>
                          </td>
                          <td className="px-2 py-2 text-right tabular-nums text-slate-600">{a.chapitresOuverts}</td>
                          <td className="px-2 py-2 text-right tabular-nums text-slate-600">{a.consultations}</td>
                          <td className="px-2 py-2 text-right tabular-nums text-slate-600">{a.joursEtude}</td>
                          <td className="py-2 pl-2 text-right text-slate-600">{depuisQuand(a.derniereActivite)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <Vide>Personne n’a encore utilisé l’Académie.</Vide>
              )}
            </section>
          </>
        )}
      </div>
    </AuthLayout>
  )
}

function Tuile({ icone: Icone, titre, valeur, detail }: { icone: any; titre: string; valeur: number | string; detail: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
        <Icone className="h-3.5 w-3.5 text-violet-500" />
        {titre}
      </p>
      <p className="mt-2 text-3xl font-bold tabular-nums text-slate-900">{valeur}</p>
      <p className="mt-1 text-xs text-slate-500">{detail}</p>
    </div>
  )
}

function Vide({ children }: { children: React.ReactNode }) {
  return <p className="mt-4 rounded-xl bg-slate-50 p-4 text-center text-sm text-slate-500">{children}</p>
}

/** Apprenants actifs par jour sur 90 jours : une série, une teinte, une infobulle par barre. */
function Activite({ serie }: { serie: Suivi['serie'] }) {
  const [survol, setSurvol] = useState<number | null>(null)
  const max = Math.max(1, ...serie.map((s) => s.apprenants))
  const total = serie.reduce((a, s) => a + s.apprenants, 0)
  const point = survol !== null ? serie[survol] : null

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-semibold text-slate-900">Apprenants actifs par jour</h2>
        <p className="text-sm text-slate-500" aria-live="polite">
          {point
            ? `${dateCourte(point.date)} : ${point.apprenants} apprenant${point.apprenants > 1 ? 's' : ''}`
            : 'Les 90 derniers jours'}
        </p>
      </div>
      {total === 0 ? (
        <Vide>Aucune activité sur les 90 derniers jours.</Vide>
      ) : (
        <>
          <div className="relative mt-4 h-40" onMouseLeave={() => setSurvol(null)}>
            {/* Repère discret de la valeur maximale. */}
            <div className="pointer-events-none absolute inset-x-0 top-0 border-t border-dashed border-slate-200" />
            <span className="pointer-events-none absolute -top-2 left-0 bg-white pr-1 text-[10px] tabular-nums text-slate-400">
              {max}
            </span>
            <div className="flex h-full items-end gap-[2px]" role="img" aria-label="Apprenants actifs par jour sur 90 jours">
              {serie.map((s, i) => (
                <div
                  key={s.date}
                  className="flex h-full flex-1 cursor-default items-end"
                  onMouseEnter={() => setSurvol(i)}
                  title={`${dateCourte(s.date)} : ${s.apprenants}`}
                >
                  <div
                    className={`w-full rounded-t ${survol === i ? 'bg-violet-700' : 'bg-violet-500'}`}
                    style={{ height: s.apprenants ? `${Math.max(4, (s.apprenants / max) * 100)}%` : '0' }}
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="mt-1.5 flex justify-between border-t border-slate-200 pt-1.5 text-[11px] text-slate-400">
            <span>{dateCourte(serie[0].date)}</span>
            <span>{dateCourte(serie[Math.floor(serie.length / 2)].date)}</span>
            <span>aujourd’hui</span>
          </div>
        </>
      )}
    </section>
  )
}

function TableauChapitres({ chapitres }: { chapitres: Chapitre[] }) {
  let partie: string | null = null
  return (
    <div className="overflow-x-auto border-t border-slate-100">
      <table className="w-full min-w-[720px] text-sm">
        <thead className="bg-slate-50 text-left text-xs text-slate-500">
          <tr>
            <th className="px-5 py-2 font-medium">Chapitre</th>
            <th className="px-2 py-2 text-right font-medium">Lecteurs</th>
            <th className="px-2 py-2 text-right font-medium">Terminé</th>
            <th className="px-2 py-2 font-medium">Achèvement</th>
            <th className="px-2 py-2 text-right font-medium">En cours · arrêt</th>
            <th className="px-5 py-2 text-right font-medium">Exercices</th>
          </tr>
        </thead>
        <tbody>
          {chapitres.map((c) => {
            const nouvellePartie = c.partie && c.partie !== partie
            if (nouvellePartie) partie = c.partie
            return (
              <Fragment key={c.slug}>
                {nouvellePartie && (
                  <tr>
                    <td colSpan={6} className="bg-white px-5 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-widest text-violet-600">
                      {c.partie}
                    </td>
                  </tr>
                )}
                <tr className={`border-t border-slate-100 ${c.lecteurs ? '' : 'text-slate-400'}`}>
                  <td className="px-5 py-2">
                    <span className="mr-1.5 tabular-nums text-slate-400">{c.ordre}</span>
                    <span className={c.lecteurs ? 'text-slate-800' : ''}>{c.titre}</span>
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums">{c.lecteurs}</td>
                  <td className="px-2 py-2 text-right tabular-nums">{c.termines}</td>
                  <td className="px-2 py-2">
                    {c.achevement !== null ? (
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-violet-500" style={{ width: `${c.achevement}%` }} />
                        </div>
                        <span className="tabular-nums text-slate-700">{c.achevement} %</span>
                      </div>
                    ) : (
                      <span>·</span>
                    )}
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums">
                    {c.enCours ? `${c.enCours} · ${c.arret} %` : '·'}
                  </td>
                  <td className="px-5 py-2 text-right tabular-nums">
                    {c.reponses ? (
                      <span title={`${c.reponses} réponses`}>
                        <CheckCircle2 className="mr-1 inline h-3.5 w-3.5 text-slate-300" />
                        {pct(c.reussite)}
                      </span>
                    ) : (
                      '·'
                    )}
                  </td>
                </tr>
              </Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import AuthLayout from '@/components/AuthLayout'
import Personnage, { Bulle, Scene } from '@/components/regions/anime/Personnage'
import { useConfettis } from '@/components/regions/anime/FinChapitre'
import { fetchProfilePayload } from '@/lib/profile-client'
import { noterJourEtude } from '@/lib/progression'
import { imagePersonnage, type PersonnageId } from '@/lib/personnages'
import { jouer, useSons } from '@/lib/sons'
import {
  EXAMS,
  EXAM_GROUPS,
  QUESTIONS,
  QUESTION_BY_CODE,
  THEMES_QUESTIONS,
  type AxeConclusion,
  type ChoixConclusion,
  type OptionConclusion,
  type SimulationExam,
  type SimulationVerdict,
  type ThemeQuestion,
  type VerdictAxe,
} from '@/lib/region-simulation'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Flag,
  HelpCircle,
  Lightbulb,
  Loader2,
  MessageCircle,
  Play,
  ShieldAlert,
  Siren,
  Star,
  Stethoscope,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react'

type Presentation = {
  prenom: string
  age: number
  sexe?: string
  profession: string
  motif: string
  contexte?: string
}

type AxeMeta = { cle: AxeConclusion; titre: string; question: string; chapitre: string | null }
type Options = Record<AxeConclusion, OptionConclusion[]>

/**
 * Le personnage qui incarne le patient tiré au sort. Les patients simulés ont
 * leur propre prénom : le personnage n'est qu'un acteur. M. Dupont et Thomas
 * jouent les hommes, Mme Lefèvre et Mme Martin les femmes, selon l'âge.
 */
function acteurDuPatient(p: Presentation | null): PersonnageId | null {
  if (!p) return null
  const homme = (p.sexe || '').toLowerCase().startsWith('h')
  if (homme) return p.age >= 50 ? 'dupont' : 'thomas'
  return p.age >= 50 ? 'lefevre' : 'martin'
}

const TONS = {
  urgence: { titre: 'Urgence', icone: Siren, carte: 'border-rose-200 hover:border-rose-400', actif: 'border-rose-500 bg-rose-50 ring-2 ring-rose-200' },
  orienter: { titre: 'Réorienter', icone: Flag, carte: 'border-amber-200 hover:border-amber-400', actif: 'border-amber-500 bg-amber-50 ring-2 ring-amber-200' },
  traiter: { titre: 'Prendre en charge', icone: Stethoscope, carte: 'border-emerald-200 hover:border-emerald-400', actif: 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200' },
} as const

/** Les étapes de la conclusion : la première intention se pose avec le profil. */
const ETAPES: AxeConclusion[] = ['securite', 'mecanisme', 'profil', 'risque', 'tableau']

export default function SimulateurPage() {
  const router = useRouter()
  const params = useParams<{ slug: string }>()
  const slug = params?.slug
  const { actifs: sons, basculer: basculerSons } = useSons()

  const [chargement, setChargement] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)
  // Arrivé depuis la carte « Patient du jour » du tableau de bord.
  const [duJour, setDuJour] = useState(false)
  const [demarrage, setDemarrage] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)

  const [sessionId, setSessionId] = useState<string | null>(null)
  const [presentation, setPresentation] = useState<Presentation | null>(null)
  const [options, setOptions] = useState<Options | null>(null)
  const [axes, setAxes] = useState<AxeMeta[]>([])

  const [reponses, setReponses] = useState<Record<string, string>>({})
  const [courante, setCourante] = useState<string | null>(null)
  const [enCours, setEnCours] = useState<string | null>(null)
  const [theme, setTheme] = useState<ThemeQuestion>('Histoire')
  const [examens, setExamens] = useState<SimulationExam[]>([])
  const [examenEnCours, setExamenEnCours] = useState<string | null>(null)

  const [conclusionOuverte, setConclusionOuverte] = useState(false)
  const [envoi, setEnvoi] = useState(false)
  const [verdict, setVerdict] = useState<SimulationVerdict | null>(null)

  useEffect(() => {
    void (async () => {
      const payload = await fetchProfilePayload()
      if (!payload?.user) {
        router.push('/')
        return
      }
      setUserId(payload.user.id)
      setDuJour(new URLSearchParams(window.location.search).get('jour') === '1')
      setChargement(false)
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const appeler = async (corps: any) => {
    const res = await fetch('/api/regions/simulateur', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(corps),
    })
    const data = await res.json()
    if (data?.code === 'parcours_incomplet') {
      throw new Error(
        `Le simulateur est l’épreuve finale du parcours : terminez d’abord les ${data.restants} chapitre${data.restants > 1 ? 's' : ''} restant${data.restants > 1 ? 's' : ''}.`
      )
    }
    if (!res.ok) throw new Error(data?.error || 'Erreur du simulateur')
    return data
  }

  const demarrer = async () => {
    setDemarrage(true)
    setErreur(null)
    try {
      const data = await appeler({ action: 'start', module: slug, jour: duJour })
      void noterJourEtude(userId)
      jouer('clic')
      // Le patient suivant est tiré au hasard, comme d'habitude.
      setDuJour(false)
      setSessionId(data.sessionId)
      setPresentation(data.presentation)
      setOptions(data.options)
      setAxes(data.axes || [])
      setReponses({})
      setCourante(null)
      setTheme('Histoire')
      setExamens([])
      setVerdict(null)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error: any) {
      setErreur(error.message)
    } finally {
      setDemarrage(false)
    }
  }

  const poser = async (code: string) => {
    if (!sessionId || enCours) return
    // Une question déjà posée : le patient répète, sans nouvel appel.
    if (reponses[code]) {
      setCourante(code)
      return
    }
    setEnCours(code)
    setCourante(code)
    jouer('clic')
    try {
      const data = await appeler({ action: 'ask', sessionId, code })
      setReponses((prev) => ({ ...prev, [code]: data.reponse }))
    } catch (error: any) {
      setErreur(error.message)
      setCourante(null)
    } finally {
      setEnCours(null)
    }
  }

  const faireExamen = async (code: string) => {
    if (!sessionId || examenEnCours) return
    if (examens.some((e) => e.code === code)) return
    setExamenEnCours(code)
    jouer('clic')
    try {
      const data = await appeler({ action: 'exam', sessionId, code })
      setExamens((prev) => [data, ...prev])
    } catch (error: any) {
      setErreur(error.message)
    } finally {
      setExamenEnCours(null)
    }
  }

  const conclure = async (choix: ChoixConclusion) => {
    if (!sessionId) return
    setEnvoi(true)
    try {
      const data = await appeler({ action: 'conclude', sessionId, choix })
      setVerdict(data.verdict)
      setConclusionOuverte(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error: any) {
      setErreur(error.message)
    } finally {
      setEnvoi(false)
    }
  }

  const acteur = acteurDuPatient(presentation)
  const questionsPosees = Object.keys(reponses).length
  const questionCourante = courante ? QUESTION_BY_CODE[courante] : null
  // Pendant la consultation, tout tient dans la hauteur de l'écran sur grand
  // écran : chaque panneau défile en lui-même, le bouton Conclure reste en vue.
  const enConsultation = Boolean(sessionId && presentation && !verdict)
  const pret = questionsPosees >= 3 && examens.length >= 1

  if (chargement) {
    return (
      <AuthLayout>
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <div
        className={`mx-auto max-w-6xl ${
          enConsultation
            ? 'flex flex-col gap-4 pb-24 lg:h-[calc(100dvh-4rem)] lg:min-h-[620px] lg:pb-0'
            : 'space-y-5'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <Link
            href={`/regions/${slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour au parcours
          </Link>
          <button
            type="button"
            onClick={basculerSons}
            aria-label={sons ? 'Couper les sons' : 'Activer les sons'}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            {sons ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>

        {erreur && (
          <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{erreur}</span>
          </div>
        )}

        {!sessionId && <Accueil onStart={demarrer} loading={demarrage} duJour={duJour} />}

        {sessionId && presentation && (
          <>
            <FichePatient
              presentation={presentation}
              acteur={acteur}
              questions={questionsPosees}
              examens={examens.length}
              etape={verdict ? 3 : examens.length > 0 ? 2 : 1}
              onConclure={verdict ? null : () => setConclusionOuverte(true)}
              pret={pret}
            />

            {verdict ? (
              <Debriefing
                verdict={verdict}
                acteur={acteur}
                prenom={presentation.prenom}
                slug={slug}
                questions={questionsPosees}
                examens={examens.length}
                onRejouer={demarrer}
                chargement={demarrage}
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(0,1fr)_380px]">
                {/* L'interrogatoire : le patient en scène, et les questions par thème. */}
                <section className="flex min-w-0 flex-col gap-3 lg:min-h-0">
                  <Scene decor="cabinet" className="shrink-0 px-4 pb-0 pt-4 sm:px-6">
                    <div className="grid min-h-[230px] grid-cols-[minmax(0,1fr)_auto] items-end gap-3 sm:min-h-[260px] lg:min-h-[180px]">
                      <div className="space-y-2 self-start pt-2">
                        {questionCourante && (
                          <p className="ml-auto w-fit max-w-md rounded-2xl rounded-br-sm bg-violet-600 px-3.5 py-2 text-xs font-medium text-white shadow-sm">
                            {questionCourante.label}
                          </p>
                        )}
                        {enCours ? (
                          <Bulle qui={presentation.prenom} pointe="bas-droite" declencheur="attente" className="ml-auto w-fit">
                            <span className="flex gap-1.5 py-1" aria-label="Le patient réfléchit">
                              <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.3s]" />
                              <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.15s]" />
                              <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400" />
                            </span>
                          </Bulle>
                        ) : (
                          <Bulle qui={presentation.prenom} pointe="bas-droite" declencheur={courante || 'accueil'} className="max-w-xl">
                            {(courante && reponses[courante]) ||
                              'Bonjour. Je viens pour mon dos… Je vous écoute, posez-moi vos questions.'}
                          </Bulle>
                        )}
                      </div>
                      <div className="flex h-52 w-32 items-end justify-center sm:h-60 sm:w-40 lg:h-44 lg:w-28">
                        {acteur ? (
                          <Personnage
                            id={acteur}
                            expression={enCours ? 'reflechit' : questionCourante?.expression || 'douleur'}
                            emotion={enCours ? 'question' : 'aucune'}
                            vers="gauche"
                            animation="apparait"
                            declencheur={courante || 'accueil'}
                            className="max-h-full w-auto"
                          />
                        ) : (
                          <Initiale prenom={presentation.prenom} grand />
                        )}
                      </div>
                    </div>
                  </Scene>

                  <div className="flex flex-col rounded-2xl border border-slate-200 bg-white lg:min-h-0 lg:flex-1">
                    <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-100 px-5 py-2.5">
                      <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <MessageCircle className="h-4 w-4 text-violet-500" />
                        Interrogatoire
                      </h2>
                      <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700">
                        {questionsPosees} posée{questionsPosees > 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="flex shrink-0 gap-1.5 overflow-x-auto px-4 pt-3" role="tablist">
                      {THEMES_QUESTIONS.map((t) => {
                        const total = QUESTIONS.filter((q) => q.theme === t).length
                        const faites = QUESTIONS.filter((q) => q.theme === t && reponses[q.code]).length
                        return (
                          <button
                            key={t}
                            type="button"
                            role="tab"
                            aria-selected={theme === t}
                            onClick={() => setTheme(t)}
                            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                              theme === t ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {t}
                            <span className={`ml-1.5 tabular-nums ${theme === t ? 'text-slate-300' : 'text-slate-400'}`}>
                              {faites}/{total}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                    <ul className="grid content-start gap-1.5 p-4 sm:grid-cols-2 lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
                      {QUESTIONS.filter((q) => q.theme === theme).map((q) => {
                        const posee = Boolean(reponses[q.code])
                        const active = courante === q.code
                        return (
                          <li key={q.code}>
                            <button
                              type="button"
                              onClick={() => poser(q.code)}
                              disabled={enCours !== null}
                              className={`flex h-full w-full items-start gap-2 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors ${
                                active
                                  ? 'border-violet-400 bg-violet-50 text-violet-900'
                                  : posee
                                    ? 'border-emerald-200 bg-emerald-50/60 text-slate-700 hover:border-emerald-300'
                                    : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300 hover:bg-violet-50/50'
                              }`}
                            >
                              {enCours === q.code ? (
                                <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-violet-500" />
                              ) : posee ? (
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                              ) : (
                                <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                              )}
                              {q.label}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </div>

                  {questionsPosees > 0 && (
                    <div className="shrink-0">
                      <Dossier reponses={reponses} onVoir={setCourante} />
                    </div>
                  )}
                </section>

                {/* L'examen clinique : chaque test fait est coché, son résultat s'empile. */}
                <section className="flex min-w-0 flex-col gap-3 lg:min-h-0">
                  <div className="flex flex-col rounded-2xl border border-slate-200 bg-white lg:min-h-0 lg:flex-1">
                    <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-2.5">
                      <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <ClipboardList className="h-4 w-4 text-violet-500" />
                        Examen clinique
                      </h2>
                      <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700">
                        {examens.length} fait{examens.length > 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="max-h-[48vh] space-y-4 overflow-y-auto p-4 lg:max-h-none lg:min-h-0 lg:flex-1">
                      {EXAM_GROUPS.map((groupe) => (
                        <div key={groupe}>
                          <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-slate-400">{groupe}</p>
                          <div className="flex flex-wrap gap-1.5">
                            {EXAMS.filter((e) => e.group === groupe).map((examen) => {
                              const fait = examens.some((e) => e.code === examen.code)
                              const enCoursExamen = examenEnCours === examen.code
                              return (
                                <button
                                  key={examen.code}
                                  type="button"
                                  onClick={() => faireExamen(examen.code)}
                                  disabled={fait || examenEnCours !== null}
                                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-left text-xs font-medium transition-colors ${
                                    fait
                                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                      : 'border-slate-200 bg-white text-slate-700 hover:border-violet-300 hover:bg-violet-50 disabled:opacity-60'
                                  }`}
                                >
                                  {enCoursExamen ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : fait ? (
                                    <CheckCircle2 className="h-3 w-3" />
                                  ) : null}
                                  {examen.label}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {examens.length > 0 && (
                    <div className="space-y-2 lg:max-h-[45%] lg:shrink-0 lg:overflow-y-auto">
                      <h2 className="flex items-center gap-2 px-1 text-sm font-semibold text-slate-700">
                        <ClipboardCheck className="h-4 w-4 text-violet-500" />
                        Vos résultats
                      </h2>
                      {/* Le dernier résultat en tête : il reste visible sans défiler. */}
                      {[...examens].reverse().map((examen) => (
                        <div key={examen.code} className="bulle-entre rounded-2xl border-l-4 border-violet-400 bg-white p-4 shadow-sm">
                          <p className="text-sm font-semibold text-slate-800">{examen.libelle}</p>
                          <p className="mt-0.5 text-sm text-slate-600">{examen.resultat}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}
          </>
        )}

        {enConsultation && !conclusionOuverte && (
          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 py-3 pl-4 pr-20 backdrop-blur lg:hidden">
            <BoutonConclure onClick={() => setConclusionOuverte(true)} pret={pret} large />
          </div>
        )}

        {conclusionOuverte && options && (
          <Conclusion
            options={options}
            axes={axes}
            prenom={presentation?.prenom || 'ce patient'}
            envoi={envoi}
            onFermer={() => setConclusionOuverte(false)}
            onValider={conclure}
          />
        )}
      </div>
    </AuthLayout>
  )
}

/** L'initiale d'un patient qui n'a pas encore de personnage dessiné. */
function Initiale({ prenom, grand = false }: { prenom: string; grand?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 font-bold text-white shadow-lg ${
        grand ? 'mb-6 h-28 w-28 text-5xl sm:h-32 sm:w-32' : 'h-full w-full text-lg'
      }`}
    >
      {prenom.charAt(0).toUpperCase()}
    </span>
  )
}

/** Un petit portrait rond : le haut d'un personnage, ou une initiale. */
function Vignette({ acteur, prenom, taille = 'h-8 w-8' }: { acteur: PersonnageId | null; prenom: string; taille?: string }) {
  return (
    <span className={`relative shrink-0 overflow-hidden rounded-full bg-violet-100 ${taille}`}>
      {acteur ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imagePersonnage(acteur, acteur === 'osteo' ? 'sourire' : 'neutre')}
          alt=""
          className="absolute left-1/2 top-0 h-[260%] w-auto max-w-none -translate-x-1/2 object-contain"
        />
      ) : (
        <Initiale prenom={prenom} />
      )}
    </span>
  )
}

/** Ce que le patient a dit, rangé par thème : le dossier qu'on relit avant de conclure. */
function Dossier({ reponses, onVoir }: { reponses: Record<string, string>; onVoir: (code: string) => void }) {
  const [ouvert, setOuvert] = useState(false)
  const n = Object.keys(reponses).length
  return (
    <div className="rounded-2xl border border-slate-200 bg-white">
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        className="flex w-full items-center justify-between px-5 py-2.5 text-sm font-semibold text-slate-700"
      >
        <span className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-violet-500" />
          Ce que le patient vous a dit ({n})
        </span>
        <ArrowRight className={`h-4 w-4 text-slate-400 transition-transform ${ouvert ? 'rotate-90' : ''}`} />
      </button>
      {ouvert && (
        <div className="max-h-[50vh] space-y-4 overflow-y-auto border-t border-slate-100 p-4 lg:max-h-[28vh]">
          {THEMES_QUESTIONS.map((theme) => {
            const items = QUESTIONS.filter((q) => q.theme === theme && reponses[q.code])
            if (!items.length) return null
            return (
              <div key={theme}>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-widest text-slate-400">{theme}</p>
                <dl className="space-y-2">
                  {items.map((q) => (
                    <button key={q.code} type="button" onClick={() => onVoir(q.code)} className="block w-full text-left">
                      <dt className="text-xs font-semibold text-violet-700">{q.label}</dt>
                      <dd className="text-sm text-slate-700">{reponses[q.code]}</dd>
                    </button>
                  ))}
                </dl>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

/** Le bouton qui ouvre la conclusion : violet plein, et qui pulse quand le dossier est assez fourni. */
function BoutonConclure({ onClick, pret, large = false }: { onClick: () => void; pret: boolean; large?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative inline-flex items-center justify-center gap-2 rounded-2xl bg-violet-600 bg-gradient-to-r from-violet-500 to-violet-700 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-900/30 ring-2 ring-violet-300/60 transition-transform hover:-translate-y-0.5 ${
        large ? 'w-full' : ''
      }`}
    >
      {pret && (
        <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-2xl bg-violet-400/30 [animation-duration:2.4s]" />
      )}
      <ShieldAlert className="relative h-4 w-4" />
      <span className="relative">Conclure la consultation</span>
      <ArrowRight className="relative h-4 w-4 transition-transform group-hover:translate-x-0.5" />
    </button>
  )
}

function FichePatient({
  presentation,
  acteur,
  questions,
  examens,
  etape,
  onConclure,
  pret = false,
}: {
  presentation: Presentation
  acteur: PersonnageId | null
  questions: number
  examens: number
  etape: 1 | 2 | 3
  onConclure: (() => void) | null
  pret?: boolean
}) {
  return (
    <header className="relative shrink-0 overflow-hidden rounded-3xl bg-slate-950 px-5 py-4 text-white shadow-xl">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-60 w-60 rounded-full bg-violet-600/40 blur-3xl" />
      <div className="relative flex flex-wrap items-center gap-x-5 gap-y-3">
        <Vignette acteur={acteur} prenom={presentation.prenom} taille="h-12 w-12 ring-4 ring-white/15" />
        <div className="min-w-0 shrink-0">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-violet-300">
            {(presentation.sexe || '').toLowerCase().startsWith('f') ? 'Votre patiente' : 'Votre patient'}
          </p>
          <h1 className="text-lg font-bold leading-tight">
            {presentation.prenom}, {presentation.age} ans
          </h1>
          <p className="text-xs text-slate-300">{presentation.profession}</p>
        </div>
        <div className="min-w-0 flex-1 basis-72 rounded-2xl bg-white/10 px-4 py-2.5 ring-1 ring-white/10">
          <p className="text-sm">
            <span className="font-semibold text-violet-200">Motif : </span>
            {presentation.motif}
          </p>
          {presentation.contexte && <p className="mt-0.5 text-xs italic text-slate-300">{presentation.contexte}</p>}
        </div>
        <div className="flex w-full flex-wrap items-center justify-between gap-3 xl:w-auto xl:flex-col xl:items-end">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
            {[
              `Interroger${questions ? ` (${questions})` : ''}`,
              `Examiner${examens ? ` (${examens})` : ''}`,
              'Conclure',
            ].map((libelle, i) => (
              <li
                key={i}
                className={`rounded-full px-2.5 py-1 ${
                  i + 1 < etape ? 'bg-emerald-500/20 text-emerald-200' : i + 1 === etape ? 'bg-violet-500 text-white' : 'bg-white/10 text-slate-400'
                }`}
              >
                {i + 1}. {libelle}
              </li>
            ))}
          </ol>
          {onConclure && (
            <div className="hidden lg:block">
              <BoutonConclure onClick={onConclure} pret={pret} />
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

function Accueil({ onStart, loading, duJour }: { onStart: () => void; loading: boolean; duJour: boolean }) {
  const etapes = [
    { icone: MessageCircle, titre: 'Interroger', texte: 'Choisissez vos questions. Le patient ne dit que ce qu’on lui demande.' },
    { icone: ClipboardList, titre: 'Examiner', texte: 'Choisissez vos tests. Le même test donne toujours le même résultat.' },
    { icone: ShieldAlert, titre: 'Conclure', texte: 'Posez les quatre axes de l’arbre de décision, corrigés un par un.' },
  ]
  return (
    <div className="relative overflow-hidden rounded-3xl bg-slate-950 text-white shadow-xl">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-violet-600/40 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />
      <div className="relative grid gap-6 p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_260px] md:items-end">
        <div>
          {duJour && (
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-semibold text-amber-200 ring-1 ring-amber-300/30">
              <Star className="h-3.5 w-3.5" />
              Le patient du jour : le même pour tous aujourd’hui
            </span>
          )}
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-violet-300">
            <Stethoscope className="h-4 w-4" />
            Épreuve finale
          </p>
          <h1 className="mt-2 text-3xl font-bold leading-tight sm:text-4xl">Simulateur de consultation</h1>
          <p className="mt-3 max-w-xl text-slate-300">
            Un patient tiré au sort parmi les tableaux du parcours entre dans votre cabinet. À vous de mener
            la consultation, comme un vrai jour de travail.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {etapes.map(({ icone: Icone, titre, texte }, i) => (
              <div key={titre} className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/10">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-500/30 text-violet-200">
                  <Icone className="h-4 w-4" />
                </span>
                <p className="mt-2 font-semibold">
                  {i + 1}. {titre}
                </p>
                <p className="mt-1 text-xs text-slate-300">{texte}</p>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={onStart}
            disabled={loading}
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-violet-600 bg-gradient-to-r from-violet-500 to-fuchsia-500 px-6 py-3.5 font-semibold text-white shadow-lg shadow-violet-900/40 transition-transform hover:-translate-y-0.5 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4 fill-current" />}
            {duJour ? 'Recevoir le patient du jour' : 'Recevoir un patient'}
          </button>
        </div>
        <div className="hidden items-end justify-center gap-1 md:flex">
          <div className="h-60 w-28">
            <Personnage id="osteo" expression="sourire" vers="droite" className="max-h-full w-auto" />
          </div>
          <div className="h-56 w-28">
            <Personnage id="dupont" expression="douleur" vers="gauche" className="max-h-full w-auto" />
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * La conclusion se pose axe par axe, dans l'ordre de l'arbre. Une sortie à
 * l'axe 1 (urgence, réorientation) clôt la conclusion : les autres axes n'ont
 * d'objet que si le patient relève de nous.
 */
function Conclusion({
  options,
  axes,
  prenom,
  envoi,
  onFermer,
  onValider,
}: {
  options: Options
  axes: AxeMeta[]
  prenom: string
  envoi: boolean
  onFermer: () => void
  onValider: (choix: ChoixConclusion) => void
}) {
  const [etape, setEtape] = useState(0)
  const [choix, setChoix] = useState<ChoixConclusion>({ securite: '', intention: [] })

  const sortie = choix.securite !== '' && choix.securite !== 'releve'
  const etapes = sortie ? ETAPES.slice(0, 1) : ETAPES
  const axe = etapes[Math.min(etape, etapes.length - 1)]
  const meta = axes.find((a) => a.cle === axe)
  const derniere = etape >= etapes.length - 1
  const pret = Boolean((choix as any)[axe])

  const choisir = (cle: string) => {
    jouer('clic')
    setChoix((prev) => ({
      ...prev,
      [axe]: cle,
      // La première intention n'a d'objet qu'en modulation des symptômes.
      ...(axe === 'profil' && cle !== 'profil_modulation' ? { intention: [] } : {}),
    }))
  }

  const basculerIntention = (cle: string) => {
    jouer('clic')
    setChoix((prev) => {
      const actuelles = prev.intention || []
      return { ...prev, intention: actuelles.includes(cle) ? actuelles.filter((c) => c !== cle) : [...actuelles, cle] }
    })
  }

  const titreDe = (a: AxeConclusion, cle?: string) => options[a].find((o) => o.cle === cle)?.titre

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-6 pb-4 pt-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-violet-600">Votre conclusion pour {prenom}</p>
            <ol className="mt-2 flex flex-wrap gap-1.5">
              {etapes.map((a, i) => (
                <li key={a}>
                  <button
                    type="button"
                    onClick={() => i <= etape && setEtape(i)}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      i === etape ? 'bg-violet-600 text-white' : i < etape ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {i < etape && <Check className="-mt-0.5 mr-1 inline h-3 w-3" />}
                    {axes.find((m) => m.cle === a)?.titre || a}
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <button type="button" onClick={onFermer} aria-label="Revenir à la consultation" className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <h2 className="text-lg font-bold text-slate-900">{meta?.question}</h2>

          {axe === 'securite' ? (
            <div className="mt-4 space-y-4">
              {(['traiter', 'urgence', 'orienter'] as const).map((ton) => {
                const items = options.securite.filter((o) => (o.ton || 'traiter') === ton)
                if (!items.length) return null
                const { titre, icone: Icone, carte, actif } = TONS[ton]
                return (
                  <div key={ton}>
                    <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-slate-500">
                      <Icone className="h-3.5 w-3.5" />
                      {titre}
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {items.map((o) => (
                        <button
                          key={o.cle}
                          type="button"
                          onClick={() => choisir(o.cle)}
                          className={`rounded-xl border bg-white p-3 text-left text-sm font-medium text-slate-800 transition-colors ${
                            choix.securite === o.cle ? actif : carte
                          }`}
                        >
                          {o.titre}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="mt-4 grid gap-2">
              {options[axe].map((o) => (
                <button
                  key={o.cle}
                  type="button"
                  onClick={() => choisir(o.cle)}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-left text-sm font-medium transition-colors ${
                    (choix as any)[axe] === o.cle
                      ? 'border-violet-500 bg-violet-50 text-violet-900 ring-2 ring-violet-200'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-violet-300'
                  }`}
                >
                  {o.titre}
                  {(choix as any)[axe] === o.cle && <CheckCircle2 className="h-4 w-4 shrink-0 text-violet-600" />}
                </button>
              ))}
            </div>
          )}

          {axe === 'profil' && choix.profil === 'profil_modulation' && (
            <div className="mt-5 rounded-2xl border border-violet-200 bg-violet-50/60 p-4">
              <p className="text-sm font-semibold text-violet-900">Première intention</p>
              <p className="mt-0.5 text-xs text-slate-600">
                Dans quelle direction, avec quelle technique ? Cochez ce que vous proposez, ou rien si aucune ne s’impose.
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {options.intention.map((o) => {
                  const coche = (choix.intention || []).includes(o.cle)
                  return (
                    <button
                      key={o.cle}
                      type="button"
                      onClick={() => basculerIntention(o.cle)}
                      aria-pressed={coche}
                      className={`flex items-start gap-2 rounded-xl border bg-white p-2.5 text-left text-sm transition-colors ${
                        coche ? 'border-violet-500 text-violet-900' : 'border-slate-200 text-slate-700 hover:border-violet-300'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          coche ? 'border-violet-600 bg-violet-600 text-white' : 'border-slate-300'
                        }`}
                      >
                        {coche && <Check className="h-3 w-3" />}
                      </span>
                      {o.titre}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {derniere && pret && (
            <div className="mt-5 rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Récapitulatif</p>
              <ul className="mt-2 space-y-1 text-sm text-slate-700">
                {etapes.map((a) => (
                  <li key={a}>
                    <span className="font-semibold">{axes.find((m) => m.cle === a)?.titre} : </span>
                    {titreDe(a, (choix as any)[a])}
                    {a === 'profil' && (choix.intention || []).length > 0 && (
                      <> ({(choix.intention || []).map((c) => titreDe('intention', c)).join(', ')})</>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-100 py-4 pl-6 pr-20 sm:pr-6">
          <button
            type="button"
            onClick={() => (etape === 0 ? onFermer() : setEtape(etape - 1))}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            {etape === 0 ? 'Continuer l’examen' : 'Précédent'}
          </button>
          {derniere ? (
            <button
              type="button"
              onClick={() => onValider(choix)}
              disabled={!pret || envoi}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
            >
              {envoi && <Loader2 className="h-4 w-4 animate-spin" />}
              Valider ma conclusion
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setEtape(etape + 1)}
              disabled={!pret}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
            >
              Suivant
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function Debriefing({
  verdict,
  acteur,
  prenom,
  slug,
  questions,
  examens,
  onRejouer,
  chargement,
}: {
  verdict: SimulationVerdict
  acteur: PersonnageId | null
  prenom: string
  slug?: string
  questions: number
  examens: number
  onRejouer: () => void
  chargement: boolean
}) {
  const parfait = verdict.justes === verdict.total
  const oublis = verdict.questionsManquees.length + verdict.examensManques.length
  const etoiles = [
    { gagnee: verdict.securiteJuste, libelle: 'La bonne décision à l’axe 1' },
    { gagnee: parfait, libelle: 'Tous les axes justes' },
    { gagnee: oublis === 0, libelle: 'Aucune question ni aucun examen clé oublié' },
  ]
  const nbEtoiles = etoiles.filter((e) => e.gagnee).length
  const titre = verdict.urgenceManquee
    ? 'Urgence manquée'
    : !verdict.securiteJuste
      ? 'La décision de l’axe 1 n’est pas la bonne'
      : parfait
        ? 'Conclusion juste sur toute la ligne'
        : `${verdict.justes} axe${verdict.justes > 1 ? 's' : ''} juste${verdict.justes > 1 ? 's' : ''} sur ${verdict.total}`

  // Des confettis pour un sans-faute : le canvas n'existe que dans ce cas.
  const canvas = useRef<HTMLCanvasElement>(null)
  useConfettis(canvas)

  useEffect(() => {
    jouer(verdict.securiteJuste && parfait ? 'fin' : verdict.securiteJuste ? 'clic' : 'faux')
  }, [verdict.securiteJuste, parfait])

  return (
    <div className="space-y-5">
      <div className="relative grid overflow-hidden rounded-3xl border border-slate-200 bg-white md:grid-cols-[260px_minmax(0,1fr)]">
        <Scene decor="cabinet" className="flex min-h-[220px] items-end justify-center rounded-none px-6 pb-0 pt-6">
          {acteur ? (
            <div className="h-52">
              <Personnage
                id={acteur}
                expression={verdict.securiteJuste ? 'soulage' : 'inquiet'}
                animation={verdict.securiteJuste ? 'saute' : 'tremble'}
                declencheur="debrief"
                className="max-h-full w-auto"
              />
            </div>
          ) : (
            <Initiale prenom={prenom} grand />
          )}
        </Scene>

        <div
          className={`p-6 sm:p-8 ${
            verdict.urgenceManquee ? 'bg-rose-50/60' : !verdict.securiteJuste ? 'bg-amber-50/50' : parfait ? 'bg-emerald-50/50' : 'bg-violet-50/40'
          }`}
        >
          <h2 className="text-xl font-bold text-slate-900">{titre}</h2>
          <p className="mt-1.5 text-sm text-slate-700">
            Tableau de {prenom} : <strong>{verdict.tableau}</strong>
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-4">
            <div className="flex gap-1" aria-label={`${nbEtoiles} étoile${nbEtoiles > 1 ? 's' : ''} sur 3`}>
              {etoiles.map((e, i) => (
                <Star
                  key={i}
                  className={`h-9 w-9 transition-transform ${e.gagnee ? 'scale-100 fill-amber-400 text-amber-400' : 'scale-90 text-slate-300'}`}
                  style={{ transitionDelay: `${i * 150}ms` }}
                />
              ))}
            </div>
            <ul className="space-y-0.5 text-xs text-slate-600">
              {etoiles.map((e) => (
                <li key={e.libelle} className={e.gagnee ? 'text-slate-800' : 'text-slate-400 line-through'}>
                  {e.libelle}
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            {questions} question{questions > 1 ? 's' : ''} posée{questions > 1 ? 's' : ''}, {examens} examen
            {examens > 1 ? 's' : ''} réalisé{examens > 1 ? 's' : ''}.
          </p>
        </div>
        {verdict.securiteJuste && parfait && (
          <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
        )}
      </div>

      <div className="space-y-3">
        <h3 className="px-1 text-sm font-semibold text-slate-700">Votre conclusion, axe par axe</h3>
        {verdict.axes.map((a) => (
          <CarteAxe key={a.axe} axe={a} slug={slug} />
        ))}
      </div>

      {oublis > 0 && (
        <div className="rounded-2xl border border-amber-200 bg-white p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-amber-800">
            <AlertTriangle className="h-4 w-4" />
            Ce qui vous a manqué pour voir le tableau
          </h3>
          {verdict.questionsManquees.length > 0 && (
            <>
              <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-slate-400">Questions clés non posées</p>
              <ul className="mt-1.5 flex flex-wrap gap-1.5">
                {verdict.questionsManquees.map((q) => (
                  <li key={q.code} className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900">
                    {q.libelle}
                  </li>
                ))}
              </ul>
            </>
          )}
          {verdict.examensManques.length > 0 && (
            <>
              <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-slate-400">Examens décisifs non faits</p>
              <ul className="mt-1.5 flex flex-wrap gap-1.5">
                {verdict.examensManques.map((e) => (
                  <li key={e.code} className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-900">
                    {e.libelle}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      {(verdict.elements.length > 0 || verdict.piege) && (
        <div className="grid gap-3 md:grid-cols-2">
          {verdict.elements.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <ClipboardCheck className="h-4 w-4 text-violet-500" />
                Ce qui signait le tableau
              </h3>
              <ul className="mt-2 space-y-1.5">
                {verdict.elements.map((el) => (
                  <li key={el} className="flex gap-2 text-sm text-slate-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    {el}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {verdict.piege && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Lightbulb className="h-4 w-4 text-amber-500" />
                Le piège
              </h3>
              <p className="mt-2 text-sm text-slate-700">{verdict.piege}</p>
            </div>
          )}
        </div>
      )}

      {verdict.enseignement && (
        <div className="flex gap-4 rounded-2xl border border-violet-200 bg-violet-50/60 p-5">
          <div className="hidden h-24 w-16 shrink-0 sm:block">
            <Personnage id="osteo" expression="attention" className="max-h-full w-auto" />
          </div>
          <div>
            <h3 className="mb-1 text-sm font-semibold text-violet-900">Ce que ce cas enseigne</h3>
            <p className="text-sm text-slate-700">{verdict.enseignement}</p>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onRejouer}
        disabled={chargement}
        className="inline-flex items-center gap-2 rounded-2xl bg-violet-600 bg-gradient-to-r from-violet-600 to-fuchsia-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-violet-500/25 transition-transform hover:-translate-y-0.5 disabled:opacity-50"
      >
        {chargement ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4 fill-current" />}
        Recevoir un autre patient
      </button>
    </div>
  )
}

function CarteAxe({ axe, slug }: { axe: VerdictAxe; slug?: string }) {
  const titres = (liste: OptionConclusion[]) => liste.map((o) => o.titre).join(', ')
  const choisi = axe.choisi.length ? titres(axe.choisi) : axe.axe === 'intention' ? 'Aucune proposée' : 'Non posé'
  return (
    <div className={`rounded-2xl border bg-white p-5 ${axe.juste ? 'border-emerald-200' : 'border-rose-200'}`}>
      <div className="flex items-start gap-3">
        {axe.juste ? (
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
        ) : (
          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">{axe.titre}</p>
          <p className="mt-0.5 text-sm text-slate-800">
            <span className="text-slate-500">Vous : </span>
            <strong>{choisi}</strong>
          </p>
          {!axe.juste && (
            <p className="text-sm text-slate-800">
              <span className="text-slate-500">{axe.attendu.length > 1 && axe.axe !== 'intention' ? 'Attendu, au choix : ' : 'Attendu : '}</span>
              <strong>{titres(axe.attendu)}</strong>
              {axe.exclu && axe.exclu.length > 0 && <span className="text-slate-500"> ; à éviter : {titres(axe.exclu)}</span>}
            </p>
          )}
          {axe.explication && <p className="mt-2 text-sm leading-relaxed text-slate-600">{axe.explication}</p>}
          {axe.chapitre && slug && (
            <Link
              href={`/regions/${slug}/${axe.chapitre}`}
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-violet-700 hover:text-violet-900"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Revoir le chapitre
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

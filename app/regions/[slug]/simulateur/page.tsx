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
  type SimulationConclusion,
  type SimulationExam,
  type SimulationTurn,
} from '@/lib/region-simulation'
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  ClipboardList,
  Flag,
  Loader2,
  MessageCircle,
  Play,
  Send,
  ShieldAlert,
  Siren,
  Star,
  Stethoscope,
  Volume2,
  VolumeX,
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

/**
 * Le personnage qui incarne le patient tiré au sort. Les patients simulés ont
 * leur propre prénom : le personnage n'est qu'un acteur. M. Dupont et Thomas
 * jouent les hommes, Mme Lefèvre les femmes de 50 ans et plus ; les plus
 * jeunes, en attendant Mme Martin, s'affichent avec leur initiale.
 */
function acteurDuPatient(p: Presentation | null): PersonnageId | null {
  if (!p) return null
  const homme = (p.sexe || '').toLowerCase().startsWith('h')
  if (homme) return p.age >= 50 ? 'dupont' : 'thomas'
  return p.age >= 50 ? 'lefevre' : null
}

const TONS = {
  urgence: { titre: 'Urgence', icone: Siren, classes: 'border-rose-200 bg-rose-50/60', actif: 'border-rose-500 bg-rose-100 ring-2 ring-rose-300' },
  orienter: { titre: 'Réorienter', icone: Flag, classes: 'border-amber-200 bg-amber-50/60', actif: 'border-amber-500 bg-amber-100 ring-2 ring-amber-300' },
  traiter: { titre: 'Prendre en charge', icone: Stethoscope, classes: 'border-emerald-200 bg-emerald-50/60', actif: 'border-emerald-500 bg-emerald-100 ring-2 ring-emerald-300' },
} as const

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
  const [conclusions, setConclusions] = useState<SimulationConclusion[]>([])
  const [restantes, setRestantes] = useState(0)
  const [quota, setQuota] = useState(0)

  const [transcript, setTranscript] = useState<SimulationTurn[]>([])
  const [question, setQuestion] = useState('')
  const [attente, setAttente] = useState(false)
  const [examens, setExamens] = useState<SimulationExam[]>([])
  const [examenEnCours, setExamenEnCours] = useState<string | null>(null)
  const [historiqueOuvert, setHistoriqueOuvert] = useState(false)

  const [conclusionOuverte, setConclusionOuverte] = useState(false)
  const [choix, setChoix] = useState('')
  const [plan, setPlan] = useState('')
  const [verdict, setVerdict] = useState<any>(null)

  const champ = useRef<HTMLInputElement>(null)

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
      setConclusions(data.conclusions || [])
      setRestantes(data.restantes)
      setQuota(data.restantes)
      setTranscript([])
      setExamens([])
      setVerdict(null)
      setChoix('')
      setPlan('')
      setHistoriqueOuvert(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error: any) {
      setErreur(error.message)
    } finally {
      setDemarrage(false)
    }
  }

  const poser = async () => {
    const texte = question.trim()
    if (!texte || attente || !sessionId) return
    setQuestion('')
    setTranscript((prev) => [...prev, { role: 'praticien', texte }])
    setAttente(true)
    try {
      const data = await appeler({ action: 'ask', sessionId, question: texte })
      setTranscript((prev) => [...prev, { role: 'patient', texte: data.reponse }])
      setRestantes(data.restantes)
    } catch (error: any) {
      setErreur(error.message)
    } finally {
      setAttente(false)
      champ.current?.focus()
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

  const conclure = async () => {
    if (!sessionId || !choix) return
    setAttente(true)
    try {
      const data = await appeler({ action: 'conclude', sessionId, issue: choix, plan })
      setVerdict(data.verdict)
      setConclusionOuverte(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error: any) {
      setErreur(error.message)
    } finally {
      setAttente(false)
    }
  }

  const acteur = acteurDuPatient(presentation)
  const derniereReponse = [...transcript].reverse().find((t) => t.role === 'patient')?.texte
  const questionsPosees = transcript.filter((t) => t.role === 'praticien').length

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
      <div className="mx-auto max-w-6xl space-y-5">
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
              restantes={restantes}
              quota={quota}
              examens={examens.length}
              etape={verdict ? 3 : examens.length > 0 ? 2 : 1}
              onConclure={verdict ? null : () => setConclusionOuverte(true)}
            />

            {verdict ? (
              <Debriefing
                verdict={verdict}
                acteur={acteur}
                prenom={presentation.prenom}
                questions={questionsPosees}
                examens={examens.length}
                onRejouer={demarrer}
                chargement={demarrage}
              />
            ) : (
              <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
                {/* La consultation : le patient en scène, sa dernière réponse dans la bulle. */}
                <section className="space-y-3">
                  <Scene decor="cabinet" className="px-4 pb-0 pt-4 sm:px-6">
                    <div className="grid min-h-[260px] grid-cols-[minmax(0,1fr)_auto] items-end gap-3 sm:min-h-[300px]">
                      <div className="self-start pt-2">
                        {attente ? (
                          <Bulle qui={presentation.prenom} pointe="bas-droite" declencheur="attente" className="ml-auto w-fit">
                            <span className="flex gap-1.5 py-1" aria-label="Le patient réfléchit">
                              <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.3s]" />
                              <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.15s]" />
                              <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400" />
                            </span>
                          </Bulle>
                        ) : (
                          <Bulle
                            qui={presentation.prenom}
                            pointe="bas-droite"
                            declencheur={transcript.length}
                            className="max-w-xl"
                          >
                            {derniereReponse || 'Bonjour. Je viens pour mon dos… Je vous écoute, posez-moi vos questions.'}
                          </Bulle>
                        )}
                      </div>
                      <div className="flex h-56 w-32 items-end justify-center sm:h-72 sm:w-44">
                        {acteur ? (
                          <Personnage
                            id={acteur}
                            expression={attente ? 'reflechit' : transcript.length ? 'raconte' : 'douleur'}
                            emotion={attente ? 'question' : 'aucune'}
                            vers="gauche"
                            animation="apparait"
                            declencheur={transcript.length}
                            className="max-h-full w-auto"
                          />
                        ) : (
                          <Initiale prenom={presentation.prenom} grand />
                        )}
                      </div>
                    </div>
                  </Scene>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      void poser()
                    }}
                    className="flex gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm focus-within:border-violet-300"
                  >
                    <MessageCircle className="ml-2 mt-2.5 h-5 w-5 shrink-0 text-violet-400" />
                    <input
                      ref={champ}
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder={restantes > 0 ? `Votre question à ${presentation.prenom}` : 'Plus de questions : examinez ou concluez'}
                      disabled={attente || restantes <= 0}
                      className="min-w-0 flex-1 bg-transparent px-1 py-2.5 text-sm focus:outline-none disabled:text-slate-400"
                    />
                    <button
                      type="submit"
                      disabled={attente || !question.trim() || restantes <= 0}
                      aria-label="Poser la question"
                      className="rounded-xl bg-violet-600 bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 text-white transition-opacity disabled:opacity-40"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>

                  {transcript.length > 0 && (
                    <div className="rounded-2xl border border-slate-200 bg-white">
                      <button
                        type="button"
                        onClick={() => setHistoriqueOuvert((o) => !o)}
                        aria-expanded={historiqueOuvert}
                        className="flex w-full items-center justify-between px-5 py-3 text-sm font-semibold text-slate-700"
                      >
                        Toute la conversation ({questionsPosees} question{questionsPosees > 1 ? 's' : ''})
                        <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${historiqueOuvert ? 'rotate-180' : ''}`} />
                      </button>
                      {historiqueOuvert && (
                        <div className="max-h-[45vh] space-y-2.5 overflow-y-auto border-t border-slate-100 p-4">
                          {transcript.map((tour, index) => (
                            <div key={index} className={`flex items-end gap-2 ${tour.role === 'praticien' ? 'justify-end' : ''}`}>
                              {tour.role === 'patient' && <Vignette acteur={acteur} prenom={presentation.prenom} />}
                              <p
                                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                                  tour.role === 'praticien'
                                    ? 'rounded-br-sm bg-violet-600 text-white'
                                    : 'rounded-bl-sm bg-slate-100 text-slate-800'
                                }`}
                              >
                                {tour.texte}
                              </p>
                              {tour.role === 'praticien' && <Vignette acteur="osteo" prenom="Vous" />}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </section>

                {/* L'examen clinique : chaque test fait est coché, son résultat s'empile. */}
                <section className="space-y-4">
                  <div className="rounded-2xl border border-slate-200 bg-white">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
                      <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <ClipboardList className="h-4 w-4 text-violet-500" />
                        Examen clinique
                      </h2>
                      <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700">
                        {examens.length} fait{examens.length > 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="max-h-[48vh] space-y-4 overflow-y-auto p-4">
                      {EXAM_GROUPS.map((groupe) => (
                        <div key={groupe}>
                          <p className="mb-2 text-[11px] font-semibold uppercase tracking-widest text-slate-400">{groupe}</p>
                          <div className="flex flex-wrap gap-1.5">
                            {EXAMS.filter((e) => e.group === groupe).map((examen) => {
                              const fait = examens.some((e) => e.code === examen.code)
                              const enCours = examenEnCours === examen.code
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
                                  {enCours ? (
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
                    <div className="space-y-2">
                      <h2 className="flex items-center gap-2 px-1 text-sm font-semibold text-slate-700">
                        <ClipboardCheck className="h-4 w-4 text-violet-500" />
                        Vos résultats
                      </h2>
                      {examens.map((examen) => (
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

        {conclusionOuverte && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
            <div className="max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
              <h2 className="text-xl font-bold text-slate-900">Votre conclusion</h2>
              <p className="mt-1 text-sm text-slate-600">
                Choisissez ce que vous faites de {presentation?.prenom || 'ce patient'}, puis écrivez ce que vous feriez
                aujourd’hui.
              </p>

              <div className="mt-5 grid gap-3 md:grid-cols-3">
                {(['urgence', 'orienter', 'traiter'] as const).map((ton) => {
                  const items = conclusions.filter((c) => c.ton === ton)
                  if (!items.length) return null
                  const { titre, icone: Icone, classes, actif } = TONS[ton]
                  return (
                    <div key={ton} className={`rounded-2xl border p-3 ${classes}`}>
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-slate-600">
                        <Icone className="h-4 w-4" />
                        {titre}
                      </p>
                      <div className="space-y-1.5">
                        {items.map((item) => (
                          <button
                            key={item.cle}
                            type="button"
                            onClick={() => {
                              jouer('clic')
                              setChoix(item.cle)
                            }}
                            className={`w-full rounded-xl border bg-white p-2.5 text-left text-sm transition-colors ${
                              choix === item.cle ? actif : 'border-transparent text-slate-700 hover:border-slate-300'
                            }`}
                          >
                            {item.titre}
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>

              <textarea
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
                rows={3}
                placeholder="Ce que vous faites aujourd’hui, ce que vous dites au patient, ce que vous prévoyez"
                className="mt-4 w-full rounded-2xl border border-slate-200 p-3 text-sm focus:border-violet-400 focus:outline-none"
              />

              <div className="mt-4 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setConclusionOuverte(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Continuer l’examen
                </button>
                <button
                  type="button"
                  onClick={conclure}
                  disabled={!choix || attente}
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-600 bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
                >
                  {attente && <Loader2 className="h-4 w-4 animate-spin" />}
                  Valider ma conclusion
                </button>
              </div>
            </div>
          </div>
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

function FichePatient({
  presentation,
  acteur,
  restantes,
  quota,
  examens,
  etape,
  onConclure,
}: {
  presentation: Presentation
  acteur: PersonnageId | null
  restantes: number
  quota: number
  examens: number
  etape: 1 | 2 | 3
  onConclure: (() => void) | null
}) {
  const ratio = quota ? restantes / quota : 0
  return (
    <header className="relative overflow-hidden rounded-3xl bg-slate-950 p-5 text-white shadow-xl sm:p-6">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-60 w-60 rounded-full bg-violet-600/40 blur-3xl" />
      <div className="relative flex flex-wrap items-center gap-5">
        <Vignette acteur={acteur} prenom={presentation.prenom} taille="h-16 w-16 ring-4 ring-white/15" />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-violet-300">
            {(presentation.sexe || '').toLowerCase().startsWith('f') ? 'Votre patiente' : 'Votre patient'}
          </p>
          <h1 className="text-xl font-bold">
            {presentation.prenom}, {presentation.age} ans
          </h1>
          <p className="text-sm text-slate-300">{presentation.profession}</p>
        </div>
        {onConclure && (
          <button
            type="button"
            onClick={onConclure}
            className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-lg transition-transform hover:-translate-y-0.5"
          >
            <ShieldAlert className="h-4 w-4 text-violet-600" />
            Conclure la consultation
          </button>
        )}
      </div>

      <div className="relative mt-4 rounded-2xl bg-white/10 p-4 ring-1 ring-white/10">
        <p className="text-sm">
          <span className="font-semibold text-violet-200">Motif : </span>
          {presentation.motif}
        </p>
        {presentation.contexte && <p className="mt-1 text-sm italic text-slate-300">{presentation.contexte}</p>}
      </div>

      <div className="relative mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <div className="mb-1 flex justify-between text-xs text-slate-300">
            <span>Questions restantes</span>
            <span className="font-semibold tabular-nums text-white">
              {restantes} / {quota}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                ratio > 0.4 ? 'bg-gradient-to-r from-violet-400 to-fuchsia-400' : ratio > 0.15 ? 'bg-amber-400' : 'bg-rose-500'
              }`}
              style={{ width: `${ratio * 100}%` }}
            />
          </div>
        </div>
        <ol className="flex items-center gap-1.5 text-xs font-semibold">
          {['Interroger', `Examiner${examens ? ` (${examens})` : ''}`, 'Conclure'].map((libelle, i) => (
            <li
              key={libelle}
              className={`rounded-full px-2.5 py-1 ${
                i + 1 < etape ? 'bg-emerald-500/20 text-emerald-200' : i + 1 === etape ? 'bg-violet-500 text-white' : 'bg-white/10 text-slate-400'
              }`}
            >
              {i + 1}. {libelle}
            </li>
          ))}
        </ol>
      </div>
    </header>
  )
}

function Accueil({ onStart, loading, duJour }: { onStart: () => void; loading: boolean; duJour: boolean }) {
  const etapes = [
    { icone: MessageCircle, titre: 'Interroger', texte: 'Le patient ne dit que ce qu’on lui demande. Vos questions sont comptées.' },
    { icone: ClipboardList, titre: 'Examiner', texte: 'Choisissez vos tests. Leurs résultats sont fixés : le même test donne toujours le même résultat.' },
    { icone: ShieldAlert, titre: 'Conclure', texte: 'Urgence, réorientation ou prise en charge : corrigée sur l’arbre de décision du parcours.' },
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

function Debriefing({
  verdict,
  acteur,
  prenom,
  questions,
  examens,
  onRejouer,
  chargement,
}: {
  verdict: any
  acteur: PersonnageId | null
  prenom: string
  questions: number
  examens: number
  onRejouer: () => void
  chargement: boolean
}) {
  const juste = Boolean(verdict.juste)
  // Une urgence manquée est l'erreur la plus grave : elle coûte l'étoile de sécurité.
  const danger = !juste && verdict.attendu?.ton === 'urgence'
  const manques = verdict.examensManques?.length || 0
  const etoiles = [
    { gagnee: juste, libelle: 'La bonne conclusion' },
    { gagnee: manques === 0, libelle: 'Aucun examen décisif oublié' },
    { gagnee: !danger, libelle: 'Aucune urgence manquée' },
  ]
  const nbEtoiles = etoiles.filter((e) => e.gagnee).length

  // Des confettis pour une bonne conclusion : le canvas n'existe que dans ce cas.
  const canvas = useRef<HTMLCanvasElement>(null)
  useConfettis(canvas)

  useEffect(() => {
    jouer(juste ? 'fin' : 'faux')
  }, [juste])

  return (
    <div className="space-y-5">
      <div className="relative grid overflow-hidden rounded-3xl border border-slate-200 bg-white md:grid-cols-[280px_minmax(0,1fr)]">
        <Scene decor="cabinet" className="flex min-h-[240px] items-end justify-center rounded-none px-6 pb-0 pt-6">
          {acteur ? (
            <div className="h-56">
              <Personnage
                id={acteur}
                expression={juste ? 'soulage' : 'inquiet'}
                animation={juste ? 'saute' : 'tremble'}
                declencheur="debrief"
                className="max-h-full w-auto"
              />
            </div>
          ) : (
            <Initiale prenom={prenom} grand />
          )}
        </Scene>

        <div className={`p-6 sm:p-8 ${juste ? 'bg-emerald-50/50' : danger ? 'bg-rose-50/60' : 'bg-amber-50/50'}`}>
          <div className="flex items-start gap-3">
            {juste ? (
              <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-emerald-600" />
            ) : (
              <XCircle className={`mt-0.5 h-7 w-7 shrink-0 ${danger ? 'text-rose-600' : 'text-amber-600'}`} />
            )}
            <div>
              <h2 className="text-xl font-bold text-slate-900">{verdict.commentaire}</h2>
              <p className="mt-1.5 text-sm text-slate-700">
                Tableau de {prenom} : <strong>{verdict.tableau}</strong>
              </p>
              <p className="text-sm text-slate-700">
                Conclusion attendue : <strong>{verdict.attendu?.titre || 'non déterminée'}</strong>
                {!juste && verdict.choisi && <> · la vôtre : {verdict.choisi.titre}</>}
              </p>
            </div>
          </div>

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
        {juste && <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />}
      </div>

      {manques > 0 && (
        <div className="rounded-2xl border border-rose-200 bg-white p-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-rose-700">
            <AlertTriangle className="h-4 w-4" />
            Examens décisifs que vous n’avez pas faits
          </h3>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {verdict.examensManques.map((examen: any) => (
              <li key={examen.code} className="rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-800">
                {examen.libelle}
              </li>
            ))}
          </ul>
        </div>
      )}

      {verdict.debrief && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Stethoscope className="h-4 w-4 text-violet-500" />
            Débriefing
          </h3>
          <div className="space-y-3 text-sm text-slate-700">
            {String(verdict.debrief)
              .split('\n')
              .filter((paragraphe) => paragraphe.trim())
              .map((paragraphe, index) => (
                <p key={index}>{paragraphe}</p>
              ))}
          </div>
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

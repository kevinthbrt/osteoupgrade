'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import AuthLayout from '@/components/AuthLayout'
import FreeContentGate from '@/components/FreeContentGate'
import FreeUserBanner from '@/components/FreeUserBanner'
import { supabase } from '@/lib/supabase'
import { fetchProfilePayload } from '@/lib/profile-client'
import { hasOsteoupgrade } from '@/lib/entitlements'
import { imagePersonnage, type PersonnageId } from '@/lib/personnages'
import { imagePlan } from '@/lib/plans'
import CartePartie from '@/components/regions/CartePartie'
import { badgePartie, chargerProgression, type Progression } from '@/lib/progression'
import {
  formatDuration,
  KIND_LABELS,
  sortParts,
  type RegionChapter,
  type RegionModule,
} from '@/lib/region-modules'
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Clock,
  FileText,
  Flame,
  GraduationCap,
  Layers,
  Loader2,
  Lock,
  Medal,
  Play,
  Sparkles,
  Star,
  Stethoscope,
  Target,
} from 'lucide-react'
import AnneauProgression from '@/components/academie/AnneauProgression'
import Loupe from '@/components/academie/Loupe'
import { ZONES } from '@/lib/academie'

/**
 * Le personnage qui illustre chaque partie sur la carte de progression, par
 * parcours : chaque région a ses propres patients et son personnage
 * anatomique.
 */
const VISAGES_PARTIES: Record<string, Record<string, [PersonnageId, string]>> = {
  lombaire: {
  Comprendre: ['colonne', 'neutre'],
  Trier: ['bassin', 'panique'],
  'Interroger et examiner': ['dupont', 'raconte'],
  'Classer pour décider': ['vertebre', 'perplexe'],
  'Répertoire des tableaux cliniques': ['disque', 'neutre'],
  Traiter: ['disque', 'etirement'],
  'Situations particulières': ['dupont', 'neutre'],
  'Déjouer les pièges': ['vertebre', 'stresse'],
  Orienter: ['osteo', 'debout'],
  Intégrer: ['bassin', 'fier'],
  },
  cervical: {
    Comprendre: ['cervicale', 'neutre'],
    Trier: ['vasseur', 'inquiet'],
    'Interroger et examiner': ['benali', 'raconte'],
    'Classer pour décider': ['cervicale', 'perplexe'],
    'Répertoire des tableaux cliniques': ['camille', 'douleur'],
    Traiter: ['roux', 'soulage'],
    'Situations particulières': ['colin', 'neutre'],
    'Déjouer les pièges': ['cervicale', 'inquiet'],
    Orienter: ['osteo', 'debout'],
    Intégrer: ['cervicale', 'fier'],
  },
}

/**
 * La couverture de chaque partie : le plan d’ouverture de son premier
 * chapitre, en fond de l’en-tête. Un parcours sans plans n’a pas de
 * couverture.
 */
const COUVERTURES_PARTIES: Record<string, Record<string, string>> = {
  lombaire: {
  Comprendre: 'ch1-ouverture',
  Trier: 'ch4-ouverture',
  'Interroger et examiner': 'ch8-ouverture',
  'Classer pour décider': 'ch12-ouverture',
  'Répertoire des tableaux cliniques': 'ch15-ouverture',
  Traiter: 'ch25-ouverture',
  'Situations particulières': 'ch30-ouverture',
  'Déjouer les pièges': 'ch35-ouverture',
  Orienter: 'ch38-ouverture',
  Intégrer: 'arbre-ouverture',
  },
  cervical: {
    Comprendre: 'cervical-ch1-ouverture',
    Trier: 'cervical-ch4-ouverture',
  },
}

export default function RegionModulePage() {
  const router = useRouter()
  const params = useParams<{ slug: string }>()
  const slug = params?.slug

  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<any>(null)
  const [module, setModule] = useState<RegionModule | null>(null)
  const [chapters, setChapters] = useState<RegionChapter[]>([])
  const [completed, setCompleted] = useState<Set<string>>(new Set())
  // Sans repère dans le sommaire, un questionnaire posé au milieu de trente-quatre
  // chapitres est introuvable : il faut ouvrir les chapitres un par un pour le
  // trouver, ce qui revient à ne pas l'avoir mis.
  const [avecQuestionnaire, setAvecQuestionnaire] = useState<Set<string>>(new Set())
  const [progression, setProgression] = useState<Progression | null>(null)

  useEffect(() => {
    if (slug) void load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug])

  const load = async () => {
    try {
      const payload = await fetchProfilePayload()
      if (!payload?.user) {
        router.push('/')
        return
      }
      setProfile(payload.profile)

      const { data: moduleRow } = await supabase
        .from('region_modules')
        .select('*')
        .eq('slug', slug)
        .maybeSingle()

      if (!moduleRow) {
        setModule(null)
        return
      }
      setModule(moduleRow as RegionModule)

      const { data: chapterRows } = await supabase
        .from('region_chapters')
        .select('*')
        .eq('module_id', moduleRow.id)
        .order('order_index', { ascending: true })

      const list = (chapterRows || []) as RegionChapter[]
      setChapters(list)

      if (list.length) {
        const { data: liens } = await supabase
          .from('region_chapter_questionnaires')
          .select('chapter_id')
          .in('chapter_id', list.map((c) => c.id))
        setAvecQuestionnaire(new Set((liens || []).map((l: any) => l.chapter_id)))
      }

      const { data: progressRows } = await supabase
        .from('region_chapter_progress')
        .select('chapter_id')
        .eq('user_id', payload.user.id)
      setCompleted(new Set((progressRows || []).map((p: any) => p.chapter_id)))
      setProgression(await chargerProgression(payload.user.id, list).catch(() => null))

    } catch (error) {
      console.error('Erreur de chargement du parcours:', error)
    } finally {
      setLoading(false)
    }
  }

  const grouped = useMemo(() => {
    const byPart = new Map<string, RegionChapter[]>()
    for (const chapter of chapters) {
      const part = chapter.part || 'Chapitres'
      byPart.set(part, [...(byPart.get(part) || []), chapter])
    }
    return sortParts([...byPart.keys()]).map((part) => ({
      part,
      items: byPart.get(part) || [],
    }))
  }, [chapters])

  const unlocked = hasOsteoupgrade(profile)
  const partieCourante = grouped.find(({ items }) => items.some((c) => !completed.has(c.id)))?.part
  const isAdmin = profile?.role === 'admin'
  const nextChapter = chapters.find((c) => !completed.has(c.id)) || chapters[0]
  const totalMinutes = chapters.reduce((sum, c) => sum + (c.estimated_minutes || 0), 0)
  const percent = chapters.length ? Math.round((completed.size / chapters.length) * 100) : 0
  // Le simulateur est l'épreuve finale : il s'ouvre une fois tous les chapitres terminés.
  const restants = chapters.filter((c) => !completed.has(c.id)).length
  const simulateurOuvert = chapters.length > 0 && restants === 0

  if (loading) {
    return (
      <AuthLayout>
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
        </div>
      </AuthLayout>
    )
  }

  if (!module) {
    return (
      <AuthLayout>
        <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <p className="font-medium text-slate-700">Parcours introuvable.</p>
          <Link href="/regions" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700">
            <ArrowLeft className="h-4 w-4" />
            Retour à l’Académie
          </Link>
        </div>
      </AuthLayout>
    )
  }

  const locked = !unlocked && !module.is_free_access
  const zone = ZONES.find((z) => z.slugs.includes(module.slug))
  const badgesParcours = grouped.filter(({ part }) => badgePartie(module.slug, part))
  const badgesGagnes = badgesParcours.filter(({ part }) => progression?.partiesTerminees.has(part)).length
  // Numérotation continue des chapitres sur tout le parcours.
  const numero = new Map(chapters.map((c, i) => [c.id, i + 1]))

  return (
    <AuthLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        {!unlocked && <FreeUserBanner />}

        {/* En-tête : la région sur le patient, la progression, la reprise. */}
        <header className="relative overflow-hidden rounded-3xl bg-slate-950 p-6 text-white shadow-xl sm:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-violet-600/40 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 left-10 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />

          <div className="relative">
            <nav className="flex flex-wrap items-center gap-1.5 text-sm text-slate-400">
              <Link href="/regions" className="inline-flex items-center gap-1.5 font-medium hover:text-white">
                <GraduationCap className="h-4 w-4" />
                Académie
              </Link>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-slate-200">{zone?.nom || module.title}</span>
              {module.status === 'draft' && (
                <span className="ml-2 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-semibold text-amber-200 ring-1 ring-amber-300/30">
                  Brouillon
                </span>
              )}
            </nav>

            {/* Sur téléphone, loupe et anneau côte à côte au-dessus du titre ; sur
                grand écran, le titre passe entre les deux. */}
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-5 sm:flex-nowrap">
              <div className="order-1">
                <Loupe slug={module.slug} />
              </div>
              <div className="order-3 w-full min-w-0 sm:order-2 sm:w-auto sm:flex-1">
                <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{module.title}</h1>
                {module.subtitle && <p className="mt-2 max-w-2xl text-slate-300">{module.subtitle}</p>}
                <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-slate-200">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/10">
                    <BookOpen className="h-3.5 w-3.5 text-violet-300" />
                    {chapters.length} chapitres
                  </span>
                  {totalMinutes > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/10">
                      <Clock className="h-3.5 w-3.5 text-violet-300" />
                      {formatDuration(totalMinutes)}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/10">
                    <Layers className="h-3.5 w-3.5 text-violet-300" />
                    {grouped.length} parties
                  </span>
                </div>
              </div>
              {!locked && (
                <div className="order-2 ml-auto sm:order-3">
                  <AnneauProgression pourcent={percent} fini={restants === 0 && chapters.length > 0} sombre taille="h-28 w-28" />
                </div>
              )}
            </div>

            {!locked && (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {nextChapter && (
                  <Link
                    href={`/regions/${module.slug}/${nextChapter.slug}`}
                    className="inline-flex max-w-full items-center gap-2 rounded-2xl bg-violet-600 bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-900/40 transition-transform hover:-translate-y-0.5"
                  >
                    <Play className="h-4 w-4 shrink-0 fill-current" />
                    <span className="truncate">
                      {completed.size > 0 ? 'Reprendre' : 'Commencer'} : {nextChapter.title}
                    </span>
                  </Link>
                )}
                <Link
                  href={`/regions/${module.slug}/fiches`}
                  className="inline-flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-3 text-sm font-semibold ring-1 ring-white/15 transition hover:bg-white/15"
                >
                  <FileText className="h-4 w-4 text-violet-300" />
                  Fiches mémoire
                </Link>
                {progression && (
                  <>
                    <span className="inline-flex items-center gap-1.5 rounded-2xl bg-white/10 px-4 py-3 text-sm font-semibold ring-1 ring-white/10">
                      <Star className="h-4 w-4 text-amber-300" />
                      {progression.points} points
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-2xl bg-white/10 px-4 py-3 text-sm font-semibold ring-1 ring-white/10">
                      <Flame className="h-4 w-4 text-orange-400" />
                      {progression.serie} jour{progression.serie > 1 ? 's' : ''}
                    </span>
                  </>
                )}
              </div>
            )}
          </div>
        </header>

        {/* Les badges du parcours, un par partie. */}
        {!locked && badgesParcours.length > 0 && (
          <section className="rounded-3xl border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 font-bold text-slate-900">
                <Award className="h-5 w-5 text-violet-600" />
                Badges du parcours
              </h2>
              <span className="rounded-full bg-violet-50 px-3 py-1 text-sm font-semibold text-violet-700">
                {badgesGagnes} sur {badgesParcours.length}
              </span>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-1">
              {badgesParcours.map(({ part }) => {
                const badge = badgePartie(module.slug, part)!
                const gagne = Boolean(progression?.partiesTerminees.has(part))
                return (
                  <div
                    key={part}
                    title={gagne ? badge.description : `Terminez la partie « ${part} » pour le gagner.`}
                    className="flex w-24 shrink-0 flex-col items-center text-center"
                  >
                    <span
                      className={`flex h-14 w-14 items-center justify-center rounded-full ${
                        gagne
                          ? 'bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-md shadow-violet-500/30'
                          : 'bg-slate-100 text-slate-300'
                      }`}
                    >
                      {gagne ? <Medal className="h-7 w-7" /> : <Lock className="h-5 w-5" />}
                    </span>
                    <span className={`mt-2 text-[11px] font-semibold leading-tight ${gagne ? 'text-slate-800' : 'text-slate-400'}`}>
                      {badge.nom}
                    </span>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        <FreeContentGate isLocked={locked}>
          <div className="space-y-6">
            {(module.intro_html || module.objectives?.length > 0) && (
              <APropos module={module} ouvert={completed.size === 0} />
            )}

            {/* Le parcours, partie par partie. */}
            <div className="space-y-4">
              {grouped.map(({ part, items }, indexPartie) => {
                const faits = items.filter((c) => completed.has(c.id)).length
                const etat = faits === items.length ? 'fait' : part === partieCourante ? 'courant' : 'avenir'
                return (
                  <CartePartie
                    key={part}
                    rang={indexPartie + 1}
                    part={part}
                    etat={etat}
                    faits={faits}
                    total={items.length}
                    visage={VISAGES_PARTIES[module.slug]?.[part]}
                    couverture={imagePlan(COUVERTURES_PARTIES[module.slug]?.[part]) ?? undefined}
                    badge={badgePartie(module.slug, part)?.nom}
                  >
                    {items.map((chapter) => {
                      const done = completed.has(chapter.id)
                      const suivant = !done && chapter.id === nextChapter?.id
                      return (
                        <Link
                          key={chapter.id}
                          href={`/regions/${module.slug}/${chapter.slug}`}
                          className={`group relative flex items-start gap-4 rounded-2xl px-3 py-3 transition-colors sm:px-4 ${
                            suivant ? 'bg-violet-50 ring-1 ring-violet-200' : 'hover:bg-slate-50'
                          }`}
                        >
                          <span
                            className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                              done
                                ? 'bg-emerald-500 text-white'
                                : suivant
                                  ? 'bg-violet-600 text-white shadow-lg shadow-violet-500/40'
                                  : 'bg-white text-slate-400 ring-2 ring-slate-200'
                            }`}
                          >
                            {suivant && <span aria-hidden="true" className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-violet-400/40" />}
                            {done ? <Check className="h-4 w-4" /> : suivant ? <Play className="h-3.5 w-3.5 fill-current" /> : numero.get(chapter.id)}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <h3 className={`font-semibold ${done ? 'text-slate-500' : 'text-slate-900'}`}>{chapter.title}</h3>
                              {suivant && (
                                <span className="rounded-full bg-violet-600 px-2 py-0.5 text-[11px] font-semibold text-white">
                                  À suivre
                                </span>
                              )}
                              {chapter.anime && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-fuchsia-100 px-2 py-0.5 text-[11px] font-semibold text-fuchsia-700">
                                  <Sparkles className="h-3 w-3" />
                                  Animé
                                </span>
                              )}
                              {avecQuestionnaire.has(chapter.id) && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700">
                                  <ClipboardList className="h-3 w-3" />
                                  Questionnaire
                                </span>
                              )}
                            </div>
                            {chapter.subtitle && <p className="mt-0.5 text-sm text-slate-500">{chapter.subtitle}</p>}
                            <p className="mt-1 text-xs text-slate-400">
                              {[KIND_LABELS[chapter.kind], chapter.estimated_minutes ? `${chapter.estimated_minutes} min` : null]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          </div>
                          <ChevronRight className="mt-2 h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-violet-500" />
                        </Link>
                      )
                    })}
                  </CartePartie>
                )
              })}

              {/* L'épreuve finale : le simulateur, ouvert une fois le parcours terminé. */}
              {chapters.length > 0 && (
                <section
                  className={`relative overflow-hidden rounded-3xl p-6 ${
                    simulateurOuvert ? 'bg-slate-950 text-white' : 'border-2 border-dashed border-slate-300 bg-slate-50'
                  }`}
                >
                  {simulateurOuvert && (
                    <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-violet-600/40 blur-3xl" />
                  )}
                  <div className="relative flex flex-wrap items-center gap-4">
                    <span
                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${
                        simulateurOuvert ? 'bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white' : 'bg-white text-slate-400 shadow-sm'
                      }`}
                    >
                      {simulateurOuvert ? <Stethoscope className="h-7 w-7" /> : <Lock className="h-6 w-6" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={`text-xs font-semibold uppercase tracking-widest ${simulateurOuvert ? 'text-violet-300' : 'text-slate-500'}`}>
                        Épreuve finale
                      </p>
                      <p className={`text-lg font-bold ${simulateurOuvert ? 'text-white' : 'text-slate-700'}`}>Simulateur de consultation</p>
                      <p className={`mt-0.5 text-sm ${simulateurOuvert ? 'text-slate-300' : 'text-slate-500'}`}>
                        {simulateurOuvert
                          ? 'Un patient tiré au sort, votre anamnèse, vos examens, votre conclusion sur les quatre axes, corrigée axe par axe.'
                          : `Vos premiers patients vous attendent à la fin du parcours. Encore ${restants} chapitre${restants > 1 ? 's' : ''} à terminer.`}
                      </p>
                      {!simulateurOuvert && (
                        <div className="mt-3 h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-slate-200">
                          <div className="h-full rounded-full bg-violet-500" style={{ width: `${percent}%` }} />
                        </div>
                      )}
                    </div>
                    {simulateurOuvert ? (
                      <Link
                        href={`/regions/${module.slug}/simulateur`}
                        className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition-transform hover:-translate-y-0.5"
                      >
                        Recevoir un patient
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    ) : (
                      isAdmin && (
                        <Link
                          href={`/regions/${module.slug}/simulateur`}
                          className="text-xs font-medium text-slate-500 underline hover:text-slate-700"
                        >
                          Ouvrir quand même (administrateur)
                        </Link>
                      )
                    )}
                  </div>
                </section>
              )}
            </div>
          </div>
        </FreeContentGate>
      </div>
    </AuthLayout>
  )
}

/** Présentation du parcours : objectifs et prérequis, repliable. */
function APropos({ module, ouvert: ouvertAuDepart }: { module: RegionModule; ouvert: boolean }) {
  const [ouvert, setOuvert] = useState(ouvertAuDepart)
  return (
    <section className="rounded-3xl border border-slate-200 bg-white">
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        className="flex w-full items-center justify-between gap-3 p-5 text-left"
      >
        <span className="flex items-center gap-2 font-bold text-slate-900">
          <Target className="h-5 w-5 text-violet-600" />
          À propos du parcours
        </span>
        <ChevronDown className={`h-5 w-5 text-slate-400 transition-transform ${ouvert ? 'rotate-180' : ''}`} />
      </button>
      {ouvert && (
        <div className="border-t border-slate-100 p-5 pt-4">
          {module.intro_html && (
            <div className="region-html text-slate-700" dangerouslySetInnerHTML={{ __html: module.intro_html }} />
          )}
          {module.objectives?.length > 0 && (
            <div className="mt-5">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500">À la fin de ce parcours</h3>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {module.objectives.map((objectif, index) => (
                  <li key={index} className="flex gap-2.5 rounded-xl bg-violet-50/60 p-3 text-sm text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-violet-500" />
                    {objectif}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {module.prerequisites && (
            <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
              <span className="font-semibold text-slate-800">Prérequis :</span> {module.prerequisites}
            </p>
          )}
        </div>
      )}
    </section>
  )
}

'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import AuthLayout from '@/components/AuthLayout'
import FreeUserBanner from '@/components/FreeUserBanner'
import CarteCorps from '@/components/academie/CarteCorps'
import { fetchProfilePayload } from '@/lib/profile-client'
import { hasOsteoupgrade } from '@/lib/entitlements'
import {
  ZONES,
  chargerAcademie,
  parcoursDeZone,
  type Academie,
  type Trophee,
  type ZoneId,
} from '@/lib/academie'
import { BADGES_PARTIES } from '@/lib/progression'
import {
  ArrowRight,
  Award,
  BookOpen,
  Clock,
  Flame,
  GraduationCap,
  Loader2,
  Lock,
  Medal,
  Sparkles,
  Star,
  Trophy,
} from 'lucide-react'

export default function AcademiePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<any>(null)
  const [academie, setAcademie] = useState<Academie | null>(null)
  const [choisie, setChoisie] = useState<ZoneId | null>(null)

  useEffect(() => {
    void (async () => {
      try {
        const payload = await fetchProfilePayload()
        if (!payload?.user) {
          router.push('/')
          return
        }
        setProfile(payload.profile)
        const donnees = await chargerAcademie(payload.user.id)
        setAcademie(donnees)
        // On ouvre sur la région en cours, sinon la première disponible.
        const enCours = ZONES.find((z) => {
          const p = parcoursDeZone(z, donnees.parcours)
          return p && p.termines > 0 && p.termines < p.chapitres
        })
        const disponible = ZONES.find((z) => parcoursDeZone(z, donnees.parcours))
        setChoisie((enCours || disponible || ZONES[0]).id)
      } catch (error) {
        console.error('Erreur de chargement de l’Académie:', error)
      } finally {
        setLoading(false)
      }
    })()
  }, [router])

  const unlocked = hasOsteoupgrade(profile)

  const regionsOuvertes = useMemo(
    () => (academie ? ZONES.filter((z) => parcoursDeZone(z, academie.parcours)).length : 0),
    [academie]
  )

  if (loading || !academie) {
    return (
      <AuthLayout>
        <div className="flex h-64 items-center justify-center">
          {loading ? (
            <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
          ) : (
            <p className="text-slate-500">L’Académie n’a pas pu être chargée.</p>
          )}
        </div>
      </AuthLayout>
    )
  }

  const zone = ZONES.find((z) => z.id === choisie) || ZONES[0]
  const parcours = parcoursDeZone(zone, academie.parcours)
  const tropheesGagnes = academie.trophees.filter((t) => t.gagne).length

  return (
    <AuthLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        {!unlocked && <FreeUserBanner />}

        {/* En-tête */}
        <header className="relative overflow-hidden rounded-3xl bg-slate-950 p-6 text-white shadow-xl sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-600/40 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl"
          />
          <div className="relative">
            <div className="flex items-center gap-2 text-violet-300">
              <GraduationCap className="h-5 w-5" />
              <span className="text-sm font-semibold uppercase tracking-widest">Académie</span>
            </div>
            <h1 className="mt-3 max-w-2xl text-3xl font-bold leading-tight sm:text-4xl">
              Explorez le corps, une région à la fois
            </h1>
            <p className="mt-3 max-w-2xl text-slate-300">
              Choisissez une région sur le patient. Chaque parcours vous apprend à trier, reconnaître le
              tableau clinique, traiter avec des preuves et savoir quand passer la main.
            </p>

            <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat icone={<BookOpen className="h-4 w-4" />} valeur={academie.chapitresTermines} libelle="chapitres terminés" />
              <Stat icone={<Star className="h-4 w-4" />} valeur={academie.points} libelle="points" />
              <Stat
                icone={<Flame className="h-4 w-4" />}
                valeur={academie.serie}
                libelle={`jour${academie.serie > 1 ? 's' : ''} d’affilée`}
              />
              <Stat
                icone={<Trophy className="h-4 w-4" />}
                valeur={`${tropheesGagnes}/${academie.trophees.length}`}
                libelle="trophées"
              />
            </dl>
          </div>
        </header>

        {/* Carte du corps et région choisie */}
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-b from-violet-50 via-white to-fuchsia-50 p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-300/30 blur-3xl"
            />
            <div className="relative mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-violet-700">
              <span>Choisissez une région</span>
              <span>
                {regionsOuvertes} ouverte{regionsOuvertes > 1 ? 's' : ''} sur {ZONES.length}
              </span>
            </div>
            <CarteCorps parcours={academie.parcours} choisie={zone.id} onChoisir={setChoisie} />
            {/* Accès direct sans viser un repère, utile au clavier et sur petit écran. */}
            <div className="relative mt-4 flex flex-wrap justify-center gap-1.5">
              {ZONES.map((z) => {
                const dispo = Boolean(parcoursDeZone(z, academie.parcours))
                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => setChoisie(z.id)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      z.id === zone.id
                        ? 'bg-violet-600 text-white'
                        : dispo
                          ? 'bg-white text-violet-700 ring-1 ring-violet-200 hover:bg-violet-50'
                          : 'bg-white/60 text-slate-400 ring-1 ring-slate-200 hover:text-slate-600'
                    }`}
                  >
                    {z.nom}
                  </button>
                )
              })}
            </div>
          </div>

          <PanneauRegion
            key={zone.id}
            nom={zone.nom}
            parcours={parcours}
            verrouille={Boolean(parcours && !unlocked && !parcours.is_free_access)}
          />
        </section>

        {/* Trophées */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <Trophy className="h-5 w-5 text-amber-500" />
                Vos trophées
              </h2>
              <p className="text-sm text-slate-500">
                Record de série : {academie.meilleureSerie} jour{academie.meilleureSerie > 1 ? 's' : ''}.
              </p>
            </div>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">
              {tropheesGagnes} sur {academie.trophees.length}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {academie.trophees.map((t) => (
              <CarteTrophee key={t.id} trophee={t} />
            ))}
          </div>
        </section>
      </div>
    </AuthLayout>
  )
}

function Stat({ icone, valeur, libelle }: { icone: React.ReactNode; valeur: number | string; libelle: string }) {
  return (
    <div className="rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-white/10 backdrop-blur">
      <dd className="flex items-center gap-2 text-2xl font-bold tabular-nums">
        <span className="text-violet-300">{icone}</span>
        {valeur}
      </dd>
      <dt className="text-xs text-slate-300">{libelle}</dt>
    </div>
  )
}

function PanneauRegion({
  nom,
  parcours,
  verrouille,
}: {
  nom: string
  parcours: ReturnType<typeof parcoursDeZone>
  verrouille: boolean
}) {
  if (!parcours) {
    return (
      <aside className="academie-panneau flex flex-col justify-center rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm">
          <Lock className="h-6 w-6" />
        </span>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">{nom}</p>
        <h2 className="mt-1 text-xl font-bold text-slate-800">Bientôt à l’Académie</h2>
        <p className="mt-2 text-sm text-slate-500">
          Ce parcours est en préparation. Les régions s’ouvrent une à une, au fil de leur relecture.
        </p>
      </aside>
    )
  }

  const pourcent = parcours.chapitres ? Math.round((parcours.termines / parcours.chapitres) * 100) : 0
  const fini = parcours.chapitres > 0 && parcours.termines === parcours.chapitres
  const badges = parcours.parties.filter((p) => BADGES_PARTIES[p])

  return (
    <aside className="academie-panneau flex flex-col rounded-3xl border border-violet-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-violet-600">{nom}</p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900">{parcours.title}</h2>
        </div>
        {parcours.status === 'draft' && (
          <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">
            Brouillon
          </span>
        )}
      </div>
      {parcours.subtitle && <p className="mt-2 text-sm text-slate-600">{parcours.subtitle}</p>}

      <div className="mt-5 flex items-center gap-4">
        <GrandAnneau pourcent={pourcent} fini={fini} />
        <div className="space-y-1 text-sm text-slate-600">
          <p className="flex items-center gap-1.5">
            <BookOpen className="h-4 w-4 text-violet-500" />
            {parcours.termines} / {parcours.chapitres} chapitres
          </p>
          {parcours.estimated_hours && (
            <p className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-violet-500" />
              {Number(parcours.estimated_hours)} h de formation
            </p>
          )}
          <p className="flex items-center gap-1.5">
            <Award className="h-4 w-4 text-violet-500" />
            {parcours.partiesFaites.filter((p) => BADGES_PARTIES[p]).length} / {badges.length} badges
          </p>
        </div>
      </div>

      {badges.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-1.5">
          {badges.map((p) => {
            const gagne = parcours.partiesFaites.includes(p)
            return (
              <span
                key={p}
                title={gagne ? BADGES_PARTIES[p].description : `Terminez la partie « ${p} »`}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  gagne ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-400'
                }`}
              >
                {gagne ? <Award className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                {BADGES_PARTIES[p].nom}
              </span>
            )
          })}
        </div>
      )}

      <div className="mt-auto pt-6">
        <Link
          href={verrouille ? '/settings/subscription' : `/regions/${parcours.slug}`}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition-transform hover:-translate-y-0.5"
        >
          {verrouille ? (
            <>
              <Sparkles className="h-4 w-4" />
              Débloquer la région
            </>
          ) : (
            <>
              {fini ? 'Revoir la région' : parcours.termines > 0 ? 'Reprendre l’exploration' : 'Explorer la région'}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Link>
      </div>
    </aside>
  )
}

function GrandAnneau({ pourcent, fini }: { pourcent: number; fini: boolean }) {
  const r = 34
  const tour = 2 * Math.PI * r
  return (
    <div className="relative h-24 w-24 shrink-0">
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="40" cy="40" r={r} fill="none" stroke="#ede9fe" strokeWidth="8" />
        <circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke={fini ? '#10b981' : 'url(#anneau-violet)'}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={tour}
          strokeDashoffset={tour * (1 - pourcent / 100)}
          className="transition-[stroke-dashoffset] duration-1000"
        />
        <defs>
          <linearGradient id="anneau-violet" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="100%" stopColor="#d946ef" />
          </linearGradient>
        </defs>
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <b className="text-xl tabular-nums text-slate-900">{pourcent} %</b>
        <span className="text-[10px] uppercase tracking-wide text-slate-500">exploré</span>
      </span>
    </div>
  )
}

const STYLES_TROPHEES: Record<Trophee['famille'], { icone: typeof Trophy; couleur: string }> = {
  debut: { icone: Star, couleur: 'from-sky-400 to-indigo-500' },
  serie: { icone: Flame, couleur: 'from-orange-400 to-rose-500' },
  partie: { icone: Medal, couleur: 'from-violet-500 to-fuchsia-500' },
  region: { icone: Trophy, couleur: 'from-amber-300 to-amber-500' },
}

function CarteTrophee({ trophee }: { trophee: Trophee }) {
  const { icone: Icone, couleur } = STYLES_TROPHEES[trophee.famille]
  return (
    <div
      title={trophee.description}
      className={`flex flex-col items-center rounded-2xl border p-4 text-center transition-transform ${
        trophee.gagne ? 'border-slate-200 bg-white hover:-translate-y-0.5' : 'border-slate-100 bg-slate-50'
      }`}
    >
      <span
        className={`flex h-12 w-12 items-center justify-center rounded-full ${
          trophee.gagne ? `bg-gradient-to-br ${couleur} text-white shadow-md` : 'bg-slate-200 text-slate-400'
        }`}
      >
        {trophee.gagne ? <Icone className="h-6 w-6" /> : <Lock className="h-5 w-5" />}
      </span>
      <p className={`mt-2 text-sm font-semibold leading-tight ${trophee.gagne ? 'text-slate-900' : 'text-slate-500'}`}>
        {trophee.nom}
      </p>
      <p className="mt-1 text-[11px] leading-snug text-slate-500">{trophee.description}</p>
    </div>
  )
}

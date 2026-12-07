'use client'

import { imagePersonnage } from '@/lib/personnages'
import Revisions from '@/components/regions/Revisions'
import { useEffect, useState, type ComponentType } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import AuthLayout from '@/components/AuthLayout'
import MyOsteoFlowUpsellModal from '@/components/MyOsteoFlowUpsellModal'
import UpsellBundleCard from '@/components/UpsellBundleCard'
import { BanniereNoel } from '@/components/noel/Noel'
import {
  Stethoscope,
  GraduationCap,
  BookOpen,
  FileText,
  Clipboard,
  Map,
  Calendar,
  Search,
  Trophy,
  Flame,
  Award,
  ArrowRight,
  Loader2,
  Zap,
  Dumbbell,
  LogIn,
  Crown,
  Gift,
  Copy,
  Check,
  Users,
  Wallet,
  Lock,
  Laptop,
  Download,
  Star,
  Brain
} from 'lucide-react'
import { planOf, hasOsteoflow, hasOsteoupgrade } from '@/lib/entitlements'
import { OFFERS, formatAmount, offerOf, BUNDLE_SAVING, billedPriceFor, upgradeSupplementFor } from '@/lib/offers'
import { BLACK_FRIDAY_PERCENT, BLACK_FRIDAY_END_LABEL, BLACK_FRIDAY_FROM_AMOUNT, blackFridayFirstYearAmount, canSwitchToBlackFridayAnnual } from '@/lib/black-friday'
import { useBlackFridayActive } from '@/lib/use-black-friday'

export default function Dashboard() {
  const router = useRouter()
  const [profile, setProfile] = useState<any>(null)
  const blackFriday = useBlackFridayActive()
  const adherentBlackFriday = blackFriday && canSwitchToBlackFridayAnnual(profile ? { ...profile, plan: planOf(profile) } : null)
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [badges, setBadges] = useState<{ id: string; name: string; icon: string | null; description?: string | null }[]>([])
  const [referralData, setReferralData] = useState<{ code: string | null; referrals_count: number; available_earnings: number } | null>(null)
  const [codeCopied, setCodeCopied] = useState(false)
  const [parcoursPublies, setParcoursPublies] = useState(0)
  // Le parcours dont le simulateur est ouvert (le premier terminé), et combien
  // de ses patients restent à découvrir.
  const [parcoursSimulateur, setParcoursSimulateur] = useState<{ slug: string; title: string; is_free_access: boolean } | null>(null)
  const [patients, setPatients] = useState<{ total: number; vus: number } | null>(null)
  const [stats, setStats] = useState({
    level: 1, totalXp: 0, currentStreak: 0, unlockedAchievements: 0,
    weekLogins: 0, weekElearning: 0, weekPractice: 0, weekTesting: 0,
    elearningProgress: 0, practiceProgress: 0, testingProgress: 0,
    totalLogins: 0, totalElearningCompleted: 0, totalPracticeViewed: 0, totalTestingViewed: 0
  })

  const badgeIconMap: Record<string, ComponentType<{ className?: string }>> = {
    GraduationCap, Zap, Calendar, Dumbbell, Flame, LogIn, Brain
  }

  useEffect(() => { loadDashboardData(); trackDailyLogin() }, [])

  const trackDailyLogin = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) await supabase.rpc('record_user_login', { p_user_id: user.id })
    } catch (e) { console.error(e) }
  }

  const loadDashboardData = async () => {
    try {
      const response = await fetch('/api/profile', { cache: 'no-store' })
      if (!response.ok) { setProfile({ role: 'free', full_name: 'Invité' }); setLoading(false); return }
      const { user, profile: profileData } = await response.json()
      if (profileData) setProfile(profileData)

      const { count: parcours } = await supabase
        .from('region_modules')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'published')
      setParcoursPublies(parcours || 0)

      // La RLS ne laisse voir les brouillons qu'aux administrateurs : un
      // abonné ne reçoit ici que des parcours publiés. Le simulateur étant
      // l'épreuve finale d'un parcours, la carte d'entraînement propose celui
      // du premier parcours entièrement terminé (n'importe lequel pour un
      // administrateur).
      const { data: parcoursVisibles } = await supabase
        .from('region_modules')
        .select('id, slug, title, is_free_access')
        .neq('status', 'archived')
        .order('order_index', { ascending: true })
      const modules = parcoursVisibles || []
      let retenu = profileData?.role === 'admin' ? modules[0] : undefined
      if (!retenu && modules.length) {
        const { data: chapitres } = await supabase
          .from('region_chapters')
          .select('id, module_id')
          .in('module_id', modules.map((m: any) => m.id))
        const { data: faits } = await supabase
          .from('region_chapter_progress')
          .select('chapter_id')
          .eq('user_id', user.id)
        const termines = new Set((faits || []).map((f: any) => f.chapter_id))
        retenu = modules.find((m: any) => {
          const siens = (chapitres || []).filter((c: any) => c.module_id === m.id)
          return siens.length > 0 && siens.every((c: any) => termines.has(c.id))
        })
      }
      setParcoursSimulateur(retenu ? { slug: retenu.slug, title: retenu.title, is_free_access: retenu.is_free_access } : null)
      if (retenu) {
        fetch(`/api/regions/simulateur?module=${encodeURIComponent(retenu.slug)}`, { cache: 'no-store' })
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => d && typeof d.total === 'number' && setPatients({ total: d.total, vus: d.vus }))
          .catch(() => {})
      }

      const { data: gs } = await supabase.from('user_gamification_stats').select('*').eq('user_id', user.id).single()
      if (gs) {
        const { count: achievementsCount } = await supabase.from('user_achievements').select('*', { count: 'exact', head: true }).eq('user_id', user.id)
        setStats({
          level: gs.level || 1, totalXp: gs.total_xp || 0, currentStreak: gs.current_streak || 0,
          unlockedAchievements: achievementsCount || 0, weekLogins: gs.week_logins || 0,
          weekElearning: gs.week_elearning || 0, weekPractice: gs.week_practice || 0,
          weekTesting: gs.week_testing || 0, elearningProgress: gs.elearning_progress || 0,
          practiceProgress: gs.practice_progress || 0, testingProgress: gs.testing_progress || 0,
          totalLogins: gs.total_logins || 0, totalElearningCompleted: gs.total_elearning_completed || 0,
          totalPracticeViewed: gs.total_practice_viewed || 0, totalTestingViewed: gs.total_testing_viewed || 0
        })
      }

      const { data: achievements } = await supabase
        .from('user_achievements').select('achievement:achievements(id, name, icon, description)')
        .eq('user_id', user.id).order('unlocked_at', { ascending: false }).limit(6)
      if (achievements) {
        setBadges(achievements.map((item: any) =>
          Array.isArray(item.achievement) ? item.achievement[0] ?? null : item.achievement
        ).filter(Boolean))
      }

      if (planOf(profileData) !== 'free' && !profileData?.is_founding_member) {
        try {
          const [codeRes, earningsRes] = await Promise.all([fetch('/api/referrals/my-code'), fetch('/api/referrals/earnings')])
          const referralCode = codeRes.ok ? (await codeRes.json()).referralCode : null
          const earningsData = earningsRes.ok ? await earningsRes.json() : null
          setReferralData({ code: referralCode, referrals_count: earningsData?.transactions?.length || 0, available_earnings: earningsData?.summary?.available_amount || 0 })
        } catch (e) { console.error(e) }
      }
    } catch (e) { console.error(e) } finally { setLoading(false) }
  }

  const copyReferralCode = () => {
    if (referralData?.code) {
      navigator.clipboard.writeText(referralData.code)
      setCodeCopied(true)
      setTimeout(() => setCodeCopied(false), 2000)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) router.push(`/search?q=${encodeURIComponent(searchQuery)}`)
  }

  const modules = [
    { id: 'cours', title: 'Cours', description: 'Cours interactifs et formations structurées', icon: BookOpen, href: '/elearning/cours', count: 'Formation continue', gradient: 'from-blue-500 to-cyan-500', emoji: '📚' },
    { id: 'pratique', title: 'Pratique', description: 'Techniques ostéopathiques en vidéo, par région anatomique', icon: Stethoscope, href: '/pratique', count: '150+ vidéos', gradient: 'from-pink-500 to-rose-600', emoji: '🩺' },
    { id: 'revue', title: 'Revue de littérature', description: 'Articles et études scientifiques commentés', icon: FileText, href: '/elearning/revue-litterature', count: 'Recherche', gradient: 'from-violet-500 to-purple-600', emoji: '📖' },
    { id: 'tests', title: 'Tests orthopédiques', description: 'Référentiel complet des tests cliniques', icon: Clipboard, href: '/tests', count: 'Référentiel', gradient: 'from-orange-500 to-red-500', emoji: '🔬' },
    { id: 'topographie', title: 'Topographie', description: 'Atlas anatomique interactif', icon: Map, href: '/topographie', count: 'Atlas', gradient: 'from-teal-500 to-green-600', emoji: '🗺️' },
    { id: 'parrainage', title: 'Parrainage', description: 'Parrainez vos collègues : 1 mois offert pour vous deux', icon: Gift, href: '/parrainage', count: '1 mois offert', gradient: 'from-amber-400 to-yellow-500', emoji: '🎁' },
  ]

  // Même règle que la navigation : la carte n'apparaît qu'une fois un parcours
  // publié, sinon elle mènerait les abonnés vers une page vide. Un
  // administrateur la voit toujours, pour relire ses brouillons.
  if (parcoursPublies > 0 || profile?.role === 'admin') {
    modules.splice(3, 0, {
      id: 'regions',
      title: 'Académie',
      description: 'Explorez le corps région par région : diagnostiquer, traiter, réorienter',
      icon: GraduationCap,
      href: '/regions',
      count: parcoursPublies > 1 ? `${parcoursPublies} parcours` : 'Nouveau',
      gradient: 'from-sky-500 to-indigo-600',
      emoji: '🎓',
    })
  }

  const xpToNextLevel = 500
  const xpProgress = Math.min((stats.totalXp % xpToNextLevel) / xpToNextLevel * 100, 100)

  const weekProgress = [
    { label: 'Cours', value: stats.weekElearning, max: 7, color: 'from-blue-500 to-cyan-500', icon: BookOpen },
    { label: 'Pratique', value: stats.weekPractice, max: 7, color: 'from-pink-500 to-rose-500', icon: Stethoscope },
    { label: 'Tests', value: stats.weekTesting, max: 7, color: 'from-violet-500 to-indigo-500', icon: Zap },
  ]

  const badgeColors = [
    'from-sky-400 to-blue-500',
    'from-emerald-400 to-teal-500',
    'from-violet-400 to-purple-500',
    'from-amber-400 to-orange-500',
    'from-rose-400 to-pink-500',
    'from-cyan-400 to-sky-500',
  ]

  if (loading) return (
    <AuthLayout>
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-10 w-10 text-blue-500 animate-spin" />
      </div>
    </AuthLayout>
  )

  return (
    <AuthLayout>
      <MyOsteoFlowUpsellModal role={profile?.role} trialUsed={!!profile?.trial_used_at || !!profile?.is_founding_member} />
      <UpsellBundleCard profile={profile} />
      <div className="min-h-screen -m-6 md:-m-8">

        {/* Header */}
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 px-6 md:px-10 pt-8 pb-6">
          <div className="absolute top-0 left-0 w-80 h-80 bg-blue-500/25 rounded-full blur-3xl animate-pulse -translate-x-1/2 -translate-y-1/2" style={{ animationDuration: '4s' }} />
          <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-cyan-400/20 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '6s', animationDelay: '1s' }} />
          <div className="absolute top-0 right-1/4 w-56 h-56 bg-indigo-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '5s', animationDelay: '2s' }} />
          <div className="absolute bottom-0 right-0 w-72 h-72 bg-sky-400/20 rounded-full blur-3xl animate-pulse translate-x-1/3 translate-y-1/3" style={{ animationDuration: '7s', animationDelay: '0.5s' }} />
          <div className="absolute top-1/3 right-1/3 w-48 h-48 bg-blue-300/15 rounded-full blur-2xl animate-pulse" style={{ animationDuration: '3.5s', animationDelay: '1.5s' }} />
          {profile?.is_founding_member && (
            <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-amber-400/20 rounded-full blur-3xl animate-pulse -translate-x-1/2 -translate-y-1/2 pointer-events-none" style={{ animationDuration: '5s', animationDelay: '0.5s' }} />
          )}
          <div className="relative">
            <BanniereNoel
              className="mb-6"
              voeux="Toute l’équipe OsteoUpgrade vous souhaite de belles fêtes de fin d’année."
            />
            <div className="bg-white/[0.09] backdrop-blur-xl border border-white/20 ring-1 ring-inset ring-white/15 rounded-3xl p-6 md:p-8 shadow-[0_12px_40px_rgba(0,8,30,0.65),inset_0_1px_0_rgba(255,255,255,0.12)]">

              {/* Founding Member Banner */}
              {profile?.is_founding_member && (
                <div className="mb-6 relative group">
                  <div className="absolute -inset-[1px] bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500 rounded-2xl opacity-50 blur-[3px] animate-pulse" style={{ animationDuration: '3s' }} />
                  <div className="relative flex items-center gap-4 px-5 py-4 rounded-2xl bg-gradient-to-r from-amber-950/75 via-yellow-900/60 to-amber-950/75 backdrop-blur-sm border border-amber-400/25">
                    <div className="shrink-0 relative">
                      <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shadow-[0_0_24px_rgba(251,191,36,0.55)]">
                        <Star className="h-5 w-5 text-amber-950 fill-amber-950" />
                      </div>
                      <div className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-yellow-300 flex items-center justify-center border border-amber-950/20">
                        <span className="text-[8px] font-black text-amber-900">β</span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-amber-400/80 text-[10px] font-bold uppercase tracking-[0.18em] mb-0.5">Distinction exclusive</p>
                      <p className="text-amber-100 font-bold text-base leading-tight">Membre Fondateur</p>
                      <p className="text-amber-300/55 text-xs mt-0.5">Bêta testeur · Merci d&apos;avoir été là dès le début ✨</p>
                    </div>
                    <div className="shrink-0 text-amber-500/20 font-black text-5xl leading-none select-none tracking-tighter">β</div>
                  </div>
                </div>
              )}

              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5 mb-6">
                <div>
                  <p className="text-sky-300 text-sm font-medium mb-1 tracking-wide">Bienvenue 👋</p>
                  <h1 className="text-3xl md:text-4xl font-bold tracking-tight bg-gradient-to-r from-white via-sky-100 to-blue-200 bg-clip-text text-transparent">
                    {profile?.full_name || 'Docteur'}
                  </h1>
                  <p className="text-blue-300/70 text-sm mt-1.5">Continuez votre progression.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="flex items-center gap-2 bg-yellow-400/15 backdrop-blur-sm border border-yellow-300/25 rounded-full px-4 py-2 shadow-sm">
                    <Trophy className="h-4 w-4 text-yellow-400" />
                    <span className="text-white text-sm font-semibold">Niv. {stats.level}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-orange-400/15 backdrop-blur-sm border border-orange-300/25 rounded-full px-4 py-2 shadow-sm">
                    <Flame className="h-4 w-4 text-orange-400" />
                    <span className="text-white text-sm font-semibold">{stats.currentStreak} jours</span>
                  </div>
                  <div className="flex items-center gap-2 bg-sky-400/15 backdrop-blur-sm border border-sky-300/25 rounded-full px-4 py-2 shadow-sm">
                    <Zap className="h-4 w-4 text-sky-300" />
                    <span className="text-white text-sm font-semibold">{stats.totalXp} XP</span>
                  </div>
                </div>
              </div>
              <form onSubmit={handleSearch} className="relative max-w-xl mb-5">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-blue-300/60" />
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Rechercher un cours, technique, test..." className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 text-white placeholder-blue-300/50 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400/60 focus:bg-white/18 transition-all" />
              </form>
              <div className="flex items-center gap-3 max-w-xl">
                <span className="text-xs text-blue-300/60 flex-shrink-0 font-medium">XP</span>
                <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-blue-400 via-sky-400 to-cyan-400 transition-all duration-700 shadow-[0_0_8px_rgba(56,189,248,0.6)]" style={{ width: `${xpProgress}%` }} />
                </div>
                <span className="text-xs text-blue-300/60 flex-shrink-0">{stats.totalXp % xpToNextLevel}/{xpToNextLevel}</span>
              </div>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-sky-400/40 to-transparent" />
          <div className="absolute bottom-0 left-1/4 right-1/4 h-px bg-gradient-to-r from-transparent via-blue-300/50 to-transparent blur-sm" />
        </div>

        {/* Body */}
        <div className="relative overflow-hidden bg-gradient-to-br from-blue-100/90 via-sky-50 to-indigo-50/80 px-6 md:px-10 pt-8 pb-10 space-y-8">
          <div className="pointer-events-none absolute top-0 left-1/4 w-96 h-96 bg-blue-400/45 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '6s' }} />
          <div className="pointer-events-none absolute top-1/3 right-0 w-80 h-80 bg-sky-400/40 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '8s', animationDelay: '2s' }} />
          <div className="pointer-events-none absolute bottom-0 left-0 w-72 h-72 bg-indigo-400/35 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '7s', animationDelay: '1s' }} />
          <div className="pointer-events-none absolute top-1/2 right-1/3 w-64 h-64 bg-cyan-300/30 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '5s', animationDelay: '3s' }} />
          <div className="pointer-events-none absolute bottom-1/3 left-1/2 w-56 h-56 bg-blue-300/25 rounded-full blur-2xl animate-pulse" style={{ animationDuration: '9s', animationDelay: '0.5s' }} />

          {/* Révisions espacées des points clés des chapitres terminés. */}
          <Revisions userId={profile?.id ?? null} />

          {/* Entraînement au simulateur : une invitation à pratiquer, avec les
              patients qui restent à découvrir. */}
          {parcoursSimulateur && (hasOsteoupgrade(profile) || profile?.role === 'admin' || parcoursSimulateur.is_free_access) && (
            <div className="relative overflow-hidden rounded-2xl border border-violet-200 bg-gradient-to-r from-violet-50 via-white to-violet-50 p-5 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imagePersonnage('dupont', 'douleur')} alt="" className="h-28 w-auto self-center perso-repos" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-violet-600">Entraînez-vous</p>
                  <p className="mt-1 font-bold text-slate-900">
                    {patients && patients.total > 0
                      ? patients.vus < patients.total
                        ? `${patients.total - patients.vus} patient${patients.total - patients.vus > 1 ? 's' : ''} que vous n’avez pas encore reçu${patients.total - patients.vus > 1 ? 's' : ''}`
                        : `Vous avez reçu les ${patients.total} patients du parcours`
                      : 'Un patient vous attend en consultation.'}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-600">
                    Simulateur {parcoursSimulateur.title.toLowerCase().startsWith('région') ? `du parcours ${parcoursSimulateur.title.toLowerCase()}` : `du parcours « ${parcoursSimulateur.title} »`} :{' '}
                    {patients && patients.total > 0 && patients.vus >= patients.total
                      ? 'refaites une consultation pour ancrer les bons réflexes.'
                      : 'menez l’anamnèse, choisissez vos examens, concluez sur les quatre axes.'}
                  </p>
                  {patients && patients.total > 0 && (
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-1.5 w-full max-w-[220px] overflow-hidden rounded-full bg-violet-100">
                        <div
                          className="h-full rounded-full bg-violet-500"
                          style={{ width: `${Math.round((Math.min(patients.vus, patients.total) / patients.total) * 100)}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold tabular-nums text-violet-700">
                        {Math.min(patients.vus, patients.total)}/{patients.total}
                      </span>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => router.push(`/regions/${parcoursSimulateur.slug}/simulateur`)}
                  className="inline-flex flex-shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-violet-700"
                >
                  Recevoir un patient <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Black Friday : bascule à l'annuel pour un adhérent mensuel, ou
              souscription annuelle remisée pour un compte gratuit. */}
          {blackFriday && (adherentBlackFriday || (planOf(profile) === 'free' && !profile?.is_founding_member)) && (
            <div className="relative overflow-hidden rounded-2xl bg-slate-950 p-5 shadow-lg">
              <div className="relative flex flex-col sm:flex-row sm:items-center gap-4">
                <span className="self-start sm:self-center flex-shrink-0 rounded bg-amber-400 px-2 py-1 text-xs font-extrabold uppercase tracking-wider text-slate-950">
                  Black Friday
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-white">
                    {adherentBlackFriday
                      ? `Passez à l'annuel à -${BLACK_FRIDAY_PERCENT} % sur votre première année`
                      : `-${BLACK_FRIDAY_PERCENT} % sur la première année de tous les abonnements annuels`}
                  </p>
                  <p className="text-slate-300 text-sm mt-0.5">
                    {adherentBlackFriday && offerOf(planOf(profile))
                      ? `${offerOf(planOf(profile))!.name} à ${formatAmount(blackFridayFirstYearAmount(offerOf(planOf(profile))!))} la première année au lieu de ${formatAmount(offerOf(planOf(profile))!.annualAmount)}. Réservé aux adhérents, jusqu'au ${BLACK_FRIDAY_END_LABEL}.`
                      : `Dès ${formatAmount(BLACK_FRIDAY_FROM_AMOUNT)} la première année, jusqu'au ${BLACK_FRIDAY_END_LABEL}.`}
                  </p>
                </div>
                <button onClick={() => router.push('/settings/subscription')} className="flex-shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 text-slate-950 text-sm font-bold hover:bg-amber-300 transition-colors shadow-md">
                  {adherentBlackFriday ? "Passer à l'annuel" : 'En profiter'} <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {planOf(profile) === 'free' && !profile?.trial_used_at && !profile?.is_founding_member && (
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 p-5 shadow-lg">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-8 translate-x-8" />
              <div className="relative flex items-center gap-4">
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-white/15">
                  <Gift className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-white">Essayez gratuitement pendant 7 jours</p>
                  <p className="text-emerald-50/90 text-sm mt-0.5">Sur l&apos;offre de votre choix, avec un accès complet. Carte requise, annulable à tout moment. À partir de {formatAmount(2999)}/mois, sans engagement.</p>
                </div>
                <button onClick={() => router.push('/settings/subscription')} className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-emerald-700 text-sm font-bold hover:bg-emerald-50 transition-colors shadow-md">
                  Essayer gratuitement <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {planOf(profile) === 'free' && (profile?.trial_used_at || profile?.is_founding_member) && (
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 p-5 shadow-lg">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-8 translate-x-8" />
              <div className="relative flex items-center gap-4">
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-amber-900/20">
                  <Crown className="h-6 w-6 text-amber-900" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-amber-900">Choisissez votre offre</p>
                  <p className="text-amber-800/80 text-sm mt-0.5">MyOsteoFlow ou OsteoUpgrade à {formatAmount(2999)}/mois, les deux réunis à {formatAmount(4999)}/mois, sans engagement. Deux mois offerts à l&apos;année.</p>
                </div>
                <button onClick={() => router.push('/settings/subscription')} className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-900 text-amber-100 text-sm font-bold hover:bg-amber-800 transition-colors shadow-md">
                  Passer Premium <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {profile?.subscription_status === 'trialing' && (
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-500 via-sky-500 to-blue-600 p-5 shadow-lg">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-8 translate-x-8" />
              <div className="relative flex items-center gap-4">
                <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-white/15">
                  <Laptop className="h-6 w-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-white">Essai {offerOf(planOf(profile))?.name ?? ''} en cours</p>
                  <p className="text-blue-50/90 text-sm mt-0.5">
                    {(() => {
                      // Annuel ou mensuel : le montant annoncé doit être celui du prélèvement.
                      const offre = offerOf(planOf(profile))
                      const tarif = offre ? billedPriceFor(offre, profile) : { amount: 4999, suffix: '/mois' }
                      const montant = `${formatAmount(tarif.amount)}${tarif.suffix}`
                      return profile?.trial_ends_at
                        ? <>Jusqu&apos;au {new Date(profile.trial_ends_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}. Passé cette date, votre carte sera débitée de {montant} sauf annulation.</>
                        : <>Votre carte sera débitée de {montant} à la fin de l&apos;essai, sauf annulation.</>
                    })()}
                  </p>
                </div>
                <button onClick={() => router.push('/settings/subscription')} className="flex-shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-blue-700 text-sm font-bold hover:bg-blue-50 transition-colors shadow-md">
                  Gérer mon essai <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          <section className="grid md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="h-5 w-1 rounded-full bg-gradient-to-b from-sky-500 to-sky-700" />
                <h2 className="text-sm font-bold text-slate-800 tracking-wide">Cette semaine</h2>
              </div>
              <div className="rounded-2xl bg-sky-100/85 backdrop-blur-2xl border border-sky-300/70 shadow-xl ring-1 ring-inset ring-white/60 px-5 py-5 space-y-4">
                {weekProgress.map(({ label, value, max, color, icon: Icon }) => (
                  <div key={label}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Icon className="h-4 w-4 text-slate-500" />
                        <span className="text-sm font-medium text-slate-700">{label}</span>
                      </div>
                      <span className="text-sm font-bold text-slate-900">{value}</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-white/70 overflow-hidden">
                      <div className={`h-full rounded-full bg-gradient-to-r ${color} transition-all duration-700`} style={{ width: `${Math.min(value / max * 100, 100)}%` }} />
                    </div>
                  </div>
                ))}
                <div className="pt-3 border-t border-sky-200/50 grid grid-cols-3 gap-2">
                  {[
                    { label: 'Connexions', value: stats.totalLogins },
                    { label: 'Leçons', value: stats.totalElearningCompleted },
                    { label: 'Actions', value: stats.totalPracticeViewed + stats.totalTestingViewed },
                  ].map(({ label, value }) => (
                    <div key={label} className="rounded-xl bg-white/65 py-2.5 text-center border border-sky-200/50">
                      <div className="text-xl font-bold text-slate-900">{value}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="h-5 w-1 rounded-full bg-gradient-to-b from-violet-500 to-indigo-600" />
                <h2 className="text-sm font-bold text-slate-800 tracking-wide">
                  Badges débloqués
                  {stats.unlockedAchievements > 0 && <span className="ml-1.5 text-xs font-normal text-slate-500">{stats.unlockedAchievements} au total</span>}
                </h2>
              </div>
              <div className="rounded-2xl bg-indigo-100/85 backdrop-blur-2xl border border-indigo-300/70 shadow-xl ring-1 ring-inset ring-white/60 overflow-hidden">
                {badges.length > 0 ? (
                  badges.slice(0, 4).map((badge, i) => {
                    const BadgeIcon = badge.icon ? badgeIconMap[badge.icon] : null
                    return (
                      <div key={badge.id} className={`flex items-center gap-3 px-5 py-3.5 ${i < Math.min(badges.length, 4) - 1 ? 'border-b border-indigo-200/50' : ''}`}>
                        <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${badgeColors[i % badgeColors.length]} shadow-sm`}>
                          {BadgeIcon ? <BadgeIcon className="h-4 w-4 text-white" /> : <span className="text-sm">🏅</span>}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">{badge.name}</p>
                          <p className="text-xs text-slate-500 truncate">{badge.description || 'Badge débloqué'}</p>
                        </div>
                      </div>
                    )
                  })
                ) : (
                  <div className="flex flex-col items-center justify-center py-10 text-center px-5">
                    <Award className="h-8 w-8 text-indigo-200 mb-2" />
                    <p className="text-sm text-slate-500">Aucun badge débloqué pour le moment</p>
                  </div>
                )}
              </div>
            </div>
          </section>

          {!hasOsteoupgrade(profile) && planOf(profile) !== 'free' && (
            <div className="rounded-2xl overflow-hidden shadow-xl border border-emerald-300/70 bg-emerald-100/85 backdrop-blur-2xl ring-1 ring-inset ring-white/60">
              <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-3 flex items-center gap-2">
                <Lock className="h-4 w-4 text-white" />
                <p className="text-sm font-semibold text-white">Non compris dans votre offre MyOsteoFlow</p>
              </div>
              <div className="px-5 py-5">
                <p className="text-sm text-slate-600 mb-4">
                  Cours, module pratique en vidéo, OsteoFlash, revue de littérature, bibliothèque de tests
                  orthopédiques et topographie font partie d&apos;OsteoUpgrade. Vous pouvez les parcourir, mais leur
                  contenu reste verrouillé avec votre offre actuelle.
                </p>
                <button onClick={() => router.push('/settings/subscription')} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-sm font-bold hover:bg-emerald-800 transition-colors shadow-md">
                  <Crown className="h-4 w-4" />
                  Ajouter OsteoUpgrade pour {upgradeSupplementFor('osteoflow', profile)}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          <section>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="h-5 w-1 rounded-full bg-gradient-to-b from-blue-500 to-blue-700" />
              <h2 className="text-sm font-bold text-slate-800 tracking-wide">Hub d&apos;apprentissage</h2>
            </div>
            <div className="rounded-2xl overflow-hidden shadow-xl border border-blue-300/70 bg-blue-100/85 backdrop-blur-2xl ring-1 ring-inset ring-white/60">
              {modules.map((module, i) => {
                const Icon = module.icon
                return (
                  <button key={module.id} onClick={() => router.push(module.href)} className={`group w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-white/40 transition-colors ${i < modules.length - 1 ? 'border-b border-blue-200/50' : ''}`}>
                    <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${module.gradient} shadow-md group-hover:scale-105 transition-transform duration-200`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-900">{module.title}</p>
                      <p className="text-sm text-slate-500 truncate">{module.description}</p>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="hidden sm:block text-sm font-medium text-slate-400">{module.count}</span>
                      <span className="text-xl">{module.emoji}</span>
                      <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </button>
                )
              })}
            </div>
          </section>

          {planOf(profile) !== 'free' && referralData && (
            <section>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="h-5 w-1 rounded-full bg-gradient-to-b from-amber-400 to-amber-600" />
                <h2 className="text-sm font-bold text-slate-800 tracking-wide">Espace Ambassadeur</h2>
              </div>
              <div className="rounded-2xl overflow-hidden shadow-xl border border-amber-300/75 bg-amber-100/85 backdrop-blur-2xl ring-1 ring-inset ring-white/60">
                <div className="bg-gradient-to-r from-amber-400 to-yellow-500 px-5 py-3 flex items-center gap-2">
                  <Crown className="h-4 w-4 text-amber-900" />
                  <p className="text-sm font-semibold text-amber-900">1 mois offert pour vous et votre filleul à chaque parrainage</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-amber-200/50">
                  <div className="px-5 py-4">
                    <p className="text-xs text-slate-500 mb-1.5">Votre code</p>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xl font-bold text-slate-900 tracking-widest">{referralData.code || '—'}</span>
                      <button onClick={copyReferralCode} className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/60 hover:bg-amber-100 text-slate-400 hover:text-amber-700 transition-colors">
                        {codeCopied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                    {codeCopied && <p className="text-[11px] text-emerald-600 mt-1">Copié !</p>}
                  </div>
                  <div className="px-5 py-4">
                    <p className="text-xs text-slate-500 mb-1.5">Filleuls</p>
                    <p className="text-2xl font-bold text-slate-900">{referralData.referrals_count}<span className="text-sm font-normal text-slate-400 ml-1">parrainés</span></p>
                  </div>
                  <div className="px-5 py-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-slate-500 mb-1.5">Mois offerts</p>
                      <p className="text-2xl font-bold text-slate-900">{referralData.referrals_count}<span className="text-sm font-normal text-slate-400 ml-1">gagnés</span></p>
                    </div>
                    <button onClick={() => router.push('/settings/referrals')} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold transition-colors">
                      Gérer <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {hasOsteoflow(profile) && (
            <section>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="h-5 w-1 rounded-full bg-gradient-to-b from-violet-500 to-violet-700" />
                <h2 className="text-sm font-bold text-slate-800 tracking-wide">MyOsteoFlow — Logiciel de cabinet</h2>
              </div>
              <div className="rounded-2xl overflow-hidden shadow-xl border border-violet-300/70 bg-violet-100/85 backdrop-blur-2xl ring-1 ring-inset ring-white/60">
                <div className="bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 flex items-center gap-2">
                  <Laptop className="h-4 w-4 text-white" />
                  <p className="text-sm font-semibold text-white">
                    {profile?.subscription_status === 'trialing'
                      ? 'Inclus avec votre essai gratuit'
                      : `Inclus avec votre offre ${offerOf(planOf(profile))?.name ?? 'Premium'}`}
                  </p>
                </div>
                <div className="px-5 py-5">
                  <p className="text-sm text-slate-600 mb-5">Gérez vos patients, consultations et dossiers directement depuis votre ordinateur. Toutes les données restent sur votre machine. Connectez-vous avec votre compte OsteoUpgrade pour activer la licence.</p>
                  <div className="flex flex-wrap gap-3">
                    <a href="/api/osteoflow/download?platform=mac" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-700 transition-colors shadow-md">
                      <Download className="h-4 w-4" />
                      Mac (Intel)
                    </a>
                    <a href="/api/osteoflow/download?platform=mac-arm64" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-700 transition-colors shadow-md">
                      <Download className="h-4 w-4" />
                      Mac (Apple Silicon)
                    </a>
                    <a href="/api/osteoflow/download?platform=windows" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-700 text-white text-sm font-semibold hover:bg-blue-600 transition-colors shadow-md">
                      <Download className="h-4 w-4" />
                      Windows
                    </a>
                  </div>
                </div>
              </div>
            </section>
          )}

          {!hasOsteoflow(profile) && (
            <section>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="h-5 w-1 rounded-full bg-gradient-to-b from-violet-500 to-violet-700" />
                <h2 className="text-sm font-bold text-slate-800 tracking-wide">MyOsteoFlow — Logiciel de cabinet</h2>
              </div>
              <div className="rounded-2xl overflow-hidden shadow-xl border border-violet-300/70 bg-violet-100/85 backdrop-blur-2xl ring-1 ring-inset ring-white/60">
                <div className="bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 flex items-center gap-2">
                  <Lock className="h-4 w-4 text-white" />
                  <p className="text-sm font-semibold text-white">
                    {planOf(profile) === 'osteoupgrade'
                      ? 'Non compris dans votre offre OsteoUpgrade'
                      : 'Inclus dans les offres MyOsteoFlow et Premium'}
                  </p>
                </div>
                <div className="px-5 py-5">
                  <p className="text-sm text-slate-600 mb-4">
                    Gérez vos patients, consultations et dossiers directement depuis votre ordinateur : dictée vocale IA, suivi patient automatisé,
                    courriers générés par IA, messagerie patients, compta &amp; factures, statistiques du cabinet, et bien plus.
                  </p>
                  <button onClick={() => router.push('/settings/subscription')} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-700 text-white text-sm font-bold hover:bg-violet-800 transition-colors shadow-md">
                    {planOf(profile) === 'osteoupgrade' || profile?.trial_used_at || profile?.is_founding_member ? <Crown className="h-4 w-4" /> : <Gift className="h-4 w-4" />}
                    {planOf(profile) === 'osteoupgrade'
                      ? `Ajouter MyOsteoFlow pour ${upgradeSupplementFor('osteoupgrade', profile)}`
                      : (profile?.trial_used_at || profile?.is_founding_member)
                        ? 'Découvrir MyOsteoFlow en Premium'
                        : 'Essayer MyOsteoFlow gratuitement 7 jours'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </section>
          )}

        </div>
      </div>
    </AuthLayout>
  )
}

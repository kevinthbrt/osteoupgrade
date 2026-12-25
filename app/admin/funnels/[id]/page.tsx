'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import AuthLayout from '@/components/AuthLayout'
import AdminBackButton from '@/components/AdminBackButton'
import BlockEditor from '@/components/funnel/BlockEditor'
import {
  BLOCK_LABELS,
  FUNNEL_BLOCK_TYPES,
  funnelTriggerEvent,
  type FunnelBlockType,
  PROMO_MONTHS,
  PROMO_PERCENT,
  PROMO_VALID_DAYS,
} from '@/lib/funnels'
import { OFFERS, formatAmount } from '@/lib/offers'
import {
  Loader2,
  Save,
  Trash2,
  ExternalLink,
  Plus,
  Eye,
  MousePointerClick,
  Users,
  CreditCard,
  Copy,
  Check,
  AlertTriangle,
} from 'lucide-react'

type Stats = {
  views: number
  visitors: number
  form_views: number
  cta_clicks: number
  leads: number
  optin_errors: number
  checkouts: number
  inapp_visitors: number
  internal_events: number
}
type OptinErrorGroup = { detail: string; app: string; count: number; last_at: string }

const EMPTY_STATS: Stats = {
  views: 0,
  visitors: 0,
  form_views: 0,
  cta_clicks: 0,
  leads: 0,
  optin_errors: 0,
  checkouts: 0,
  inapp_visitors: 0,
  internal_events: 0,
}

const APP_LABELS: Record<string, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  autre: 'Navigateur',
}

/** Part d'une étape par rapport à la précédente, sans diviser par zéro. */
function part(n: number, sur: number): string | null {
  if (sur <= 0) return null
  return `${Math.round((n / sur) * 100)} %`
}
type FunnelAutomation = { id: string; name: string; active: boolean; steps_count: number }
type Lead = {
  id: string
  email: string
  full_name: string | null
  utm: Record<string, string>
  created_at: string
  deadline_at: string | null
  promo_code: string | null
  promo_expires_at: string | null
}

const inputClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

/**
 * Offres proposables depuis un funnel.
 *
 * Construites depuis `lib/offers` et non `lib/stripe` : ce dernier instancie
 * le SDK Stripe et ne peut pas être importé par un composant client.
 */
const PLAN_OPTIONS = OFFERS.flatMap((offer) => [
  { value: offer.planType, label: `${offer.name} : ${formatAmount(offer.monthlyAmount)}/mois` },
  { value: offer.annualPlanType, label: `${offer.name} annuel : ${formatAmount(offer.annualAmount)}/an` },
  {
    value: offer.foundingPlanType,
    label: `${offer.name} Fondateur : ${formatAmount(offer.foundingAnnualAmount)}/an`,
  },
])

/**
 * Instant absolu (ISO) → valeur d'un `<input type="datetime-local">`.
 *
 * L'input travaille en heure locale, `toISOString()` rend de l'UTC. Afficher
 * l'un pour l'autre décale l'échéance du fuseau à chaque enregistrement : une
 * date saisie à 23h59 en France repartirait à 21h59 au tour suivant.
 */
function toLocalInputValue(iso: string | null | undefined): string {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

/** Contenu de départ d'un nouveau bloc, pour ne pas partir d'un formulaire vide. */
function blankBlock(type: FunnelBlockType): any {
  const id = `${type}-${Math.random().toString(36).slice(2, 9)}`
  switch (type) {
    case 'hero':
      return { id, type, title: 'Votre accroche', ctaTarget: 'checkout', ctaLabel: 'Je démarre' }
    case 'video':
      return { id, type, embedUrl: '' }
    case 'benefits':
      return { id, type, title: 'Ce que vous obtenez', items: [{ title: '', text: '' }] }
    case 'testimonials':
      return { id, type, title: 'Ils l’utilisent', items: [{ quote: '', author: '' }] }
    case 'curriculum':
      return { id, type, title: 'Le programme', modules: [{ title: '', lessons: [] }] }
    case 'image':
      return { id, type, imageUrl: '', alt: '', full: false }
    case 'pricing':
      return { id, type, title: 'L’offre', features: [], ctaLabel: 'Je m’abonne' }
    case 'guarantee':
      return { id, type, title: 'Garantie', text: '' }
    case 'faq':
      return { id, type, title: 'Questions fréquentes', items: [{ question: '', answer: '' }] }
    case 'cta':
      return { id, type, ctaLabel: 'Je m’abonne', ctaTarget: 'checkout' }
    case 'optin':
      return { id, type, title: 'Recevez la formation', askName: true }
    case 'teaser':
      return {
        id, type,
        title: 'Ce qui vous attend',
        count: 7,
        meta: ['7 vidéos', 'Offert'],
        thumbnails: [],
        ctaLabel: 'Débloquer',
      }
    case 'cas':
      return { id, type, title: 'À vous de décider', activiteId: '', ctaLabel: '' }
    case 'text':
      return { id, type, body: '' }
    default:
      return { id, type }
  }
}

export default function FunnelEditorPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const [form, setForm] = useState<any>(null)
  const [blocks, setBlocks] = useState<any[]>([])
  const [stats, setStats] = useState<Stats>(EMPTY_STATS)
  const [optinErrors, setOptinErrors] = useState<OptinErrorGroup[]>([])
  const [leads, setLeads] = useState<Lead[]>([])
  const [automation, setAutomation] = useState<FunnelAutomation | null>(null)
  const [creatingSequence, setCreatingSequence] = useState(false)

  useEffect(() => {
    const init = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        router.push('/')
        return
      }
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()
      if (profile?.role !== 'admin') {
        router.push('/dashboard')
        return
      }

      const res = await fetch(`/api/admin/funnels/${params.id}`)
      if (!res.ok) {
        setError('Funnel introuvable')
        setLoading(false)
        return
      }
      const data = await res.json()
      setForm(data.funnel)
      setBlocks(Array.isArray(data.funnel.content) ? data.funnel.content : [])
      setStats({ ...EMPTY_STATS, ...data.stats })
      setOptinErrors(data.optin_errors ?? [])
      setLeads(data.leads)
      await loadAutomation(data.funnel.slug)
      setLoading(false)
    }
    init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id])

  const set = (patch: any) => setForm((prev: any) => ({ ...prev, ...patch }))

  /** Séquence email rattachée à ce funnel, s'il en existe une. */
  const loadAutomation = async (slug: string) => {
    const res = await fetch('/api/automations')
    if (!res.ok) return
    const data = await res.json()
    const trigger = funnelTriggerEvent(slug)
    const found = (data.automations || []).find((a: any) => a.trigger_event === trigger)
    setAutomation(
      found
        ? {
            id: found.id,
            name: found.name,
            active: found.active,
            steps_count: Array.isArray(found.steps) ? found.steps.length : 0,
          }
        : null
    )
  }

  const handleCreateSequence = async () => {
    setCreatingSequence(true)
    setError(null)
    try {
      const res = await fetch('/api/automations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `Funnel : ${form.name}`,
          description: `Séquence déclenchée par les inscriptions sur /f/${form.slug}`,
          trigger_event: funnelTriggerEvent(form.slug),
          // Un funnel s'adresse à des prospects : la séquence doit s'arrêter
          // dès que la personne souscrit.
          stop_on_subscribe: true,
          steps: [],
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      await loadAutomation(form.slug)
    } catch (err: any) {
      setError(err.message || 'Création de la séquence impossible')
    } finally {
      setCreatingSequence(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    setSuccess(null)

    try {
      const res = await fetch(`/api/admin/funnels/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: form.slug,
          name: form.name,
          status: form.status,
          meta_title: form.meta_title || null,
          meta_description: form.meta_description || null,
          content: blocks,
          plan_type: form.plan_type || null,
          deadline_mode: form.deadline_mode,
          // `datetime-local` rend une date sans fuseau ; la base attend un
          // instant absolu, sinon l'échéance glisse selon le navigateur qui
          // l'a saisie.
          deadline_at:
            form.deadline_mode === 'fixed' && form.deadline_at
              ? new Date(form.deadline_at).toISOString()
              : null,
          deadline_days:
            form.deadline_mode === 'relative' && form.deadline_days
              ? Number(form.deadline_days)
              : null,
          deadline_blocks_checkout: form.deadline_blocks_checkout !== false,
          promo_enabled: form.promo_enabled === true,
        }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setSuccess('Enregistré.')
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      setError(err.message || 'Enregistrement impossible')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm(`Supprimer « ${form.name} » ? Les leads et statistiques de cette page seront perdus.`)) {
      return
    }
    const res = await fetch(`/api/admin/funnels/${params.id}`, { method: 'DELETE' })
    if (res.ok) router.push('/admin/funnels')
    else setError('Suppression impossible')
  }

  const moveBlock = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= blocks.length) return
    const next = [...blocks]
    ;[next[index], next[target]] = [next[target], next[index]]
    setBlocks(next)
  }

  const copyTrigger = () => {
    navigator.clipboard.writeText(funnelTriggerEvent(form.slug))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) {
    return (
      <AuthLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      </AuthLayout>
    )
  }

  if (!form) {
    return (
      <AuthLayout>
        <div className="mx-auto max-w-3xl">
          <AdminBackButton />
          <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            {error || 'Funnel introuvable'}
          </p>
        </div>
      </AuthLayout>
    )
  }

  const estEnLigne = form.status === 'published'

  // Chaque étape est rapportée à la précédente : c'est là qu'on voit où les
  // visiteurs décrochent. Tout est compté en personnes, tests exclus.
  const statCards = [
    {
      label: 'Visiteurs',
      value: stats.visitors,
      icon: Eye,
      sub: `${stats.views} pages vues`,
    },
    {
      label: 'Formulaire vu',
      value: stats.form_views,
      icon: MousePointerClick,
      sub: part(stats.form_views, stats.visitors),
    },
    {
      label: 'Inscrits',
      value: stats.leads,
      icon: Users,
      sub: part(stats.leads, stats.form_views),
    },
    {
      label: 'Vers paiement',
      value: stats.checkouts,
      icon: CreditCard,
      sub: part(stats.checkouts, stats.leads),
    },
  ]

  return (
    <AuthLayout>
      <div className="mx-auto max-w-4xl pb-24">
        <AdminBackButton />

        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-bold text-slate-900">{form.name}</h1>
            {/* Un brouillon renvoie 404 aux visiteurs : présenter son URL comme
                un lien ordinaire ne ferait qu'inviter à constater l'erreur. On
                pointe donc vers l'aperçu, réservé aux admins, et on le dit. */}
            <a
              href={estEnLigne ? `/f/${form.slug}` : `/f/${form.slug}?preview=1`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs text-blue-600 hover:underline"
            >
              /f/{form.slug}
              <ExternalLink className="h-3 w-3" />
            </a>
            {!estEnLigne && (
              <p className="mt-1 flex items-center gap-1.5 text-xs text-amber-700">
                <AlertTriangle className="h-3.5 w-3.5" />
                {form.status === 'draft' ? 'Brouillon' : 'Archivé'} : le lien ouvre un aperçu
                réservé aux admins et renvoie une erreur 404 aux visiteurs.
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDelete}
              className="rounded-xl border border-slate-200 p-2.5 text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              aria-label="Supprimer le funnel"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flow-gradient flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Enregistrer
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            {success}
          </div>
        )}

        {/* Statistiques */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {statCards.map((card) => (
            <div key={card.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <card.icon className="mb-1.5 h-4 w-4 text-slate-400" />
              <div className="text-2xl font-bold text-slate-900">{card.value}</div>
              <div className="text-xs text-slate-500">{card.label}</div>
              {card.sub && <div className="mt-0.5 text-xs text-slate-400">{card.sub}</div>}
            </div>
          ))}
        </div>

        <p className="-mt-3 mb-6 text-xs leading-relaxed text-slate-500">
          {stats.cta_clicks} clic{stats.cta_clicks > 1 ? 's' : ''} sur un bouton
          {' · '}
          {stats.inapp_visitors} visiteur{stats.inapp_visitors > 1 ? 's' : ''} venu
          {stats.inapp_visitors > 1 ? 's' : ''} d’Instagram ou Facebook
          {part(stats.inapp_visitors, stats.visitors) && ` (${part(stats.inapp_visitors, stats.visitors)})`}
          {' · '}
          {stats.internal_events} événement{stats.internal_events > 1 ? 's' : ''} de test écarté
          {stats.internal_events > 1 ? 's' : ''} (admins connectés). « Formulaire vu » est mesuré
          depuis le 28 septembre 2026.
        </p>

        {optinErrors.length > 0 && (
          <section className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-5">
            <h2 className="mb-1 flex items-center gap-2 font-bold text-red-900">
              <AlertTriangle className="h-4 w-4" />
              {stats.optin_errors} inscription{stats.optin_errors > 1 ? 's' : ''} en échec
            </h2>
            <p className="mb-3 text-xs text-red-800">
              Envois du formulaire refusés ou perdus. Un même motif répété dans un seul
              navigateur signale en général une panne, pas un visiteur maladroit.
            </p>
            <ul className="space-y-1.5">
              {optinErrors.map((g) => (
                <li
                  key={`${g.app}|${g.detail}`}
                  className="flex flex-wrap items-baseline gap-x-2 text-sm text-red-900"
                >
                  <span className="font-semibold">{g.count}×</span>
                  <span className="rounded bg-white/70 px-1.5 text-xs">
                    {APP_LABELS[g.app] ?? g.app}
                  </span>
                  <span className="min-w-0 break-words">{g.detail}</span>
                  <span className="text-xs text-red-700/70">
                    dernier le{' '}
                    {new Date(g.last_at).toLocaleString('fr-FR', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Réglages */}
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-bold text-slate-900">Réglages</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Nom interne</label>
              <input
                value={form.name}
                onChange={(e) => set({ name: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Slug (URL)</label>
              <input
                value={form.slug}
                onChange={(e) => set({ slug: e.target.value })}
                className={`${inputClass} font-mono`}
              />
              <p className="mt-1 text-xs text-slate-400">
                Minuscules, chiffres et tirets. Changer le slug casse les liens déjà envoyés.
              </p>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Statut</label>
              <select
                value={form.status}
                onChange={(e) => set({ status: e.target.value })}
                className={inputClass}
              >
                <option value="draft">Brouillon (404 pour les visiteurs)</option>
                <option value="published">En ligne</option>
                <option value="archived">Archivé (404 pour les visiteurs)</option>
              </select>
              {!estEnLigne && (
                <p className="mt-1 text-xs text-amber-700">
                  Passez sur « En ligne » puis enregistrez pour que l’URL soit accessible.
                </p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Offre souscrite</label>
              <select
                value={form.plan_type ?? ''}
                onChange={(e) => set({ plan_type: e.target.value || null })}
                className={inputClass}
              >
                <option value="">Aucune (capture email seule)</option>
                {PLAN_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600">
                Titre de la page (onglet & partage)
              </label>
              <input
                value={form.meta_title ?? ''}
                onChange={(e) => set({ meta_title: e.target.value })}
                className={inputClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600">Description</label>
              <textarea
                value={form.meta_description ?? ''}
                onChange={(e) => set({ meta_description: e.target.value })}
                rows={2}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* Échéance */}
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-1 font-bold text-slate-900">Échéance de l’offre</h2>
          <p className="mb-4 text-sm text-slate-500">
            Le compte à rebours s’affiche dans les blocs Accroche, Tarifs et Appel à l’action.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Mode</label>
              <select
                value={form.deadline_mode}
                onChange={(e) => set({ deadline_mode: e.target.value })}
                className={inputClass}
              >
                <option value="none">Aucune</option>
                <option value="fixed">Date fixe (même pour tous)</option>
                <option value="relative">J+N après l’inscription (propre à chaque lead)</option>
              </select>
            </div>

            {form.deadline_mode === 'fixed' && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">Date de fin</label>
                <input
                  type="datetime-local"
                  value={toLocalInputValue(form.deadline_at)}
                  onChange={(e) => set({ deadline_at: e.target.value })}
                  className={inputClass}
                />
              </div>
            )}

            {form.deadline_mode === 'relative' && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Nombre de jours après l’opt-in
                </label>
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={form.deadline_days ?? ''}
                  onChange={(e) => set({ deadline_days: e.target.value })}
                  className={inputClass}
                />
                <p className="mt-1 text-xs text-slate-400">
                  Le décompte n’apparaît qu’après l’inscription : avant, il n’y a rien à décompter.
                </p>
              </div>
            )}

            {form.deadline_mode !== 'none' && (
              <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={form.deadline_blocks_checkout !== false}
                  onChange={(e) => set({ deadline_blocks_checkout: e.target.checked })}
                />
                <span className="text-sm text-slate-700">
                  <span className="font-semibold">Fermer la vente à l’échéance</span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    Coché : l’offre disparaît vraiment, le paiement est refusé après la date.
                    Décoché : le décompte n’est qu’un affichage et l’abonnement reste possible au
                    plein tarif. À décocher quand l’échéance ne borne qu’une remise.
                  </span>
                </span>
              </label>
            )}
          </div>
        </section>

        {/* Remise personnelle */}
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6">
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              className="mt-1"
              checked={form.promo_enabled === true}
              onChange={(e) => set({ promo_enabled: e.target.checked })}
            />
            <span className="text-sm text-slate-700">
              <span className="font-semibold">
                Offrir une remise de {PROMO_PERCENT} % pendant {PROMO_MONTHS} mois
              </span>
              <span className="mt-0.5 block text-xs text-slate-500">
                Chaque inscrit reçoit un code personnel, valable {PROMO_VALID_DAYS} jours, appliqué
                automatiquement au paiement. La remise est annoncée sur le formulaire, et les prix
                remisés s’affichent dans les blocs tarifs tant que le code est valable.
              </span>
            </span>
          </label>
        </section>

        {/* Séquence email */}
        <section className="mb-6 rounded-2xl border border-blue-200 bg-blue-50 p-6">
          <h2 className="mb-1 font-bold text-slate-900">Séquence email</h2>
          <p className="mb-3 text-sm text-slate-600">
            Chaque inscription sur cette page déclenche la séquence portant ce déclencheur :
          </p>
          <div className="mb-4 flex items-center gap-2">
            <code className="flex-1 rounded-lg border border-blue-200 bg-white px-3 py-2 font-mono text-sm text-blue-800">
              {funnelTriggerEvent(form.slug)}
            </code>
            <button
              onClick={copyTrigger}
              className="rounded-lg border border-blue-200 bg-white p-2.5 text-blue-600 transition hover:bg-blue-100"
              aria-label="Copier le déclencheur"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>

          {automation ? (
            <div className="rounded-lg border border-blue-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-900">{automation.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {automation.steps_count} email{automation.steps_count > 1 ? 's' : ''} ·{' '}
                    {automation.active ? 'active' : 'inactive'}
                  </p>
                </div>
                <a
                  href="/admin/automations"
                  className="text-sm font-medium text-blue-600 hover:underline"
                >
                  Ouvrir les automatisations
                </a>
              </div>
              {automation.steps_count === 0 && (
                <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
                  La séquence existe mais ne contient aucun email : rien ne partira tant qu’une étape
                  n’y est pas ajoutée. L’ajout d’étapes se fait aujourd’hui en base (migration SQL),
                  comme pour les séquences du cycle de vie : il n’existe pas encore d’éditeur d’étapes
                  dans l’interface.
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-lg border border-blue-200 bg-white p-4">
              <p className="mb-3 text-sm text-slate-600">
                Aucune séquence n’écoute encore ce déclencheur. Les inscriptions seront bien
                enregistrées et ajoutées à la liste de diffusion, mais aucun email ne partira.
              </p>
              <button
                onClick={handleCreateSequence}
                disabled={creatingSequence}
                className="flex items-center gap-2 rounded-xl border border-blue-300 bg-white px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:opacity-60"
              >
                {creatingSequence ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                Créer la séquence
              </button>
            </div>
          )}
        </section>

        {/* Blocs */}
        <section className="mb-6">
          <h2 className="mb-4 font-bold text-slate-900">Contenu de la page</h2>

          {blocks.length === 0 && (
            <p className="mb-4 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              Aucun bloc. Ajoutez une accroche pour commencer.
            </p>
          )}

          <div className="space-y-4">
            {blocks.map((block, index) => (
              <BlockEditor
                key={block.id ?? index}
                block={block}
                index={index}
                total={blocks.length}
                onChange={(updated) => {
                  const next = [...blocks]
                  next[index] = updated
                  setBlocks(next)
                }}
                onMove={(direction) => moveBlock(index, direction)}
                onRemove={() => setBlocks(blocks.filter((_, i) => i !== index))}
              />
            ))}
          </div>

          <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-4">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <Plus className="h-3.5 w-3.5" />
              Ajouter un bloc
            </p>
            <div className="flex flex-wrap gap-2">
              {FUNNEL_BLOCK_TYPES.map((type) => (
                <button
                  key={type}
                  onClick={() => setBlocks([...blocks, blankBlock(type)])}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
                >
                  {BLOCK_LABELS[type]}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Leads */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-bold text-slate-900">
            Derniers leads {leads.length > 0 && <span className="text-slate-400">({leads.length})</span>}
          </h2>
          {leads.length === 0 ? (
            <p className="text-sm text-slate-500">Aucun lead capté pour l’instant.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-xs font-semibold text-slate-500">
                    <th className="pb-2">Email</th>
                    <th className="pb-2">Prénom</th>
                    <th className="pb-2">Campagne</th>
                    <th className="pb-2">Code remise</th>
                    <th className="pb-2">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <tr key={lead.id} className="border-b border-slate-100 last:border-0">
                      <td className="py-2 font-medium text-slate-900">{lead.email}</td>
                      <td className="py-2 text-slate-600">{lead.full_name || ''}</td>
                      <td className="py-2 text-slate-500">
                        {lead.utm?.utm_campaign || lead.utm?.utm_source || ''}
                      </td>
                      {/* Le code sert au service client : « j'ai perdu mon
                          code » se règle ici, sans ouvrir Stripe. Grisé une
                          fois périmé. */}
                      <td className="py-2 whitespace-nowrap font-mono text-xs">
                        {lead.promo_code ? (
                          <span
                            className={
                              lead.promo_expires_at &&
                              new Date(lead.promo_expires_at).getTime() < Date.now()
                                ? 'text-slate-300 line-through'
                                : 'text-violet-700'
                            }
                          >
                            {lead.promo_code}
                          </span>
                        ) : (
                          <span className="text-slate-300">aucun</span>
                        )}
                      </td>
                      <td className="py-2 whitespace-nowrap text-slate-500">
                        {new Date(lead.created_at).toLocaleDateString('fr-FR')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AuthLayout>
  )
}

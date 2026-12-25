'use client'

import { useRef, useState } from 'react'
import { ChevronDown, ChevronUp, Trash2, Upload, Loader2, X } from 'lucide-react'
import { BLOCK_LABELS, type FunnelBlock } from '@/lib/funnels'
import { OFFERS, formatAmount } from '@/lib/offers'

/** Offres proposables, construites depuis `lib/offers` (jamais `lib/stripe`,
 *  qui exige la clé secrète et ne peut pas être importé côté navigateur). */
const PLAN_OPTIONS = OFFERS.flatMap((offer) => [
  { value: offer.planType, label: `${offer.name} ${formatAmount(offer.monthlyAmount)}/mois` },
  { value: offer.annualPlanType, label: `${offer.name} annuel ${formatAmount(offer.annualAmount)}/an` },
  {
    value: offer.foundingPlanType,
    label: `${offer.name} Fondateur ${formatAmount(offer.foundingAnnualAmount)}/an`,
  },
])

/**
 * Édition d'un bloc de funnel.
 *
 * Les blocs sont manipulés en JSON libre (`any`) plutôt qu'avec le type
 * discriminé : pendant la saisie, un bloc est presque toujours incomplet : * une liste vide, un champ à remplir. Le typage strict est appliqué à
 * l'enregistrement par `funnelInputSchema`, qui est la seule barrière qui
 * compte puisque c'est elle qui protège la base.
 */

type Props = {
  block: any
  index: number
  total: number
  onChange: (block: any) => void
  onMove: (direction: -1 | 1) => void
  onRemove: () => void
}

function Label({ children }: { children: React.ReactNode }) {
  return <label className="mb-1 block text-xs font-semibold text-slate-600">{children}</label>
}

const inputClass =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100'

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  label: string
  value: any
  onChange: (v: string) => void
  placeholder?: string
  type?: string
}) {
  return (
    <div>
      <Label>{label}</Label>
      <input
        type={type}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={inputClass}
      />
    </div>
  )
}

function TextArea({
  label,
  value,
  onChange,
  rows = 3,
  hint,
}: {
  label: string
  value: any
  onChange: (v: string) => void
  rows?: number
  hint?: string
}) {
  return (
    <div>
      <Label>{label}</Label>
      <textarea
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        className={inputClass}
      />
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  )
}

/** Liste de chaînes (fonctionnalités, leçons…), une par ligne. */
function LinesField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string
  value: string[] | undefined
  onChange: (v: string[]) => void
  hint?: string
}) {
  return (
    <div>
      <Label>{label}</Label>
      <textarea
        value={(value ?? []).join('\n')}
        onChange={(e) =>
          onChange(
            e.target.value
              .split('\n')
              .map((line) => line.trim())
              .filter(Boolean)
          )
        }
        rows={4}
        className={inputClass}
      />
      <p className="mt-1 text-xs text-slate-400">{hint || 'Une entrée par ligne.'}</p>
    </div>
  )
}

/** Liste d'objets répétables (témoignages, questions…). */
function RepeatableField({
  label,
  items,
  onChange,
  fields,
  addLabel,
}: {
  label: string
  items: any[] | undefined
  onChange: (items: any[]) => void
  fields: { key: string; label: string; multiline?: boolean }[]
  addLabel: string
}) {
  const list = items ?? []

  const update = (index: number, key: string, value: string) => {
    const next = [...list]
    next[index] = { ...next[index], [key]: value }
    onChange(next)
  }

  return (
    <div>
      <Label>{label}</Label>
      <div className="space-y-3">
        {list.map((item, i) => (
          <div key={i} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">#{i + 1}</span>
              <button
                type="button"
                onClick={() => onChange(list.filter((_, j) => j !== i))}
                className="text-xs font-medium text-red-600 hover:underline"
              >
                Retirer
              </button>
            </div>
            <div className="space-y-2">
              {fields.map((field) =>
                field.multiline ? (
                  <textarea
                    key={field.key}
                    value={item?.[field.key] ?? ''}
                    onChange={(e) => update(i, field.key, e.target.value)}
                    placeholder={field.label}
                    rows={3}
                    className={inputClass}
                  />
                ) : (
                  <input
                    key={field.key}
                    type="text"
                    value={item?.[field.key] ?? ''}
                    onChange={(e) => update(i, field.key, e.target.value)}
                    placeholder={field.label}
                    className={inputClass}
                  />
                )
              )}
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onChange([...list, {}])}
        className="mt-2 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-blue-400 hover:text-blue-600"
      >
        + {addLabel}
      </button>
    </div>
  )
}

/**
 * Champ image : envoi d'un fichier vers Vercel Blob, ou URL collée.
 *
 * L'aperçu utilise `<img>` et non `next/image` : la source est saisie par
 * l'admin et peut pointer hors des domaines déclarés dans `next.config.js`,
 * ce qui ferait échouer l'optimiseur. Sur la page publique, en revanche,
 * l'image passe bien par `next/image`.
 */
function ImageField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string
  value: string | undefined
  onChange: (url: string) => void
  hint?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFile = async (file: File) => {
    setUploading(true)
    setError(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/funnels/image-upload', { method: 'POST', body: formData })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Envoi impossible')
      onChange(data.url)
    } catch (err: any) {
      setError(err.message || 'Envoi impossible')
    } finally {
      setUploading(false)
      // Permet de renvoyer deux fois le même fichier d'affilée.
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div>
      <Label>{label}</Label>

      {value ? (
        <div className="relative overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="" className="max-h-56 w-full object-contain" />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute right-2 top-2 rounded-lg bg-white/90 p-1.5 text-slate-500 shadow-sm transition hover:text-red-600"
            aria-label="Retirer l’image"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-sm font-medium text-slate-600 transition hover:border-blue-400 hover:text-blue-600 disabled:opacity-60"
        >
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Envoi en cours…
            </>
          ) : (
            <>
              <Upload className="h-4 w-4" />
              Choisir une image
            </>
          )}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) handleFile(file)
        }}
      />

      <input
        type="url"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder="…ou collez une URL https://"
        className={`${inputClass} mt-2`}
      />

      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
      <p className="mt-1 text-xs text-slate-400">
        {hint || 'JPG, PNG, WebP, GIF ou AVIF : 10 Mo maximum. Stockage Vercel Blob.'}
      </p>
    </div>
  )
}

/** Champ montant : saisi en euros, stocké en centimes. */
function AmountField({
  label,
  value,
  onChange,
}: {
  label: string
  value: number | undefined
  onChange: (cents: number | undefined) => void
}) {
  return (
    <div>
      <Label>{label}</Label>
      <input
        type="number"
        step="0.01"
        min="0"
        value={value == null ? '' : (value / 100).toString()}
        onChange={(e) => {
          const raw = e.target.value
          if (raw === '') return onChange(undefined)
          const euros = parseFloat(raw)
          onChange(Number.isNaN(euros) ? undefined : Math.round(euros * 100))
        }}
        className={inputClass}
      />
    </div>
  )
}

/** Traitement visuel des deux sections pleine largeur. */
function VariantField({ block, set }: { block: any; set: (patch: any) => void }) {
  return (
    <div>
      <Label>Fond de la section</Label>
      <select
        value={block.variant ?? 'clair'}
        onChange={(e) => set({ variant: e.target.value })}
        className={inputClass}
      >
        <option value="clair">Clair : dégradé bleu très pâle vers blanc</option>
        <option value="sombre">Sombre : aplat ardoise, texte blanc</option>
      </select>
    </div>
  )
}

const CTA_TARGETS = [
  { value: 'checkout', label: 'Souscription (offre du funnel)' },
  { value: 'optin', label: 'Aller au formulaire email' },
  { value: 'cas', label: 'Aller au premier cas à jouer' },
  { value: 'url', label: 'Lien libre' },
]

function CtaFields({ block, set }: { block: any; set: (patch: any) => void }) {
  return (
    <>
      <div>
        <Label>Action du bouton</Label>
        <select
          value={block.ctaTarget ?? 'checkout'}
          onChange={(e) => set({ ctaTarget: e.target.value })}
          className={inputClass}
        >
          {CTA_TARGETS.map((target) => (
            <option key={target.value} value={target.value}>
              {target.label}
            </option>
          ))}
        </select>
      </div>
      {block.ctaTarget === 'url' && (
        <Field label="URL du bouton" value={block.ctaUrl} onChange={(v) => set({ ctaUrl: v })} />
      )}
    </>
  )
}

export default function BlockEditor({ block, index, total, onChange, onMove, onRemove }: Props) {
  const set = (patch: any) => onChange({ ...block, ...patch })

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700">
          {BLOCK_LABELS[block.type as FunnelBlock['type']] ?? block.type}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
            aria-label="Monter le bloc"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onMove(1)}
            disabled={index === total - 1}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
            aria-label="Descendre le bloc"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
            aria-label="Supprimer le bloc"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <label className="mb-4 flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={block.gated ?? false}
          onChange={(e) => set({ gated: e.target.checked })}
          className="mt-0.5 h-4 w-4 rounded border-slate-300"
        />
        <span>
          Réservé aux inscrits
          <span className="mt-0.5 block text-xs text-slate-500">
            Ce bloc n’est envoyé au navigateur qu’une fois l’email laissé. Avant
            ça, son contenu est absent de la page, y compris de son code source.
          </span>
        </span>
      </label>

      <div className="space-y-3">
        {block.type === 'hero' && (
          <>
            <Field label="Sur-titre" value={block.eyebrow} onChange={(v) => set({ eyebrow: v })} />
            <Field label="Titre" value={block.title} onChange={(v) => set({ title: v })} />
            <TextArea label="Sous-titre" value={block.subtitle} onChange={(v) => set({ subtitle: v })} />
            <Field label="Libellé du bouton" value={block.ctaLabel} onChange={(v) => set({ ctaLabel: v })} />
            <CtaFields block={block} set={set} />
            <VariantField block={block} set={set} />
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={block.logoWatermark ?? false}
                onChange={(e) => set({ logoWatermark: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300"
              />
              Filigrane « OsteoUpgrade × MyOsteoFlow » en fond
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={block.compact ?? false}
                onChange={(e) => set({ compact: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300"
              />
              Accroche compacte (le bloc suivant se voit dès l’arrivée sur téléphone)
            </label>
            <ImageField
              label="Image d’illustration (facultative)"
              value={block.imageUrl}
              onChange={(imageUrl) => set({ imageUrl })}
              hint="Affichée sous le bouton, dans l’accroche."
            />
          </>
        )}

        {block.type === 'video' && (
          <>
            <Field label="Titre" value={block.title} onChange={(v) => set({ title: v })} />
            <Field
              label="URL d’intégration"
              value={block.embedUrl}
              onChange={(v) => set({ embedUrl: v })}
              placeholder="https://player.vimeo.com/video/123456789"
            />
            <p className="text-xs text-slate-400">
              Vimeo ou YouTube. Le lien du bouton Partager convient, il est converti en lien
              d’intégration à l’enregistrement.
            </p>
            <Field label="Légende" value={block.caption} onChange={(v) => set({ caption: v })} />
          </>
        )}

        {block.type === 'benefits' && (
          <>
            <Field label="Titre de section" value={block.title} onChange={(v) => set({ title: v })} />
            <RepeatableField
              label="Bénéfices"
              items={block.items}
              onChange={(items) => set({ items })}
              fields={[
                { key: 'title', label: 'Titre' },
                { key: 'text', label: 'Description', multiline: true },
              ]}
              addLabel="Ajouter un bénéfice"
            />
          </>
        )}

        {block.type === 'testimonials' && (
          <>
            <Field label="Titre de section" value={block.title} onChange={(v) => set({ title: v })} />
            <RepeatableField
              label="Témoignages"
              items={block.items}
              onChange={(items) => set({ items })}
              fields={[
                { key: 'quote', label: 'Témoignage', multiline: true },
                { key: 'author', label: 'Auteur' },
                { key: 'role', label: 'Fonction / ville' },
              ]}
              addLabel="Ajouter un témoignage"
            />
          </>
        )}

        {block.type === 'curriculum' && (
          <>
            <Field label="Titre de section" value={block.title} onChange={(v) => set({ title: v })} />
            <Field label="Sous-titre" value={block.subtitle} onChange={(v) => set({ subtitle: v })} />
            <div>
              <Label>Modules</Label>
              <div className="space-y-3">
                {(block.modules ?? []).map((module: any, i: number) => (
                  <div key={i} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-500">Module {i + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          set({ modules: (block.modules ?? []).filter((_: any, j: number) => j !== i) })
                        }
                        className="text-xs font-medium text-red-600 hover:underline"
                      >
                        Retirer
                      </button>
                    </div>
                    <div className="space-y-2">
                      <input
                        type="text"
                        value={module.title ?? ''}
                        onChange={(e) => {
                          const modules = [...(block.modules ?? [])]
                          modules[i] = { ...modules[i], title: e.target.value }
                          set({ modules })
                        }}
                        placeholder="Titre du module"
                        className={inputClass}
                      />
                      <textarea
                        value={module.description ?? ''}
                        onChange={(e) => {
                          const modules = [...(block.modules ?? [])]
                          modules[i] = { ...modules[i], description: e.target.value }
                          set({ modules })
                        }}
                        placeholder="Description"
                        rows={2}
                        className={inputClass}
                      />
                      <textarea
                        value={(module.lessons ?? []).join('\n')}
                        onChange={(e) => {
                          const modules = [...(block.modules ?? [])]
                          modules[i] = {
                            ...modules[i],
                            lessons: e.target.value
                              .split('\n')
                              .map((l) => l.trim())
                              .filter(Boolean),
                          }
                          set({ modules })
                        }}
                        placeholder="Leçons : une par ligne"
                        rows={3}
                        className={inputClass}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => set({ modules: [...(block.modules ?? []), { lessons: [] }] })}
                className="mt-2 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-blue-400 hover:text-blue-600"
              >
                + Ajouter un module
              </button>
            </div>
          </>
        )}

        {block.type === 'pricing' && (
          <>
            <Field label="Titre de section" value={block.title} onChange={(v) => set({ title: v })} />
            <Field label="Sous-titre" value={block.subtitle} onChange={(v) => set({ subtitle: v })} />
            <div className="grid gap-3 sm:grid-cols-2">
              <AmountField
                label="Prix barré (€)"
                value={block.originalAmount}
                onChange={(v) => set({ originalAmount: v })}
              />
              <AmountField label="Prix affiché (€)" value={block.amount} onChange={(v) => set({ amount: v })} />
            </div>
            <p className="text-xs text-slate-400">
              Ces montants sont <strong>affichés</strong>. Le montant facturé reste celui de l’offre Stripe
              choisie plus haut.
            </p>
            <Field label="Mention sous le prix" value={block.priceNote} onChange={(v) => set({ priceNote: v })} />
            <LinesField
              label="Ce qui est inclus"
              value={block.features}
              onChange={(features) => set({ features })}
            />
            <Field label="Libellé du bouton" value={block.ctaLabel} onChange={(v) => set({ ctaLabel: v })} />
            <div>
              <Label>Offre de ce bloc</Label>
              <select
                value={block.planType ?? ''}
                onChange={(e) => set({ planType: e.target.value })}
                className={inputClass}
              >
                <option value="">Celle du funnel</option>
                {PLAN_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-slate-400">
                À renseigner seulement pour afficher deux tarifs différents sur la même page.
              </p>
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={block.highlighted ?? false}
                onChange={(e) => set({ highlighted: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300"
              />
              Mettre ce tarif en avant
            </label>
          </>
        )}

        {block.type === 'guarantee' && (
          <>
            <Field label="Titre" value={block.title} onChange={(v) => set({ title: v })} />
            <TextArea label="Texte" value={block.text} onChange={(v) => set({ text: v })} rows={4} />
          </>
        )}

        {block.type === 'faq' && (
          <>
            <Field label="Titre de section" value={block.title} onChange={(v) => set({ title: v })} />
            <RepeatableField
              label="Questions"
              items={block.items}
              onChange={(items) => set({ items })}
              fields={[
                { key: 'question', label: 'Question' },
                { key: 'answer', label: 'Réponse', multiline: true },
              ]}
              addLabel="Ajouter une question"
            />
          </>
        )}

        {block.type === 'cta' && (
          <>
            <Field label="Titre" value={block.title} onChange={(v) => set({ title: v })} />
            <TextArea label="Texte" value={block.text} onChange={(v) => set({ text: v })} />
            <Field label="Libellé du bouton" value={block.ctaLabel} onChange={(v) => set({ ctaLabel: v })} />
            <CtaFields block={block} set={set} />
            <VariantField block={block} set={set} />
          </>
        )}

        {block.type === 'optin' && (
          <>
            <Field label="Titre" value={block.title} onChange={(v) => set({ title: v })} />
            <TextArea label="Texte" value={block.text} onChange={(v) => set({ text: v })} />
            <Field
              label="Libellé du bouton"
              value={block.buttonLabel}
              onChange={(v) => set({ buttonLabel: v })}
            />
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={block.askName ?? true}
                onChange={(e) => set({ askName: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300"
              />
              Demander le prénom
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={block.askLastName ?? false}
                onChange={(e) => set({ askLastName: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300"
              />
              Demander le nom
            </label>
            <TextArea
              label="Mention de consentement"
              value={block.consentText}
              onChange={(v) => set({ consentText: v })}
              rows={2}
              hint="Laissez vide pour la mention par défaut (RGPD + désinscription)."
            />
            <Field
              label="Message de confirmation"
              value={block.successMessage}
              onChange={(v) => set({ successMessage: v })}
            />
          </>
        )}

        {block.type === 'image' && (
          <>
            <ImageField
              label="Image"
              value={block.imageUrl}
              onChange={(imageUrl) => set({ imageUrl })}
            />
            <Field
              label="Texte alternatif"
              value={block.alt}
              onChange={(v) => set({ alt: v })}
              placeholder="Ce que montre l’image"
            />
            <p className="text-xs text-slate-400">
              Lu par les lecteurs d’écran et affiché si l’image ne charge pas.
            </p>
            <Field label="Légende" value={block.caption} onChange={(v) => set({ caption: v })} />
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={block.full ?? false}
                onChange={(e) => set({ full: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300"
              />
              Pleine largeur (sinon centrée dans la colonne de lecture)
            </label>
          </>
        )}

        {block.type === 'teaser' && (
          <>
            <Field label="Titre" value={block.title} onChange={(v) => set({ title: v })} />
            <TextArea label="Texte" value={block.text} onChange={(v) => set({ text: v })} rows={2} />
            <div>
              <Label>Nombre de cartes verrouillées</Label>
              <input
                type="number"
                min={1}
                max={24}
                value={block.count ?? 7}
                onChange={(e) => set({ count: Number(e.target.value) })}
                className={inputClass}
              />
              <p className="mt-1 text-xs text-slate-400">
                En général, le nombre de vidéos réservées.
              </p>
            </div>
            <LinesField
              label="Repères de format"
              value={block.meta}
              onChange={(meta) => set({ meta })}
              hint="Une par ligne. Le format, jamais le contenu : « 7 vidéos », « 21 minutes », « Offert »."
            />
            <LinesField
              label="Vignettes des vidéos"
              value={block.thumbnails}
              onChange={(thumbnails) => set({ thumbnails })}
              hint="Une URL https par ligne, dans l’ordre des cartes. Elles s’affichent floutées derrière le cadenas. Vide : la carte reste une silhouette neutre."
            />
            <Field
              label="Libellé du bouton"
              value={block.ctaLabel}
              onChange={(v) => set({ ctaLabel: v })}
            />
          </>
        )}

        {block.type === 'cas' && (
          <>
            <Field label="Titre" value={block.title} onChange={(v) => set({ title: v })} />
            <TextArea label="Texte" value={block.text} onChange={(v) => set({ text: v })} rows={2} />
            <Field
              label="Identifiant de l’activité"
              value={block.activiteId}
              onChange={(v) => set({ activiteId: v })}
              placeholder="b07f8f10-d92a-4b12-8002-b5b8048eb71f"
            />
            <p className="text-xs text-slate-400">
              Une scène à choix d’un parcours publié de l’Académie. Elle devient jouable par tous
              les visiteurs qui voient ce bloc.
            </p>
            <Field
              label="Bouton vers le formulaire (facultatif)"
              value={block.ctaLabel}
              onChange={(v) => set({ ctaLabel: v })}
            />
          </>
        )}

        {block.type === 'text' && (
          <>
            <Field label="Titre de section" value={block.title} onChange={(v) => set({ title: v })} />
            <TextArea
              label="Texte"
              value={block.body}
              onChange={(v) => set({ body: v })}
              rows={6}
              hint="Les sauts de ligne sont conservés. Le HTML n’est pas interprété."
            />
          </>
        )}
      </div>
    </div>
  )
}

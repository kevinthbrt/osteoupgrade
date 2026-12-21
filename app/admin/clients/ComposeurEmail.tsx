'use client'

import { useEffect, useRef, useState } from 'react'
import { Send, X, Loader2, MessageSquareQuote, Mail, Sparkles } from 'lucide-react'
import {
  EMAIL_CATEGORIES,
  EMAIL_CATEGORY_LABELS,
  SURVEY_DEFINITIONS,
  SURVEY_KINDS,
  type EmailCategory,
  type SurveyKind,
} from '@/lib/customer-tracking'

export type Destinataire = { id: string; email: string; full_name?: string | null }

/**
 * Composeur d'email de la fiche client.
 *
 * Deux modes distincts plutôt qu'un éditeur libre :
 *   * un message écrit à la main, avec trois champs de fusion ;
 *   * une enquête, qui crée un lien de réponse personnel par destinataire.
 *
 * Le second n'est pas un simple gabarit : c'est lui qui produit les réponses
 * remontées dans l'onglet « Réponses ». Un email de relance écrit à la main
 * qui poserait la même question ne serait jamais rattaché à rien.
 */
export default function ComposeurEmail({
  destinataires,
  suggestion,
  brouillonAuto = false,
  onClose,
  onSent,
}: {
  destinataires: Destinataire[]
  suggestion?: SurveyKind | null
  /**
   * Demande un brouillon à Claude dès l'ouverture. Utilisé par la file
   * « À traiter » : c'est la page blanche qui bloquait les relances, pas
   * l'envoi.
   */
  brouillonAuto?: boolean
  onClose: () => void
  onSent: (resume: string) => void
}) {
  const [mode, setMode] = useState<'message' | 'enquete'>(suggestion ? 'enquete' : 'message')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [category, setCategory] = useState<EmailCategory>('relance')
  const [surveyKind, setSurveyKind] = useState<SurveyKind>(suggestion || 'satisfaction')
  const [ctaLabel, setCtaLabel] = useState('')
  const [ctaUrl, setCtaUrl] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const [erreur, setErreur] = useState<string | null>(null)

  const [redaction, setRedaction] = useState(false)
  const [angle, setAngle] = useState<string | null>(null)
  const [consigne, setConsigne] = useState('')
  const unSeul = destinataires.length === 1
  const dejaDemande = useRef(false)

  /**
   * Brouillon écrit par Claude à partir de la fiche complète du client :
   * signal, usage, chronologie, mails déjà reçus (séquences comprises) et
   * s'ils ont été lus. Il remplit les champs, rien de plus : l'envoi reste
   * un geste de l'équipe, après relecture.
   */
  const rediger = async (pourMode: 'message' | 'enquete' = mode) => {
    if (!unSeul) return
    setRedaction(true)
    setErreur(null)
    try {
      const res = await fetch('/api/admin/customers/brouillon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: destinataires[0].id,
          mode: pourMode,
          surveyKind: pourMode === 'enquete' ? surveyKind : undefined,
          consigne: consigne.trim() || undefined,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || 'Claude n’a pas pu rédiger ce brouillon')
      const b = json.brouillon
      setAngle(b.angle || null)
      setMessage(b.message || '')
      setSubject(b.objet || '')
      setCtaLabel(pourMode === 'message' ? b.bouton_libelle || '' : '')
      setCtaUrl(pourMode === 'message' ? b.bouton_lien || '' : '')
    } catch (e: any) {
      setErreur(e.message)
    } finally {
      setRedaction(false)
    }
  }

  /**
   * Changer de format après un brouillon de Claude le fait réécrire pour ce
   * format : un corps de message ne fait pas une introduction d'enquête, et
   * l'inverse. Sans brouillon, on repart de champs vides.
   */
  const changerMode = (nouveau: 'message' | 'enquete') => {
    if (nouveau === mode) return
    setMode(nouveau)
    if (angle && unSeul) {
      rediger(nouveau)
    } else {
      setMessage('')
      setSubject('')
    }
  }

  useEffect(() => {
    if (brouillonAuto && unSeul && !dejaDemande.current) {
      dejaDemande.current = true
      rediger(suggestion ? 'enquete' : 'message')
    }
    // Une seule fois à l'ouverture.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const def = SURVEY_DEFINITIONS[surveyKind]
  const pret = mode === 'enquete' ? true : Boolean(subject.trim() && message.trim())

  const envoyer = async () => {
    setEnvoi(true)
    setErreur(null)
    try {
      const res = await fetch('/api/admin/customers/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userIds: destinataires.map((d) => d.id),
          mode,
          subject: subject.trim() || undefined,
          message: message.trim() || undefined,
          category,
          surveyKind: mode === 'enquete' ? surveyKind : undefined,
          ctaLabel: mode === 'message' ? ctaLabel : undefined,
          ctaUrl: mode === 'message' ? ctaUrl : undefined,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || "L'envoi a échoué")

      const echecs = json.echecs?.length
        ? ` ${json.echecs.length} échec(s) : ${json.echecs.map((e: any) => e.email).join(', ')}`
        : ''
      onSent(`${json.envoyes}/${json.total} email(s) envoyé(s).${echecs}`)
    } catch (e: any) {
      setErreur(e.message)
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/50 backdrop-blur-sm flex items-start justify-center overflow-y-auto p-4 md:p-8">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden my-auto">
        <div className="bg-gradient-to-r from-violet-600 to-purple-600 px-6 py-4 flex items-center justify-between">
          <div>
            <h3 className="text-white font-bold text-lg">Écrire aux clients</h3>
            <p className="text-violet-100 text-xs mt-0.5">
              {destinataires.length === 1
                ? destinataires[0].email
                : `${destinataires.length} destinataires sélectionnés`}
            </p>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          {/* Claude : ce qu'il propose et pourquoi, avant tout le reste. */}
          {unSeul && (
            <div className="rounded-xl bg-violet-50 border border-violet-100 p-4 space-y-3">
              {redaction ? (
                <p className="text-sm text-violet-900 inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Claude lit la fiche et rédige{' '}
                  {mode === 'enquete' ? "l'introduction de l'enquête" : 'le message'}…
                </p>
              ) : angle ? (
                <div className="text-sm text-violet-950 space-y-1">
                  <p className="font-semibold inline-flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4" />
                    Claude propose {mode === 'enquete' ? 'une enquête' : 'un message personnel'}
                  </p>
                  <p className="text-violet-900/80">{angle}</p>
                </div>
              ) : (
                <p className="text-sm text-violet-900">
                  Claude peut rédiger ce mail à partir de la fiche : signal, usage, historique, mails déjà reçus et
                  lus ou non.
                </p>
              )}
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  value={consigne}
                  onChange={(e) => setConsigne(e.target.value)}
                  placeholder="Consigne facultative : proposer un appel, plus court, ton plus direct…"
                  className="flex-1 rounded-lg border border-violet-200 bg-white px-3 py-2 text-sm"
                />
                <button
                  onClick={() => rediger()}
                  disabled={redaction}
                  className="px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 disabled:opacity-60 inline-flex items-center justify-center gap-2 shrink-0"
                >
                  <Sparkles className="h-4 w-4" />
                  {angle ? 'Réécrire' : 'Rédiger avec Claude'}
                </button>
              </div>
              <p className="text-[11px] text-violet-700/70">
                Rien ne part sans vous : relisez, modifiez, complétez les passages [À COMPLÉTER], puis envoyez.
              </p>
            </div>
          )}

          {/* Format : deux usages distincts, expliqués plutôt que nommés. */}
          <div>
            <div className="flex gap-2">
              {([
                ['message', Mail, 'Message personnel'],
                ['enquete', MessageSquareQuote, 'Enquête'],
              ] as const).map(([cle, Icone, libelle]) => (
                <button
                  key={cle}
                  onClick={() => changerMode(cle)}
                  disabled={redaction}
                  className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all flex items-center justify-center gap-2 disabled:opacity-60 ${
                    mode === cle
                      ? 'bg-violet-600 text-white border-violet-500'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-violet-300'
                  }`}
                >
                  <Icone className="h-4 w-4" /> {libelle}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500 mt-2">
              {mode === 'message'
                ? 'Un email écrit librement. Le client vous répond par email, la réponse arrive dans la boîte mail.'
                : "Une question précise, avec un lien pour répondre en un clic, sans se connecter. Les réponses sont classées dans l'onglet « Réponses »."}
            </p>
          </div>

          {mode === 'enquete' ? (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Sujet</label>
                <input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={def.subject}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Introduction</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  placeholder={def.intro}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Question posée</label>
                <select
                  value={surveyKind}
                  onChange={(e) => setSurveyKind(e.target.value as SurveyKind)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                >
                  {SURVEY_KINDS.map((k) => (
                    <option key={k} value={k}>
                      {SURVEY_DEFINITIONS[k].label}
                    </option>
                  ))}
                </select>
                <div className="mt-2 rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-sm text-slate-700 space-y-2">
                  <p className="font-semibold text-slate-900">{def.question}</p>
                  {def.choices.length > 0 && (
                    <ul className="text-xs text-slate-600 list-disc list-inside space-y-0.5">
                      {def.choices.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  )}
                  {def.askRating && <p className="text-xs text-slate-600">Une note de 1 à 5 est demandée.</p>}
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5">
                  La question et ses choix restent fixes : c'est ce qui permet de comparer les réponses entre clients
                  et de classer les motifs les plus cités.
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">Sujet</label>
                  <input
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Une question sur votre essai, {{prenom}}"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">Catégorie</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as EmailCategory)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                  >
                    {EMAIL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {EMAIL_CATEGORY_LABELS[c]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Message</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={8}
                  placeholder={"Bonjour,\n\nVous avez essayé MyOsteoflow le mois dernier..."}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-mono"
                />
                <p className="text-xs text-slate-400 mt-1.5">
                  Champs de fusion disponibles : <code>{'{{prenom}}'}</code>, <code>{'{{nom}}'}</code>,{' '}
                  <code>{'{{offre}}'}</code>. Le gabarit maison (bandeau violet, pied de page, lien de
                  désinscription) est ajouté automatiquement.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                    Bouton (facultatif)
                  </label>
                  <input
                    value={ctaLabel}
                    onChange={(e) => setCtaLabel(e.target.value)}
                    placeholder="Reprendre mon abonnement"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">Lien du bouton</label>
                  <input
                    value={ctaUrl}
                    onChange={(e) => setCtaUrl(e.target.value)}
                    placeholder="https://www.osteo-upgrade.fr/settings"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>
            </>
          )}

          {erreur && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{erreur}</p>
          )}
        </div>

        <div className="border-t border-slate-100 px-6 py-4 flex items-center justify-between gap-3">
          <p className="text-xs text-slate-400">
            {destinataires.length > 1
              ? `Un email distinct part vers chacun des ${destinataires.length} destinataires.`
              : 'Envoi transactionnel, avec suivi des ouvertures.'}
          </p>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100">
              Annuler
            </button>
            <button
              onClick={envoyer}
              disabled={envoi || redaction || !pret}
              className="px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 disabled:opacity-50 inline-flex items-center gap-2"
            >
              {envoi ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Envoyer
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

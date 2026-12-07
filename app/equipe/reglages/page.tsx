'use client'

import { useEffect, useState } from 'react'
import { BellOff, BellRing, Laptop, Moon, Smartphone, Sparkles } from 'lucide-react'
import { NOTIF_CATEGORIE_LABELS, NOTIF_CATEGORIES } from '@/lib/equipe'
import { activerPush, desactiverPush, estInstallee, estIos, etatPush, type EtatPush } from '@/components/equipe/push-client'
import { api, Bouton, Carte, champ, Chargement, EnTete } from '@/components/equipe/ui'
import InstallerApp from '@/components/equipe/InstallerApp'

function Notifications() {
  const [etat, setEtat] = useState<EtatPush | null>(null)
  const [serveur, setServeur] = useState<any>(null)
  const [prefs, setPrefs] = useState<any>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [occupe, setOccupe] = useState(false)

  useEffect(() => {
    etatPush().then(setEtat)
    api('/api/equipe/push').then(setServeur)
    api('/api/equipe/preferences').then((d) => setPrefs(d.preferences))
  }, [])

  async function sauver(maj: any) {
    const p = { ...prefs, ...maj }
    setPrefs(p)
    await api('/api/equipe/preferences', { method: 'PUT', body: p })
  }

  async function activer() {
    if (!serveur?.cle) return
    setOccupe(true)
    setMessage(null)
    try {
      const e = await activerPush(serveur.cle)
      setEtat(e)
      if (e === 'actif') {
        const t = await api('/api/equipe/push/test', { method: 'POST' })
        setMessage(t.envoyes ? 'Notification d’essai envoyée.' : 'Appareil enregistré, mais la notification d’essai n’est pas partie.')
        api('/api/equipe/push').then(setServeur)
      }
    } catch (err: any) {
      setMessage(err?.message || 'Activation impossible.')
    } finally {
      setOccupe(false)
    }
  }

  if (!etat || !prefs) return <Chargement />

  return (
    <Carte titre={<span className="inline-flex items-center gap-2"><BellRing className="h-4 w-4 text-violet-600" /> Notifications</span>}>
      <div className="space-y-5">
        <div className="rounded-2xl bg-slate-50 p-4">
          <p className="text-sm font-medium text-slate-800 flex items-center gap-2">
            {estIos() ? <Smartphone className="h-4 w-4" /> : <Laptop className="h-4 w-4" />} Cet appareil
          </p>
          {serveur && !serveur.disponible && (
            <p className="mt-2 text-sm text-amber-700">
              Les clés de notification ne sont pas encore configurées sur le serveur (NEXT_PUBLIC_VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY). Voir docs/EQUIPE.md.
            </p>
          )}
          {etat === 'actif' && (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="text-sm text-emerald-700">Notifications activées.</span>
              <Bouton variante="secondaire" className="!py-1.5 !text-xs" onClick={() => api('/api/equipe/push/test', { method: 'POST' }).then((t) => setMessage(t.envoyes ? 'Notification d’essai envoyée.' : 'Rien n’est parti.'))}>
                Envoyer un essai
              </Bouton>
              <Bouton
                variante="discret"
                className="!py-1.5 !text-xs"
                onClick={async () => {
                  await desactiverPush()
                  setEtat('inactif')
                }}
              >
                <BellOff className="h-3.5 w-3.5" /> Désactiver ici
              </Bouton>
            </div>
          )}
          {etat === 'inactif' && (
            <div className="mt-2">
              <Bouton onClick={activer} occupe={occupe} disabled={!serveur?.disponible}>
                Activer les notifications ici
              </Bouton>
            </div>
          )}
          {etat === 'refuse' && <p className="mt-2 text-sm text-rose-700">Les notifications sont bloquées pour ce site dans le navigateur. Autorisez-les dans les réglages du navigateur, puis revenez ici.</p>}
          {etat === 'ios-a-installer' && (
            <div className="mt-2 text-sm text-slate-700 space-y-1">
              <p>Sur iPhone, les notifications ne marchent que depuis l’application installée :</p>
              <ol className="list-decimal pl-5 space-y-0.5">
                <li>Ouvrez cette page dans Safari.</li>
                <li>Touchez le bouton Partager, puis « Sur l’écran d’accueil ».</li>
                <li>Ouvrez « Équipe » depuis l’écran d’accueil et revenez sur Réglages.</li>
              </ol>
            </div>
          )}
          {etat === 'indisponible' && <p className="mt-2 text-sm text-slate-600">Ce navigateur ne gère pas les notifications push.</p>}
          {message && <p className="mt-2 text-sm text-slate-600">{message}</p>}
          {serveur?.appareils?.length > 0 && (
            <p className="mt-3 text-xs text-slate-400">
              {serveur.appareils.length} appareil(s) abonné(s) pour vous.
              {!estInstallee() && !estIos() && ' Astuce : installez l’espace équipe comme une application (icône d’installation dans la barre d’adresse de Chrome ou Edge).'}
            </p>
          )}
        </div>

        <div>
          <p className="text-sm font-medium text-slate-800 mb-2">Ce qui vous prévient</p>
          <div className="grid sm:grid-cols-2 gap-2">
            {NOTIF_CATEGORIES.map((c) => {
              const coupee = prefs.muted_categories?.includes(c)
              return (
                <label key={c} className={`flex items-start gap-3 rounded-xl border p-3 cursor-pointer ${coupee ? 'border-slate-200 bg-white' : 'border-violet-200 bg-violet-50/50'}`}>
                  <input
                    type="checkbox"
                    checked={!coupee}
                    onChange={(e) =>
                      sauver({
                        muted_categories: e.target.checked ? prefs.muted_categories.filter((x: string) => x !== c) : [...(prefs.muted_categories || []), c],
                      })
                    }
                    className="mt-0.5 accent-violet-600"
                  />
                  <span>
                    <span className="block text-sm font-medium text-slate-800">{NOTIF_CATEGORIE_LABELS[c].label}</span>
                    <span className="block text-xs text-slate-500">{NOTIF_CATEGORIE_LABELS[c].description}</span>
                  </span>
                </label>
              )
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
          <Moon className="h-4 w-4 text-slate-500" /> Pas de notification entre
          <select value={prefs.quiet_start ?? ''} onChange={(e) => sauver({ quiet_start: e.target.value === '' ? null : Number(e.target.value) })} className="rounded-lg border border-slate-200 px-2 py-1">
            <option value="">(jamais)</option>
            {Array.from({ length: 24 }, (_, h) => (
              <option key={h} value={h}>
                {h} h
              </option>
            ))}
          </select>
          et
          <select value={prefs.quiet_end ?? ''} onChange={(e) => sauver({ quiet_end: e.target.value === '' ? null : Number(e.target.value) })} className="rounded-lg border border-slate-200 px-2 py-1">
            <option value="">(jamais)</option>
            {Array.from({ length: 24 }, (_, h) => (
              <option key={h} value={h}>
                {h} h
              </option>
            ))}
          </select>
          <span className="text-xs text-slate-400">(le point du matin, les relances et les publications à l’heure passent quand même)</span>
        </div>
      </div>
    </Carte>
  )
}


const ISSUES: Record<string, { label: string; classes: string }> = {
  envoyee: { label: 'Envoyée', classes: 'bg-emerald-50 text-emerald-700' },
  refusee: { label: 'Refusée par le téléphone', classes: 'bg-rose-50 text-rose-700' },
  expiree: { label: 'Appareil désabonné', classes: 'bg-rose-50 text-rose-700' },
  categorie_coupee: { label: 'Catégorie coupée', classes: 'bg-slate-100 text-slate-600' },
  silence: { label: 'Heure de silence', classes: 'bg-slate-100 text-slate-600' },
  aucun_appareil: { label: 'Aucun appareil', classes: 'bg-amber-50 text-amber-800' },
  cles_absentes: { label: 'Clés absentes', classes: 'bg-amber-50 text-amber-800' },
}

/**
 * Ce qui est parti vers vos appareils, et ce qui ne l'a pas été. « Envoyée »
 * veut dire acceptée par Apple ou Google : si rien ne s'est affiché, c'est
 * côté téléphone (mode Concentration, notifications de l'app coupées).
 */
function Journal() {
  const [lignes, setLignes] = useState<any[] | null>(null)
  useEffect(() => {
    api('/api/equipe/push/journal').then((d) => setLignes(d.journal)).catch(() => setLignes([]))
  }, [])
  return (
    <Carte titre="Dernières notifications">
      <p className="text-xs text-slate-500 mb-3">
        « Envoyée » signifie acceptée par Apple ou Google. Si elle ne s’est pas affichée, regardez du côté du téléphone : mode Concentration, notifications de l’application « Équipe » dans les réglages du téléphone.
      </p>
      {!lignes ? (
        <Chargement />
      ) : lignes.length === 0 ? (
        <p className="text-sm text-slate-400">Aucune notification enregistrée pour l’instant.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {lignes.map((l) => (
            <li key={l.id} className="py-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
              <span className="text-xs text-slate-400 w-28 shrink-0">
                {new Date(l.created_at).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
              </span>
              <span className="flex-1 min-w-0 truncate text-slate-700">{l.titre}</span>
              {l.appareil && <span className="text-xs text-slate-400">{l.appareil}</span>}
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${(ISSUES[l.issue] || ISSUES.refusee).classes}`} title={l.detail || ''}>
                {(ISSUES[l.issue] || { label: l.issue }).label}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Carte>
  )
}

function GuideTon() {
  const [r, setR] = useState<any>(null)
  const [texte, setTexte] = useState('')
  const [ok, setOk] = useState(false)
  useEffect(() => {
    api('/api/equipe/reglages').then((d) => {
      setR(d)
      setTexte(d.reglages.guide_ton || '')
    })
  }, [])
  if (!r) return null
  return (
    <Carte titre={<span className="inline-flex items-center gap-2"><Sparkles className="h-4 w-4 text-violet-600" /> Guide de ton (brouillons IA)</span>}>
      {!r.iaDisponible && <p className="text-sm text-amber-700 mb-2">ANTHROPIC_API_KEY absente : les brouillons IA sont indisponibles.</p>}
      <p className="text-xs text-slate-500 mb-2">Ce que Claude doit savoir pour écrire comme vous : public, ton, tutoiement ou vouvoiement, ce qu’on ne dit jamais, l’appel à l’action habituel.</p>
      <textarea value={texte} onChange={(e) => setTexte(e.target.value)} rows={9} className={champ} />
      <div className="mt-2 flex items-center justify-between gap-2">
        <label className="text-sm text-slate-600 flex items-center gap-2">
          <input
            type="checkbox"
            checked={r.reglages.ai_enabled !== false}
            onChange={(e) => setR({ ...r, reglages: { ...r.reglages, ai_enabled: e.target.checked } })}
            className="accent-violet-600"
          />
          Brouillons IA activés
        </label>
        <Bouton
          onClick={async () => {
            await api('/api/equipe/reglages', { method: 'PUT', body: { guide_ton: texte, ai_enabled: r.reglages.ai_enabled !== false } })
            setOk(true)
            setTimeout(() => setOk(false), 2000)
          }}
        >
          {ok ? 'Enregistré' : 'Enregistrer'}
        </Bouton>
      </div>
    </Carte>
  )
}

function MonRole() {
  const [prefs, setPrefs] = useState<any>(null)
  useEffect(() => {
    api('/api/equipe/preferences').then((d) => setPrefs(d.preferences))
  }, [])
  if (!prefs) return null
  return (
    <Carte titre="Mon rôle">
      <input
        defaultValue={prefs.role_title || ''}
        onBlur={(e) => api('/api/equipe/preferences', { method: 'PUT', body: { ...prefs, role_title: e.target.value } })}
        placeholder="Ex. : Produit et contenu"
        className={champ}
      />
    </Carte>
  )
}

export default function Reglages() {
  return (
    <div className="space-y-6">
      
      <InstallerApp />
      <Notifications />
      <Journal />
      <GuideTon />
      <MonRole />
    </div>
  )
}

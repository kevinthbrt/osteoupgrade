'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import AuthLayout from '@/components/AuthLayout'
import { Check, Copy, Loader2, Send, TrendingUp, Users, Wallet } from 'lucide-react'

/**
 * Espace du partenaire apporteur : son code, ses filleuls, ses commissions
 * (acquises et en attente), ses relevés trimestriels et le signalement
 * préalable d'un prospect. Les montants viennent de /api/apporteur, qui les
 * recalcule depuis Stripe.
 */

const euros = (c: number) => (c / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })
const date = (j: string | null) => (j ? new Date(`${j}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '')
function trimestre(t: string) {
  const [a, m] = t.split('-').map(Number)
  return `${Math.floor((m - 1) / 3) + 1}${m === 1 ? 'er' : 'e'} trimestre ${a}`
}

export default function EspaceApporteur() {
  const router = useRouter()
  const [d, setD] = useState<any>(null)
  const [absent, setAbsent] = useState(false)
  const [copie, setCopie] = useState(false)
  const [prospect, setProspect] = useState({ nom: '', email: '', consentement: false })
  const [envoi, setEnvoi] = useState<{ etat: 'idle' | 'envoi' | 'ok' | 'erreur'; message?: string }>({ etat: 'idle' })

  const charger = () =>
    fetch('/api/apporteur', { cache: 'no-store' }).then(async (r) => {
      if (r.status === 401) return router.push('/auth')
      if (!r.ok) return setAbsent(true)
      setD(await r.json())
    })
  useEffect(() => {
    charger()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function signaler(e: React.FormEvent) {
    e.preventDefault()
    setEnvoi({ etat: 'envoi' })
    const r = await fetch('/api/apporteur', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(prospect) })
    const res = await r.json().catch(() => ({}))
    if (!r.ok) return setEnvoi({ etat: 'erreur', message: res.error || 'Le signalement n’a pas pu être enregistré.' })
    setEnvoi({ etat: 'ok' })
    setProspect({ nom: '', email: '', consentement: false })
    charger()
  }

  if (absent) {
    return (
      <AuthLayout>
        <div className="max-w-xl mx-auto py-16 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Espace apporteur</h1>
          <p className="mt-3 text-slate-600">Cet espace est réservé aux partenaires apporteurs sous contrat. Pour recommander la plateforme, votre code de parrainage est dans la page Parrainage.</p>
          <Link href="/parrainage" className="mt-6 inline-block px-4 py-2 rounded-xl bg-violet-600 text-white font-semibold">
            Voir mon parrainage
          </Link>
        </div>
      </AuthLayout>
    )
  }

  if (!d) {
    return (
      <AuthLayout>
        <div className="flex items-center justify-center h-96">
          <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
        </div>
      </AuthLayout>
    )
  }

  const c = d.calcul
  const lien = typeof window !== 'undefined' && c.code ? `${window.location.origin}/settings/subscription?ref=${c.code}` : ''

  return (
    <AuthLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="rounded-3xl bg-violet-700 bg-gradient-to-br from-violet-500 to-violet-700 text-white p-6 md:p-8 shadow-xl">
          <p className="text-violet-100 text-sm font-medium flex items-center gap-2">
            <TrendingUp className="h-4 w-4" /> Partenaire apporteur
          </p>
          <h1 className="text-3xl font-bold mt-1">Mon espace apporteur</h1>
          <p className="text-violet-100 text-sm mt-2 max-w-2xl">
            Pour chaque confrère qui s’abonne avec votre code, vous touchez {String(d.fiche.taux_pct).replace('.', ',')} % du montant hors taxes qu’il paie pendant ses {d.fiche.duree_mois} premiers mois. Une commission est acquise 30 jours après le paiement.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="text-4xl font-bold font-mono tracking-widest">{c.code || '...'}</span>
            {c.code && (
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(lien || c.code)
                  setCopie(true)
                  setTimeout(() => setCopie(false), 2000)
                }}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white text-violet-700 text-sm font-semibold"
              >
                {copie ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copie ? 'Lien copié' : 'Copier mon lien'}
              </button>
            )}
          </div>
          {!c.codeActif && <p className="mt-3 text-sm bg-white/15 rounded-xl px-3 py-2">Votre code n’est pas actif. Contactez-nous.</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { icone: Wallet, libelle: 'À vous verser', valeur: euros(c.totaux.resteDu), detail: 'commissions acquises, pas encore réglées' },
            { icone: TrendingUp, libelle: 'En cours d’acquisition', valeur: euros(c.totaux.enAttente), detail: 'paiements de moins de 30 jours' },
            { icone: Users, libelle: 'Confrères apportés', valeur: String(c.filleuls.length), detail: `${euros(c.totaux.verse)} déjà versés` },
          ].map(({ icone: Icone, libelle, valeur, detail }) => (
            <div key={libelle} className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Icone className="h-4 w-4 text-violet-500" /> {libelle}
              </p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{valeur}</p>
              <p className="text-xs text-slate-400 mt-0.5">{detail}</p>
            </div>
          ))}
        </div>

        <section className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
          <h2 className="font-semibold text-slate-900">Mes relevés</h2>
          <p className="text-sm text-slate-500 mt-1">
            Après chaque trimestre, nous vous envoyons le relevé de vos commissions acquises. Vous nous adressez alors une facture du même montant
            {d.fiche.regime_tva === 'assujetti' ? ', TVA en sus' : ', sans TVA, avec la mention « TVA non applicable, art. L. 223 et s. du code des impositions sur les biens et services »'}. Sous 30 €, le montant est reporté au trimestre suivant.
          </p>
          {c.trimestres.length === 0 ? (
            <p className="text-sm text-slate-400 py-4">Aucune commission acquise pour l’instant.</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {c.trimestres.map((t: any) => (
                <li key={t.trimestre} className="py-2 flex flex-wrap items-center gap-x-4 text-sm">
                  <span className="font-medium text-slate-800 w-44">{trimestre(t.trimestre)}</span>
                  <span className="text-slate-600">acquis {euros(t.acquis)}</span>
                  <span className="text-slate-600">versé {euros(t.verse)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
          <h2 className="font-semibold text-slate-900">Mes commissions</h2>
          {c.lignes.length === 0 ? (
            <p className="text-sm text-slate-400 py-4">Aucun paiement d’un confrère apporté pour l’instant.</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-400">
                    <th className="py-1.5 font-medium">Confrère</th>
                    <th className="py-1.5 font-medium">Offre</th>
                    <th className="py-1.5 font-medium">Payé le</th>
                    <th className="py-1.5 font-medium text-right">Montant HT</th>
                    <th className="py-1.5 font-medium text-right">Commission</th>
                    <th className="py-1.5 font-medium text-right">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {c.lignes.map((l: any) => (
                    <tr key={l.factureId}>
                      <td className="py-1.5 text-slate-700">{l.client}</td>
                      <td className="py-1.5 text-slate-600">{l.offre}</td>
                      <td className="py-1.5 text-slate-500 whitespace-nowrap">{date(l.payeLe)}</td>
                      <td className="py-1.5 text-right text-slate-600">{euros(l.encaisseHt)}</td>
                      <td className="py-1.5 text-right font-semibold text-slate-900">{euros(l.commission)}</td>
                      <td className="py-1.5 text-right text-xs">
                        {l.statut === 'acquise' ? (
                          <span className="text-emerald-700">Acquise</span>
                        ) : l.statut === 'en_attente' ? (
                          <span className="text-amber-700">Le {date(l.acquiseLe)}</span>
                        ) : (
                          <span className="text-slate-400">Remboursé</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
          <h2 className="font-semibold text-slate-900">Signaler un confrère</h2>
          <p className="text-sm text-slate-500 mt-1">
            Un confrère risque d’oublier votre code ? Signalez-le ici : s’il s’abonne dans les {d.delaiSignalementJours} jours, même sans code, il vous est rattaché. Le signalement ne vaut pas pour une personne déjà abonnée.
          </p>
          <form onSubmit={signaler} className="mt-4 grid sm:grid-cols-2 gap-3">
            <input
              required
              value={prospect.nom}
              onChange={(e) => setProspect({ ...prospect, nom: e.target.value })}
              placeholder="Prénom et nom"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              required
              type="email"
              value={prospect.email}
              onChange={(e) => setProspect({ ...prospect, email: e.target.value })}
              placeholder="Son email"
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
            <label className="sm:col-span-2 flex items-start gap-2 text-sm text-slate-600">
              <input type="checkbox" required checked={prospect.consentement} onChange={(e) => setProspect({ ...prospect, consentement: e.target.checked })} className="mt-1 accent-violet-600" />
              Mon confrère a accepté que je vous transmette son nom et son email.
            </label>
            <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={envoi.etat === 'envoi'}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 disabled:opacity-50"
              >
                {envoi.etat === 'envoi' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                Signaler
              </button>
              {envoi.etat === 'ok' && <span className="text-sm text-emerald-700">Signalement enregistré.</span>}
              {envoi.etat === 'erreur' && <span className="text-sm text-rose-700">{envoi.message}</span>}
            </div>
          </form>

          {d.prospects.length > 0 && (
            <ul className="mt-5 divide-y divide-slate-100">
              {d.prospects.map((p: any) => (
                <li key={p.id} className="py-2 flex flex-wrap items-center gap-x-3 text-sm">
                  <span className="text-slate-800">{p.nom}</span>
                  <span className="text-xs text-slate-400">signalé le {date(p.signale_le)}</span>
                  <span className="flex-1" />
                  <span className={`text-xs ${p.statut === 'rattache' ? 'text-emerald-700' : p.statut === 'refuse' ? 'text-slate-400' : 'text-amber-700'}`}>
                    {p.statut === 'rattache' ? 'Rattaché' : p.statut === 'refuse' ? `Non retenu${p.motif_refus ? ` : ${p.motif_refus}` : ''}` : 'En attente'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <p className="text-xs text-slate-400">
          Rappel : les tarifs « Membre Fondateur » ne sont pas ouverts à vos filleuls. Quand vous recommandez la plateforme publiquement, indiquez que vous êtes partenaire rémunéré.
        </p>
      </div>
    </AuthLayout>
  )
}

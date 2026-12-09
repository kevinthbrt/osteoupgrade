'use client'

import { useCallback, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Download, Plus, Repeat, Trash2 } from 'lucide-react'
import { ajouterMois, aujourdhuiParis, debutMois, DEPENSE_CATEGORIE_LABELS, DEPENSE_CATEGORIES, formatEuros, libelleMois, PRODUIT_LABELS, PRODUITS } from '@/lib/equipe'
import { api, Bouton, Carte, champ, Chargement, EnTete, Vide } from '@/components/equipe/ui'

const LIGNES: Record<string, { label: string; couleur: string }> = {
  premium: { label: 'Premium (les deux)', couleur: 'bg-violet-600' },
  osteoupgrade: { label: 'OsteoUpgrade', couleur: 'bg-violet-400' },
  osteoflow: { label: 'MyOsteoflow', couleur: 'bg-sky-500' },
  autre: { label: 'Autre', couleur: 'bg-slate-400' },
}

function Kpi({ libelle, valeur, detail, negatif }: { libelle: string; valeur: string; detail?: string; negatif?: boolean }) {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
      <p className="text-xs text-slate-500">{libelle}</p>
      <p className={`mt-1 text-2xl font-bold ${negatif ? 'text-rose-600' : 'text-slate-900'}`}>{valeur}</p>
      {detail && <p className="text-xs text-slate-400 mt-0.5">{detail}</p>}
    </div>
  )
}

export default function Compta() {
  const [mois, setMois] = useState(debutMois(aujourdhuiParis()))
  const [d, setD] = useState<any>(null)
  const [nouvelle, setNouvelle] = useState<any>(null)
  const [occupe, setOccupe] = useState(false)

  const charger = useCallback(() => {
    setD(null)
    api(`/api/equipe/compta?mois=${mois}`).then(setD)
  }, [mois])
  useEffect(() => charger(), [charger])

  async function ajouterDepense() {
    setOccupe(true)
    try {
      await api('/api/equipe/depenses', { body: nouvelle })
      setNouvelle(null)
      charger()
    } catch (e: any) {
      alert(e.message)
    } finally {
      setOccupe(false)
    }
  }

  const c = d?.compta
  const evolution = c && d.precedent.ventes ? Math.round(((c.ventes.total - d.precedent.ventes) / d.precedent.ventes) * 100) : null
  const maxProduit = c ? Math.max(1, ...Object.values(c.ventes.parProduit as Record<string, number>)) : 1

  return (
    <div className="space-y-6">
      <EnTete
        titre="Comptes"
        sousTitre="Ce que Stripe a encaissé (MyOsteoflow et OsteoUpgrade), moins les frais, les remboursements et les dépenses."
        actions={
          <a href={`/api/equipe/compta?mois=${mois}&format=csv`} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium bg-white text-slate-700 border border-slate-200 hover:bg-slate-50">
            <Download className="h-4 w-4" /> Export CSV
          </a>
        }
      />

      <div className="flex items-center gap-1">
        <button type="button" onClick={() => setMois(ajouterMois(mois, -1))} className="p-2 rounded-lg hover:bg-white" aria-label="Mois précédent">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <h2 className="text-lg font-semibold text-slate-900 w-40 text-center">{libelleMois(mois)}</h2>
        <button type="button" onClick={() => setMois(ajouterMois(mois, 1))} className="p-2 rounded-lg hover:bg-white" aria-label="Mois suivant">
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {!c ? (
        <Chargement />
      ) : (
        <>
          {!c.stripeDisponible && <p className="text-sm text-amber-700 bg-amber-50 rounded-xl px-3 py-2">Stripe n’a pas répondu : seules les dépenses sont affichées.</p>}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <Kpi
              libelle="Encaissé"
              valeur={formatEuros(c.ventes.total)}
              detail={`${c.ventes.factures} paiements${evolution != null ? ` · ${evolution >= 0 ? '+' : ''}${evolution} % vs mois précédent` : ''}`}
            />
            <Kpi libelle="Résultat" valeur={formatEuros(c.net)} detail="après frais, remboursements et dépenses" negatif={c.net < 0} />
            {mois === debutMois(aujourdhuiParis()) ? (
              <Kpi libelle="Revenu mensuel récurrent" valeur={formatEuros(c.mrr)} detail={`${c.abonnesActifs} abonnements actifs`} />
            ) : (
              <Kpi libelle="Nouveaux abonnements" valeur={String(c.ventes.nouveaux)} detail={`${c.ventes.renouvellements} renouvellements`} />
            )}
            <Kpi libelle="Résiliations" valeur={String(c.resiliations)} detail={`${c.ventes.nouveaux} nouveaux abonnements`} />
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            <Carte titre="Ventes par produit">
              <div className="space-y-3">
                {Object.entries(c.ventes.parProduit as Record<string, number>)
                  .map(([p, v]) => (
                    <div key={p}>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-700">{LIGNES[p].label}</span>
                        <span className="font-semibold text-slate-900">{formatEuros(v)}</span>
                      </div>
                      <div className="mt-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div className={`h-full rounded-full ${LIGNES[p].couleur}`} style={{ width: `${Math.round((v / maxProduit) * 100)}%` }} />
                      </div>
                    </div>
                  ))}
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-sm">
                <span className="text-slate-500">Frais Stripe</span>
                <span className="text-right text-rose-600">-{formatEuros(c.frais)}</span>
                <span className="text-slate-500">Remboursements</span>
                <span className="text-right text-rose-600">-{formatEuros(c.remboursements)}</span>
                <span className="text-slate-500">Dépenses</span>
                <span className="text-right text-rose-600">-{formatEuros(c.depenses.total)}</span>
              </div>
            </Carte>

            <Carte
              titre="Dépenses du mois"
              action={
                <Bouton variante="secondaire" className="!py-1.5 !text-xs" onClick={() => setNouvelle({ spent_on: mois === debutMois(aujourdhuiParis()) ? aujourdhuiParis() : mois, category: 'outils', recurring: false })}>
                  <Plus className="h-3.5 w-3.5" /> Ajouter
                </Bouton>
              }
            >
              {nouvelle && (
                <div className="mb-3 rounded-2xl bg-slate-50 p-3 grid grid-cols-2 gap-2">
                  <input value={nouvelle.label || ''} onChange={(e) => setNouvelle({ ...nouvelle, label: e.target.value })} placeholder="Libellé (ex. Vercel)" className={`${champ} col-span-2`} autoFocus />
                  <input value={nouvelle.montant || ''} onChange={(e) => setNouvelle({ ...nouvelle, montant: e.target.value })} placeholder="Montant en €" inputMode="decimal" className={champ} />
                  <input type="date" value={nouvelle.spent_on} onChange={(e) => setNouvelle({ ...nouvelle, spent_on: e.target.value })} className={champ} />
                  <select value={nouvelle.category} onChange={(e) => setNouvelle({ ...nouvelle, category: e.target.value })} className={champ}>
                    {DEPENSE_CATEGORIES.map((k) => (
                      <option key={k} value={k}>
                        {DEPENSE_CATEGORIE_LABELS[k]}
                      </option>
                    ))}
                  </select>
                  <select value={nouvelle.product || ''} onChange={(e) => setNouvelle({ ...nouvelle, product: e.target.value || null })} className={champ}>
                    <option value="">Commune</option>
                    {PRODUITS.filter((p) => p !== 'les_deux').map((p) => (
                      <option key={p} value={p}>
                        {PRODUIT_LABELS[p].label}
                      </option>
                    ))}
                  </select>
                  <label className="col-span-2 text-xs text-slate-600 flex items-center gap-2">
                    <input type="checkbox" checked={nouvelle.recurring} onChange={(e) => setNouvelle({ ...nouvelle, recurring: e.target.checked })} className="accent-violet-600" />
                    Abonnement mensuel (recopié chaque mois)
                  </label>
                  <div className="col-span-2 flex justify-end gap-2">
                    <Bouton variante="discret" onClick={() => setNouvelle(null)}>
                      Annuler
                    </Bouton>
                    <Bouton onClick={ajouterDepense} occupe={occupe}>
                      Ajouter
                    </Bouton>
                  </div>
                </div>
              )}
              {c.depenses.lignes.length === 0 ? (
                <Vide>Aucune dépense saisie.</Vide>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {c.depenses.lignes.map((dep: any) => (
                    <li key={dep.id} className="py-2 flex items-center gap-2 text-sm">
                      <span className="text-xs text-slate-400 w-12">{dep.spent_on.slice(8)}/{dep.spent_on.slice(5, 7)}</span>
                      <span className="flex-1 min-w-0 truncate text-slate-700">
                        {dep.label}
                        <span className="text-xs text-slate-400"> · {DEPENSE_CATEGORIE_LABELS[dep.category as keyof typeof DEPENSE_CATEGORIE_LABELS]}</span>
                      </span>
                      {dep.recurring && <span title="Recopiée chaque mois"><Repeat className="h-3.5 w-3.5 text-violet-500" /></span>}
                      <span className="font-medium text-slate-900">{formatEuros(dep.amount_cents)}</span>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!confirm('Supprimer cette dépense ?')) return
                          await api(`/api/equipe/depenses/${dep.id}`, { method: 'DELETE' })
                          charger()
                        }}
                        className="p-1 text-slate-300 hover:text-rose-600"
                        aria-label="Supprimer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Carte>
          </div>

          <Carte titre="Derniers paiements">
            {c.dernieresVentes.length === 0 ? (
              <Vide>Aucun paiement ce mois-ci.</Vide>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-slate-400">
                      <th className="py-1.5 font-medium">Date</th>
                      <th className="py-1.5 font-medium">Client</th>
                      <th className="py-1.5 font-medium">Produit</th>
                      <th className="py-1.5 font-medium">Motif</th>
                      <th className="py-1.5 font-medium text-right">Montant</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {c.dernieresVentes.map((v: any, i: number) => (
                      <tr key={i}>
                        <td className="py-1.5 text-slate-500 whitespace-nowrap">{new Date(v.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</td>
                        <td className="py-1.5 text-slate-700 truncate max-w-[200px]">{v.client || '?'}</td>
                        <td className="py-1.5 text-slate-600">{LIGNES[v.produit].label}</td>
                        <td className="py-1.5 text-slate-500">{v.motif}</td>
                        <td className="py-1.5 text-right font-medium text-slate-900">{formatEuros(v.montant)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Carte>
        </>
      )}
    </div>
  )
}

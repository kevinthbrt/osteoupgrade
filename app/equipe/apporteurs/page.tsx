'use client'

import { useCallback, useEffect, useState } from 'react'
import { AlertTriangle, Download, Plus, Trash2 } from 'lucide-react'
import { aujourdhuiParis, ajouterJours, formatEuros } from '@/lib/equipe'
import { api, Bouton, Carte, champ, Chargement, EnTete, Modale, Pastille, Vide } from '@/components/equipe/ui'

/**
 * Partenaires apporteurs : ce qui leur est dû, ce qui a été versé, leurs
 * filleuls et les prospects qu'ils ont signalés. Les commissions sont
 * recalculées depuis Stripe à chaque affichage (lib/apporteurs.ts).
 */

const SEUIL_DAS2 = 240000
const DELAI_SIGNALEMENT = 60

function libelleTrimestre(t: string) {
  const [a, m] = t.split('-').map(Number)
  return `T${Math.floor((m - 1) / 3) + 1} ${a}`
}

function dateCourte(jour: string | null | undefined) {
  if (!jour) return '?'
  return new Date(`${jour}T12:00:00Z`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** Date limite d'envoi du relevé : 15 jours après la fin du trimestre. */
function limiteReleve(t: string) {
  const [a, m] = t.split('-').map(Number)
  const fin = new Date(Date.UTC(a, m - 1 + 3, 1))
  return ajouterJours(fin.toISOString().slice(0, 10), 14)
}

const STATUT_LIGNE: Record<string, { label: string; classes: string }> = {
  acquise: { label: 'Acquise', classes: 'bg-emerald-50 text-emerald-700' },
  en_attente: { label: 'Sous 30 jours', classes: 'bg-amber-50 text-amber-700' },
  annulee: { label: 'Remboursée', classes: 'bg-slate-100 text-slate-500' },
}

const STATUT_PROSPECT: Record<string, { label: string; classes: string }> = {
  en_attente: { label: 'En attente', classes: 'bg-amber-50 text-amber-700' },
  rattache: { label: 'Rattaché', classes: 'bg-emerald-50 text-emerald-700' },
  refuse: { label: 'Refusé', classes: 'bg-slate-100 text-slate-500' },
}

function Kpi({ libelle, valeur, detail }: { libelle: string; valeur: string; detail?: string }) {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4">
      <p className="text-xs text-slate-500">{libelle}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{valeur}</p>
      {detail && <p className="text-xs text-slate-400 mt-0.5">{detail}</p>}
    </div>
  )
}

export default function Apporteurs() {
  const [liste, setListe] = useState<any[] | null>(null)
  const [choisi, setChoisi] = useState<string | null>(null)
  const [d, setD] = useState<any>(null)
  const [creation, setCreation] = useState<any>(null)
  const [versement, setVersement] = useState<any>(null)
  const [fiche, setFiche] = useState<any>(null)
  const [occupe, setOccupe] = useState(false)

  const chargerListe = useCallback(async () => {
    const r = await api('/api/equipe/apporteurs')
    setListe(r.apporteurs)
    setChoisi((c) => c || r.apporteurs[0]?.id || null)
  }, [])
  useEffect(() => {
    chargerListe()
  }, [chargerListe])

  const charger = useCallback(() => {
    if (!choisi) return
    setD(null)
    api(`/api/equipe/apporteurs?id=${choisi}`)
      .then((r) => {
        setD(r)
        setFiche(r.fiche)
      })
      .catch((e) => alert(e.message))
  }, [choisi])
  useEffect(() => charger(), [charger])

  async function agir(body: any, apres?: () => void) {
    setOccupe(true)
    try {
      const r = await api('/api/equipe/apporteurs', { body })
      apres?.()
      return r
    } catch (e: any) {
      alert(e.message)
    } finally {
      setOccupe(false)
    }
  }

  async function creer() {
    const r = await agir({ action: 'creer', ...creation })
    if (!r) return
    if (r.fondateur) alert('Ce compte est Membre Fondateur : son code de parrainage a été réactivé pour le contrat.')
    setCreation(null)
    setChoisi(r.id)
    chargerListe()
  }

  async function prospect(p: any, statut: string) {
    if (statut === 'rattache') {
      const email = prompt('Email utilisé pour l’abonnement (laisser vide si identique) :', p.email)
      if (email === null) return
      await agir({ action: 'prospect', id: p.id, statut, email_client: email || p.email }, charger)
    } else if (statut === 'refuse') {
      const motif = prompt('Motif du refus (déjà client, délai dépassé, déjà signalé…) :')
      if (motif === null) return
      await agir({ action: 'prospect', id: p.id, statut, motif_refus: motif }, charger)
    } else {
      await agir({ action: 'prospect', id: p.id, statut }, charger)
    }
  }

  const c = d?.calcul
  const assujetti = d?.fiche?.regime_tva === 'assujetti'
  const anneeCourante = Number(aujourdhuiParis().slice(0, 4))
  const verseAnnee = c?.parAnnee.find((a: any) => a.annee === anneeCourante)?.verse || 0

  return (
    <div className="space-y-6">
      <EnTete
        titre="Apporteurs"
        sousTitre="Les partenaires rémunérés : 20 % du HT encaissé pendant 12 mois, acquis 30 jours après le paiement, réglé chaque trimestre sur facture."
        actions={
          <Bouton onClick={() => setCreation({ regime_tva: 'franchise', taux_pct: 20, contrat_signe_le: aujourdhuiParis() })}>
            <Plus className="h-4 w-4" /> Nouvel apporteur
          </Bouton>
        }
      />

      {liste === null ? (
        <Chargement />
      ) : liste.length === 0 ? (
        <Carte>
          <Vide>Aucun apporteur pour l’instant. Ajoutez-en un une fois son contrat signé.</Vide>
        </Carte>
      ) : (
        <>
          {liste.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {liste.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setChoisi(a.id)}
                  className={`px-3 py-1.5 rounded-xl text-sm font-medium ${a.id === choisi ? 'bg-violet-600 text-white' : 'bg-white border border-slate-200 text-slate-700'}`}
                >
                  {a.profile?.full_name || a.profile?.email}
                </button>
              ))}
            </div>
          )}

          {!c ? (
            <Chargement />
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
                <span className="font-semibold text-slate-900">{d.fiche.profile?.full_name || d.fiche.profile?.email}</span>
                <span>·</span>
                <span>
                  code <strong className="font-mono">{c.code || 'aucun'}</strong>
                </span>
                {!c.codeActif && <Pastille classes="bg-rose-50 text-rose-700">Code inactif</Pastille>}
                <span>·</span>
                <span>{assujetti ? 'facture avec TVA' : 'facture sans TVA (franchise)'}</span>
              </div>

              {!c.stripeDisponible && <p className="text-sm text-amber-700 bg-amber-50 rounded-xl px-3 py-2">Stripe n’a pas répondu : les commissions ne sont pas calculées.</p>}

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <Kpi libelle="À verser" valeur={formatEuros(c.totaux.resteDu)} detail="commissions acquises, pas encore réglées" />
                <Kpi libelle="En attente" valeur={formatEuros(c.totaux.enAttente)} detail="paiements de moins de 30 jours" />
                <Kpi libelle="Déjà versé" valeur={formatEuros(c.totaux.verse)} detail={`${c.versements.length} virement${c.versements.length > 1 ? 's' : ''}`} />
                <Kpi libelle="Filleuls" valeur={String(c.filleuls.length)} detail={`${c.filleuls.filter((f: any) => f.premierPaiement).length} ont déjà payé`} />
              </div>

              {verseAnnee > SEUIL_DAS2 * 0.8 && (
                <p className="flex items-start gap-2 text-sm text-amber-800 bg-amber-50 rounded-xl px-3 py-2">
                  <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                  {formatEuros(verseAnnee)} versés en {anneeCourante} : au-delà de 2 400 € sur l’année, ces commissions sont à déclarer sur la DAS2. Prévenez l’expert-comptable.
                </p>
              )}

              <Carte titre="Relevés trimestriels">
                {c.trimestres.length === 0 ? (
                  <Vide>Aucune commission acquise pour l’instant.</Vide>
                ) : (
                  <ul className="divide-y divide-slate-100">
                    {c.trimestres.map((t: any) => {
                      const reste = t.acquis - t.verse
                      return (
                        <li key={t.trimestre} className="py-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                          <span className="font-semibold text-slate-900 w-16">{libelleTrimestre(t.trimestre)}</span>
                          <span className="text-slate-600">acquis {formatEuros(t.acquis)}</span>
                          <span className="text-slate-600">versé {formatEuros(t.verse)}</span>
                          {reste > 0 && <span className="text-xs text-slate-400">relevé à envoyer avant le {dateCourte(limiteReleve(t.trimestre))}</span>}
                          <span className="flex-1" />
                          <a
                            href={`/api/equipe/apporteurs?id=${choisi}&releve=${t.trimestre}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                          >
                            <Download className="h-3.5 w-3.5" /> Relevé CSV
                          </a>
                          {reste > 0 && (
                            <Bouton
                              variante="secondaire"
                              className="!py-1.5 !text-xs"
                              onClick={() =>
                                setVersement({
                                  trimestre: t.trimestre,
                                  montant: (reste / 100).toFixed(2).replace('.', ','),
                                  tva: assujetti ? ((Math.round(reste * 0.2) / 100).toFixed(2).replace('.', ',')) : '0',
                                  paye_le: aujourdhuiParis(),
                                })
                              }
                            >
                              Enregistrer le virement
                            </Bouton>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                )}
                <p className="mt-3 text-xs text-slate-400">
                  Sous 30 € sur un trimestre, le montant est reporté au suivant. Le relevé ne contient que les données utiles au contrôle (nom, offre, dates, montants).
                </p>
              </Carte>

              <div className="grid lg:grid-cols-2 gap-4">
                <Carte titre="Filleuls">
                  {c.filleuls.length === 0 ? (
                    <Vide>Personne ne s’est encore abonné avec son code.</Vide>
                  ) : (
                    <ul className="divide-y divide-slate-100">
                      {c.filleuls.map((f: any) => (
                        <li key={f.customerId} className="py-2 flex items-center gap-2 text-sm">
                          <span className="flex-1 min-w-0">
                            <span className="block truncate text-slate-800">{f.client}</span>
                            <span className="block text-xs text-slate-400">
                              {f.premierPaiement ? `commissionné du ${dateCourte(f.premierPaiement)} au ${dateCourte(f.finCommission)}` : 'pas encore de paiement (essai en cours ?)'}
                              {f.source === 'signalement' ? ' · signalé' : ''}
                            </span>
                          </span>
                          <span className="font-medium text-slate-900">{formatEuros(f.commissionTotale)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </Carte>

                <Carte titre="Prospects signalés">
                  {d.prospects.length === 0 ? (
                    <Vide>Aucun prospect signalé.</Vide>
                  ) : (
                    <ul className="divide-y divide-slate-100">
                      {d.prospects.map((p: any) => {
                        const limite = ajouterJours(p.signale_le, DELAI_SIGNALEMENT)
                        const expire = p.statut === 'en_attente' && limite < aujourdhuiParis()
                        return (
                          <li key={p.id} className="py-2 text-sm">
                            <div className="flex items-center gap-2">
                              <span className="flex-1 min-w-0 truncate text-slate-800">
                                {p.nom} <span className="text-xs text-slate-400">{p.email}</span>
                              </span>
                              <Pastille classes={STATUT_PROSPECT[p.statut].classes}>{STATUT_PROSPECT[p.statut].label}</Pastille>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                              <span>
                                signalé le {dateCourte(p.signale_le)}, {expire ? 'délai de 60 jours dépassé' : `rattachable jusqu’au ${dateCourte(limite)}`}
                              </span>
                              {p.motif_refus && <span>· {p.motif_refus}</span>}
                              <span className="flex-1" />
                              {p.statut === 'en_attente' && (
                                <>
                                  <button type="button" className="text-emerald-700 hover:underline" onClick={() => prospect(p, 'rattache')}>
                                    Rattacher
                                  </button>
                                  <button type="button" className="text-slate-500 hover:underline" onClick={() => prospect(p, 'refuse')}>
                                    Refuser
                                  </button>
                                </>
                              )}
                              {p.statut !== 'en_attente' && (
                                <button type="button" className="text-slate-500 hover:underline" onClick={() => prospect(p, 'en_attente')}>
                                  Annuler
                                </button>
                              )}
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                  <p className="mt-3 text-xs text-slate-400">
                    Un prospect qui s’abonne sans le code dans les 60 jours suivant le signalement se rattache à la main : l’apporteur touche alors sa commission.
                  </p>
                </Carte>
              </div>

              <Carte titre="Commissions, paiement par paiement">
                {c.lignes.length === 0 ? (
                  <Vide>Aucun paiement de filleul pour l’instant.</Vide>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-xs text-slate-400">
                          <th className="py-1.5 font-medium">Payé le</th>
                          <th className="py-1.5 font-medium">Client</th>
                          <th className="py-1.5 font-medium">Offre</th>
                          <th className="py-1.5 font-medium text-right">TTC</th>
                          <th className="py-1.5 font-medium text-right">HT</th>
                          <th className="py-1.5 font-medium text-right">Commission</th>
                          <th className="py-1.5 font-medium text-right">Statut</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {c.lignes.map((l: any) => (
                          <tr key={l.factureId}>
                            <td className="py-1.5 text-slate-500 whitespace-nowrap">{dateCourte(l.payeLe)}</td>
                            <td className="py-1.5 text-slate-700 truncate max-w-[180px]">{l.client}</td>
                            <td className="py-1.5 text-slate-600">{l.offre}</td>
                            <td className="py-1.5 text-right text-slate-600">{formatEuros(l.encaisseTtc)}</td>
                            <td className="py-1.5 text-right text-slate-600">{formatEuros(l.encaisseHt)}</td>
                            <td className="py-1.5 text-right font-medium text-slate-900">{formatEuros(l.commission)}</td>
                            <td className="py-1.5 text-right">
                              <Pastille classes={STATUT_LIGNE[l.statut].classes}>{l.statut === 'en_attente' ? `Le ${dateCourte(l.acquiseLe)}` : STATUT_LIGNE[l.statut].label}</Pastille>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Carte>

              <div className="grid lg:grid-cols-2 gap-4">
                <Carte titre="Virements">
                  {c.versements.length === 0 ? (
                    <Vide>Aucun virement enregistré.</Vide>
                  ) : (
                    <ul className="divide-y divide-slate-100">
                      {c.versements.map((v: any) => (
                        <li key={v.id} className="py-2 flex items-center gap-2 text-sm">
                          <span className="text-slate-500 w-24">{dateCourte(v.paye_le)}</span>
                          <span className="flex-1 min-w-0 truncate text-slate-700">
                            {libelleTrimestre(v.trimestre)}
                            {v.facture_ref ? <span className="text-xs text-slate-400"> · facture {v.facture_ref}</span> : null}
                          </span>
                          <span className="font-medium text-slate-900">
                            {formatEuros(v.montant_ht_cents)}
                            {v.tva_cents ? <span className="text-xs text-slate-400"> + {formatEuros(v.tva_cents)} TVA</span> : null}
                          </span>
                          <button
                            type="button"
                            onClick={() => confirm('Supprimer ce virement ?') && agir({ action: 'supprimer_versement', id: v.id }, charger)}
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

                {fiche && (
                  <Carte titre="Contrat">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <label className="text-xs text-slate-500">
                        Signé le
                        <input type="date" value={fiche.contrat_signe_le || ''} onChange={(e) => setFiche({ ...fiche, contrat_signe_le: e.target.value })} className={champ} />
                      </label>
                      <label className="text-xs text-slate-500">
                        Fin du contrat
                        <input type="date" value={fiche.fin_contrat_le || ''} onChange={(e) => setFiche({ ...fiche, fin_contrat_le: e.target.value })} className={champ} />
                      </label>
                      <label className="text-xs text-slate-500">
                        Taux (%)
                        <input inputMode="decimal" value={fiche.taux_pct} onChange={(e) => setFiche({ ...fiche, taux_pct: e.target.value })} className={champ} />
                      </label>
                      <label className="text-xs text-slate-500">
                        TVA de l’apporteur
                        <select value={fiche.regime_tva} onChange={(e) => setFiche({ ...fiche, regime_tva: e.target.value })} className={champ}>
                          <option value="franchise">Franchise (sans TVA)</option>
                          <option value="assujetti">Assujetti (TVA 20 %)</option>
                        </select>
                      </label>
                      <label className="text-xs text-slate-500 col-span-2">
                        SIRET
                        <input value={fiche.siret || ''} onChange={(e) => setFiche({ ...fiche, siret: e.target.value })} className={champ} />
                      </label>
                      <label className="col-span-2 text-xs text-slate-600 flex items-center gap-2">
                        <input type="checkbox" checked={fiche.fin_pour_manquement} onChange={(e) => setFiche({ ...fiche, fin_pour_manquement: e.target.checked })} className="accent-violet-600" />
                        Fin pour manquement grave (plus de commission sur les paiements suivants)
                      </label>
                      <textarea value={fiche.notes || ''} onChange={(e) => setFiche({ ...fiche, notes: e.target.value })} placeholder="Notes" rows={2} className={`${champ} col-span-2`} />
                      <div className="col-span-2 flex justify-end">
                        <Bouton
                          occupe={occupe}
                          onClick={() =>
                            agir(
                              {
                                action: 'modifier',
                                id: fiche.id,
                                contrat_signe_le: fiche.contrat_signe_le,
                                fin_contrat_le: fiche.fin_contrat_le,
                                taux_pct: Number(String(fiche.taux_pct).replace(',', '.')),
                                regime_tva: fiche.regime_tva,
                                siret: fiche.siret,
                                fin_pour_manquement: fiche.fin_pour_manquement,
                                notes: fiche.notes,
                              },
                              charger,
                            )
                          }
                        >
                          Enregistrer
                        </Bouton>
                      </div>
                    </div>
                  </Carte>
                )}
              </div>
            </>
          )}
        </>
      )}

      <Modale ouverte={Boolean(creation)} onFermer={() => setCreation(null)} titre="Nouvel apporteur">
        {creation && (
          <div className="space-y-3 text-sm">
            <p className="text-slate-600">À faire une fois le contrat signé. Son code de parrainage devient son code d’apporteur : il ne recevra plus de mois offert, mais une commission.</p>
            <label className="block text-xs text-slate-500">
              Email de son compte OsteoUpgrade
              <input value={creation.email || ''} onChange={(e) => setCreation({ ...creation, email: e.target.value })} className={champ} autoFocus />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs text-slate-500">
                Contrat signé le
                <input type="date" value={creation.contrat_signe_le} onChange={(e) => setCreation({ ...creation, contrat_signe_le: e.target.value })} className={champ} />
              </label>
              <label className="text-xs text-slate-500">
                TVA de l’apporteur
                <select value={creation.regime_tva} onChange={(e) => setCreation({ ...creation, regime_tva: e.target.value })} className={champ}>
                  <option value="franchise">Franchise (sans TVA)</option>
                  <option value="assujetti">Assujetti (TVA 20 %)</option>
                </select>
              </label>
              <label className="text-xs text-slate-500 col-span-2">
                SIRET
                <input value={creation.siret || ''} onChange={(e) => setCreation({ ...creation, siret: e.target.value })} className={champ} />
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <Bouton variante="discret" onClick={() => setCreation(null)}>
                Annuler
              </Bouton>
              <Bouton onClick={creer} occupe={occupe}>
                Créer
              </Bouton>
            </div>
          </div>
        )}
      </Modale>

      <Modale ouverte={Boolean(versement)} onFermer={() => setVersement(null)} titre={versement ? `Virement ${libelleTrimestre(versement.trimestre)}` : ''}>
        {versement && (
          <div className="space-y-3 text-sm">
            <p className="text-slate-600">À enregistrer une fois le virement fait, sur présentation de sa facture.</p>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs text-slate-500">
                Montant HT (€)
                <input inputMode="decimal" value={versement.montant} onChange={(e) => setVersement({ ...versement, montant: e.target.value })} className={champ} />
              </label>
              <label className="text-xs text-slate-500">
                TVA facturée (€)
                <input inputMode="decimal" value={versement.tva} onChange={(e) => setVersement({ ...versement, tva: e.target.value })} className={champ} />
              </label>
              <label className="text-xs text-slate-500">
                Payé le
                <input type="date" value={versement.paye_le} onChange={(e) => setVersement({ ...versement, paye_le: e.target.value })} className={champ} />
              </label>
              <label className="text-xs text-slate-500">
                N° de sa facture
                <input value={versement.facture_ref || ''} onChange={(e) => setVersement({ ...versement, facture_ref: e.target.value })} className={champ} />
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <Bouton variante="discret" onClick={() => setVersement(null)}>
                Annuler
              </Bouton>
              <Bouton
                occupe={occupe}
                onClick={() =>
                  agir(
                    {
                      action: 'versement',
                      apporteur_id: choisi,
                      trimestre: versement.trimestre,
                      montant_ht_cents: Math.round(Number(String(versement.montant).replace(',', '.')) * 100),
                      tva_cents: Math.round(Number(String(versement.tva || '0').replace(',', '.')) * 100),
                      paye_le: versement.paye_le,
                      facture_ref: versement.facture_ref,
                    },
                    () => {
                      setVersement(null)
                      charger()
                    },
                  )
                }
              >
                Enregistrer
              </Bouton>
            </div>
          </div>
        )}
      </Modale>
    </div>
  )
}

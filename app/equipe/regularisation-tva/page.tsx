'use client'

import { useEffect, useState } from 'react'
import { formatEuros } from '@/lib/equipe'
import { api, Bouton, Carte, Chargement, EnTete, Pastille } from '@/components/equipe/ui'

/**
 * Régularisation ponctuelle de la TVA 2026 : un avoir et une nouvelle
 * facture avec TVA pour chacune des 23 factures validées par l'expert-
 * comptable. Page hors menu, à ouvrir directement.
 */

const STATUTS: Record<string, { label: string; classes: string }> = {
  a_faire: { label: 'À régulariser', classes: 'bg-amber-50 text-amber-700' },
  faite: { label: 'Régularisée', classes: 'bg-emerald-50 text-emerald-700' },
  introuvable: { label: 'Introuvable', classes: 'bg-rose-50 text-rose-700' },
  anomalie: { label: 'À voir', classes: 'bg-rose-50 text-rose-700' },
}

export default function RegularisationTva() {
  const [factures, setFactures] = useState<any[] | null>(null)
  const [enCours, setEnCours] = useState<string | null>(null)
  const [erreurs, setErreurs] = useState<string[]>([])

  const charger = () => api('/api/equipe/regularisation-tva').then((r) => setFactures(r.factures)).catch((e) => setErreurs([e.message]))
  useEffect(() => {
    charger()
  }, [])

  async function lancer(numeros: string[]) {
    setErreurs([])
    for (const numero of numeros) {
      setEnCours(numero)
      try {
        const r = await api('/api/equipe/regularisation-tva', { body: { numero } })
        setFactures((fs) => fs?.map((f) => (f.numero === numero ? r.facture : f)) || null)
      } catch (e: any) {
        setErreurs((es) => [...es, `${numero} : ${e.message}`])
      }
    }
    setEnCours(null)
  }

  const aFaire = factures?.filter((f) => f.statut === 'a_faire') || []
  const total = (cle: 'ttc' | 'ht' | 'tva') => (factures || []).reduce((n, f) => n + (f[cle] || 0), 0)

  return (
    <div className="space-y-6">
      <EnTete
        titre="Régularisation de la TVA 2026"
        sousTitre="Pour chaque facture émise sans TVA : un avoir qui l’annule, puis une nouvelle facture datée du jour, même montant TTC, TVA à 20 % incluse. Aucun email aux clients, aucun prélèvement, aucun remboursement."
      />

      {!factures ? (
        <Chargement />
      ) : (
        <>
          <Carte
            titre={`${factures.length} factures · ${formatEuros(total('ttc'))} TTC · ${formatEuros(total('tva'))} de TVA`}
            action={
              <div className="flex gap-2">
                {aFaire[0] && (
                  <Bouton variante="secondaire" occupe={enCours !== null} onClick={() => lancer([aFaire[0].numero])}>
                    Tester sur {aFaire[0].numero}
                  </Bouton>
                )}
                {aFaire.length > 0 && (
                  <Bouton
                    occupe={enCours !== null}
                    onClick={() => confirm(`Régulariser les ${aFaire.length} factures restantes ?`) && lancer(aFaire.map((f) => f.numero))}
                  >
                    Régulariser les {aFaire.length} restantes
                  </Bouton>
                )}
              </div>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-400">
                    <th className="py-1.5 font-medium">Facture</th>
                    <th className="py-1.5 font-medium">Payée le</th>
                    <th className="py-1.5 font-medium">Client</th>
                    <th className="py-1.5 font-medium text-right">TTC</th>
                    <th className="py-1.5 font-medium text-right">TVA</th>
                    <th className="py-1.5 font-medium">Avoir</th>
                    <th className="py-1.5 font-medium">Remplacée par</th>
                    <th className="py-1.5 font-medium text-right">État</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {factures.map((f) => (
                    <tr key={f.numero}>
                      <td className="py-1.5 font-mono text-xs text-slate-700">{f.numero}</td>
                      <td className="py-1.5 text-slate-500 whitespace-nowrap">{f.date || '?'}</td>
                      <td className="py-1.5 text-slate-700 truncate max-w-[180px]">{f.client || '?'}</td>
                      <td className="py-1.5 text-right text-slate-700">{formatEuros(f.ttc)}</td>
                      <td className="py-1.5 text-right text-slate-500">{formatEuros(f.tva)}</td>
                      <td className="py-1.5 font-mono text-xs text-slate-500">{f.avoir || ''}</td>
                      <td className="py-1.5 font-mono text-xs text-slate-500">{f.remplacante || ''}</td>
                      <td className="py-1.5 text-right">
                        {enCours === f.numero ? (
                          <span className="text-xs text-violet-600">En cours…</span>
                        ) : (
                          <Pastille classes={STATUTS[f.statut].classes}>{STATUTS[f.statut].label}</Pastille>
                        )}
                        {f.detail && <p className="text-[11px] text-rose-600">{f.detail}</p>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Carte>
          {erreurs.length > 0 && (
            <div className="rounded-xl bg-rose-50 text-rose-700 text-sm px-3 py-2 space-y-1">
              {erreurs.map((e) => (
                <p key={e}>{e}</p>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

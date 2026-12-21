import { NextResponse } from 'next/server'
import { erreur, exigerAdmin } from '@/lib/equipe-server'
import { etatRegularisation, regulariser } from '@/lib/regularisation-tva'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

/**
 * Régularisation de la TVA 2026 (voir lib/regularisation-tva.ts).
 * GET : état des 23 factures, sans rien modifier.
 * POST { numero } : régularise une facture. La page appelle les factures une
 * par une, pour rester loin de la durée maximale d'une fonction.
 */
export async function GET() {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  return NextResponse.json({ factures: await etatRegularisation() })
}

export async function POST(request: Request) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const { numero } = await request.json().catch(() => ({}))
  if (!numero) return erreur('Numéro de facture manquant.')
  try {
    return NextResponse.json({ facture: await regulariser(String(numero)) })
  } catch (e: any) {
    return erreur(e?.message || 'Erreur Stripe', 500)
  }
}

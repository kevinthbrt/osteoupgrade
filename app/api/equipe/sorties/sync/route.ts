import { NextResponse } from 'next/server'
import { erreur, exigerAdmin } from '@/lib/equipe-server'
import { synchroniserSorties } from '@/lib/equipe-sorties'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

/** POST : importe tout ce qui a été livré et n'a pas encore de fiche. */
export async function POST() {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  try {
    const { creees, retirees, misesEnLigne } = await synchroniserSorties()
    return NextResponse.json({ creees: creees.length, retirees, misesEnLigne })
  } catch (err: any) {
    return erreur(err?.message || 'Synchronisation impossible', 500)
  }
}

import { NextResponse } from 'next/server'
import { isAdminOrCron } from '@/lib/api-guards'
import { rattraperHistorique } from '@/lib/suivi-mails-auto'

export const dynamic = 'force-dynamic'
export const maxDuration = 280

/**
 * Chaque nuit : rattache aux envois de séquence antérieurs au suivi leur
 * statut Resend (cf. `lib/suivi-mails-auto.ts`). Rien à cliquer : il reprend
 * seul tant qu'il reste des envois, puis ne coûte plus qu'une requête.
 */
export async function GET(request: Request) {
  if (!(await isAdminOrCron(request))) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    return NextResponse.json(await rattraperHistorique(240_000))
  } catch (err: any) {
    console.error('Rattrapage du suivi des séquences :', err)
    return NextResponse.json({ error: err?.message || 'Erreur' }, { status: 500 })
  }
}

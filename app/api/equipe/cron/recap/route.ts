import { NextResponse } from 'next/server'
import { isAdminOrCron } from '@/lib/api-guards'
import { cronRecap } from '@/lib/equipe-cron'

export const dynamic = 'force-dynamic'
export const maxDuration = 120

/** Le lundi matin : récap de la semaine écoulée. */
export async function GET(request: Request) {
  if (!(await isAdminOrCron(request))) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    return NextResponse.json(await cronRecap())
  } catch (err: any) {
    console.error('Cron équipe recap:', err)
    return NextResponse.json({ error: err?.message || 'Erreur' }, { status: 500 })
  }
}

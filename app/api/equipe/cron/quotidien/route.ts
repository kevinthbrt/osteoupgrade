import { NextResponse } from 'next/server'
import { isAdminOrCron } from '@/lib/api-guards'
import { cronQuotidien } from '@/lib/equipe-cron'

export const dynamic = 'force-dynamic'
export const maxDuration = 120

/** Chaque matin : fiches de sortie, récurrences, échéances, point du matin. */
export async function GET(request: Request) {
  if (!(await isAdminOrCron(request))) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    return NextResponse.json(await cronQuotidien())
  } catch (err: any) {
    console.error('Cron équipe quotidien:', err)
    return NextResponse.json({ error: err?.message || 'Erreur' }, { status: 500 })
  }
}

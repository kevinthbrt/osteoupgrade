import { NextResponse } from 'next/server'
import { isAdminOrCron } from '@/lib/api-guards'
import { cronRappels } from '@/lib/equipe-cron'

export const dynamic = 'force-dynamic'
export const maxDuration = 120

/** Toutes les 15 minutes : les publications dont l'heure arrive dans les 20 minutes. */
export async function GET(request: Request) {
  if (!(await isAdminOrCron(request))) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    return NextResponse.json(await cronRappels(Number(new URL(request.url).searchParams.get('fenetre')) || 20))
  } catch (err: any) {
    console.error('Cron équipe rappels:', err)
    return NextResponse.json({ error: err?.message || 'Erreur' }, { status: 500 })
  }
}

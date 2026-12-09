import { NextResponse } from 'next/server'
import { exigerAdmin, membresEquipe } from '@/lib/equipe-server'
import { tableauDeBord } from '@/lib/equipe-tableau'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

export async function GET() {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  const [tableau, membres] = await Promise.all([tableauDeBord(admin.id), membresEquipe()])
  return NextResponse.json({ ...tableau, moi: admin.id, membres })
}

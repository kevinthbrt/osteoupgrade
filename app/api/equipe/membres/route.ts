import { NextResponse } from 'next/server'
import { exigerAdmin, membresEquipe } from '@/lib/equipe-server'

export const dynamic = 'force-dynamic'

/** GET : les administrateurs, et qui appelle. */
export async function GET() {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  return NextResponse.json({ membres: await membresEquipe(), moi: admin.id })
}

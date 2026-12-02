import { NextResponse } from 'next/server'
import { exigerAdmin } from '@/lib/equipe-server'
import { aujourdhuiParis, ajouterMois, debutMois } from '@/lib/equipe'
import { comptaDuMois, comptaEnCsv } from '@/lib/equipe-compta'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

/**
 * GET ?mois=AAAA-MM-01[&format=csv] : la compta du mois, avec le mois
 * précédent pour comparaison. Le revenu récurrent n'est calculé que pour le
 * mois en cours (c'est une photo d'aujourd'hui, pas un historique).
 */
export async function GET(request: Request) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const url = new URL(request.url)
  const courant = debutMois(aujourdhuiParis())
  const mois = url.searchParams.get('mois') || courant

  if (url.searchParams.get('format') === 'csv') {
    const c = await comptaDuMois(mois)
    return new NextResponse('﻿' + comptaEnCsv(c), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="compta-${mois.slice(0, 7)}.csv"`,
      },
    })
  }

  const [c, precedent] = await Promise.all([
    comptaDuMois(mois, { mrr: mois === courant }),
    comptaDuMois(ajouterMois(mois, -1)),
  ])
  return NextResponse.json({ compta: c, precedent: { ventes: precedent.ventes.total, net: precedent.net } })
}

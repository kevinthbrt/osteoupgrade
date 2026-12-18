import { NextResponse } from 'next/server'
import { verifyAdmin } from '@/lib/api-guards'
import { aRattraper, rattraperHistorique, tousLesEnvois, type Envoi } from '@/lib/suivi-mails-auto'

export const dynamic = 'force-dynamic'
export const maxDuration = 280

/**
 * Suivi des séquences automatiques (cf. `lib/suivi-mails-auto.ts`).
 *
 * GET : envois, ouvertures et clics par séquence et par étape. Seuls les envois
 * « mesurés » (dont on a l'identifiant Resend) servent de dénominateur : un
 * mail parti avant la mise en place du suivi n'est pas un mail ignoré, c'est un
 * mail dont on ne sait rien, et le compter ferait chuter le taux à tort.
 *
 * POST : rattrapage de l'historique à la demande. Il tourne de toute façon
 * seul chaque nuit (`/api/automations/suivi/rattrapage`).
 */

type Compteur = { envoyes: number; mesures: number; ouverts: number; cliques: number; rejetes: number }
const vide = (): Compteur => ({ envoyes: 0, mesures: 0, ouverts: 0, cliques: 0, rejetes: 0 })

function compter(c: Compteur, e: Envoi) {
  c.envoyes++
  if (!e.provider_message_id) return
  c.mesures++
  if (e.opened_at) c.ouverts++
  if (e.clicked_at) c.cliques++
  if (e.status === 'bounced' || e.status === 'complained') c.rejetes++
}

export async function GET() {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const envois = await tousLesEnvois()
    const parAutomation: Record<
      string,
      Compteur & { etapes: Record<string, Compteur & { step_order: number; subject: string | null }> }
    > = {}

    for (const e of envois) {
      if (!e.automation_id) continue
      const a = (parAutomation[e.automation_id] ||= { ...vide(), etapes: {} })
      compter(a, e)
      const ordre = Number(e.payload?.step_order ?? 0)
      const etape = (a.etapes[ordre] ||= { ...vide(), step_order: ordre, subject: null })
      // Le dernier objet connu : les envois récents portent l'objet résolu.
      if (e.payload?.subject) etape.subject = e.payload.subject
      compter(etape, e)
    }

    // Envois encore à rattraper (le rattrapage nocturne les traite seul).
    const sansSuivi = envois.filter(aRattraper).length
    return NextResponse.json({
      parAutomation: Object.fromEntries(
        Object.entries(parAutomation).map(([id, a]) => [
          id,
          { ...a, etapes: Object.values(a.etapes).sort((x, y) => x.step_order - y.step_order) },
        ])
      ),
      total: envois.length,
      sansSuivi,
    })
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Erreur' }, { status: 500 })
  }
}

export async function POST() {
  if (!(await verifyAdmin())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  try {
    return NextResponse.json(await rattraperHistorique(240_000))
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Erreur' }, { status: 500 })
  }
}

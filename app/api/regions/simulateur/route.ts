import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase-server-helpers'
import { supabaseAdmin } from '@/lib/supabase-server'
import { hasOsteoupgrade } from '@/lib/entitlements'
import type { GrillePayload } from '@/lib/region-modules'
import { EXAM_BY_CODE, QUESTION_BY_CODE, type SimulationExam, type SimulationTurn } from '@/lib/region-simulation'
import { corriger, lireChoix, optionsDeLaGrille } from '@/lib/simulation-correction'

export const dynamic = 'force-dynamic'

/**
 * Simulateur de consultation, sans modèle de langage.
 *
 * Tout est lu dans le cas : la réponse à chaque question du catalogue, le
 * résultat de chaque examen, et la correction de chaque axe de la conclusion.
 * Le simulateur ne coûte donc rien à l'usage, répond instantanément, et deux
 * praticiens qui posent les mêmes questions obtiennent les mêmes réponses.
 */

type Cas = {
  id: string
  slug: string
  label: string
  module_id: string
  presentation: any
  reponses: Record<string, string>
  exams: Record<string, string>
  expected: any
  debrief: string | null
}

/** L'arbre de décision du parcours, dans sa version en quatre axes. */
async function grilleDuParcours(moduleId: string): Promise<GrillePayload | null> {
  const { data: chapitres } = await supabaseAdmin
    .from('region_chapters')
    .select('id')
    .eq('module_id', moduleId)

  const ids = (chapitres || []).map((c: any) => c.id)
  if (!ids.length) return null

  const { data: activites } = await supabaseAdmin
    .from('region_chapter_activities')
    .select('payload')
    .eq('kind', 'arbre_decision')
    .in('chapter_id', ids)

  return (activites || []).map((a: any) => a.payload?.grille).find(Boolean) || null
}

/**
 * Pour la carte d'entraînement du tableau de bord : combien de cas compte le
 * parcours, et combien l'utilisateur en a déjà reçu.
 */
export async function GET(request: Request) {
  const supabase = createRouteHandlerClient({ cookies })
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const slug = new URL(request.url).searchParams.get('module') || ''
  const { data: moduleRow } = await supabaseAdmin.from('region_modules').select('id').eq('slug', slug).maybeSingle()
  if (!moduleRow) return NextResponse.json({ error: 'Parcours introuvable' }, { status: 404 })

  const { data: cas } = await supabaseAdmin
    .from('region_simulation_cases')
    .select('id')
    .eq('module_id', moduleRow.id)
    .eq('status', 'published')
  const ids = (cas || []).map((c: any) => c.id)
  if (!ids.length) return NextResponse.json({ total: 0, vus: 0 })

  const { data: sessions } = await supabaseAdmin
    .from('region_simulation_sessions')
    .select('case_id')
    .eq('user_id', user.id)
    .in('case_id', ids)

  return NextResponse.json({ total: ids.length, vus: new Set((sessions || []).map((s: any) => s.case_id)).size })
}

export async function POST(request: Request) {
  const supabase = createRouteHandlerClient({ cookies })
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  let corps: any
  try {
    corps = await request.json()
  } catch {
    return NextResponse.json({ error: 'Requête illisible' }, { status: 400 })
  }

  const action = corps?.action

  try {
    if (action === 'start') return await demarrer(user.id, corps)
    if (action === 'ask') return await interroger(user.id, corps)
    if (action === 'exam') return await examiner(user.id, corps)
    if (action === 'conclude') return await conclure(user.id, corps)
    return NextResponse.json({ error: 'Action inconnue' }, { status: 400 })
  } catch (error: any) {
    console.error('[simulateur]', error?.message || error)
    return NextResponse.json({ error: 'Le simulateur a rencontré une erreur.' }, { status: 500 })
  }
}

/** Lit la session et son cas, en refusant la session d'un autre. */
async function chargerSession(userId: string, sessionId: string) {
  const { data: session } = await supabaseAdmin
    .from('region_simulation_sessions')
    .select('*')
    .eq('id', sessionId)
    .maybeSingle()

  if (!session || session.user_id !== userId) return null

  const { data: cas } = await supabaseAdmin
    .from('region_simulation_cases')
    .select('*')
    .eq('id', session.case_id)
    .maybeSingle()

  if (!cas) return null
  return { session, cas: cas as Cas }
}

/** Nombre de chapitres du parcours que l'utilisateur n'a pas encore terminés. */
async function chapitresRestants(userId: string, moduleId: string) {
  const { data: chapitres } = await supabaseAdmin
    .from('region_chapters')
    .select('id')
    .eq('module_id', moduleId)
  const ids = (chapitres || []).map((c: any) => c.id)
  if (!ids.length) return 0
  const { data: faits } = await supabaseAdmin
    .from('region_chapter_progress')
    .select('chapter_id')
    .eq('user_id', userId)
    .in('chapter_id', ids)
  return ids.length - new Set((faits || []).map((f: any) => f.chapter_id)).size
}

async function demarrer(userId: string, corps: any) {
  const slug = String(corps?.module || '')

  const { data: moduleRow } = await supabaseAdmin
    .from('region_modules')
    .select('id, slug, status, is_free_access')
    .eq('slug', slug)
    .maybeSingle()

  if (!moduleRow) return NextResponse.json({ error: 'Parcours introuvable' }, { status: 404 })

  // Le simulateur suit l'accès du parcours : brouillon réservé aux admins,
  // parcours payant réservé aux abonnés.
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('role, plan, subscription_status, is_founding_member')
    .eq('id', userId)
    .maybeSingle()

  const estAdmin = profile?.role === 'admin'
  // Un testeur de l'Académie voit les brouillons, sans l'exemption des
  // chapitres à terminer réservée aux administrateurs.
  const { data: testeur } = await supabaseAdmin
    .from('academie_testeurs')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle()
  if (moduleRow.status !== 'published' && !estAdmin && !testeur) {
    return NextResponse.json({ error: 'Parcours indisponible' }, { status: 403 })
  }
  if (!moduleRow.is_free_access && !hasOsteoupgrade(profile) && !estAdmin) {
    return NextResponse.json({ error: 'Abonnement requis' }, { status: 403 })
  }

  // Le simulateur est l'épreuve finale du parcours : il faut en avoir terminé
  // tous les chapitres. Les administrateurs en sont exemptés pour tester.
  if (!estAdmin) {
    const restants = await chapitresRestants(userId, moduleRow.id)
    if (restants > 0) {
      return NextResponse.json(
        { error: 'Parcours à terminer', code: 'parcours_incomplet', restants },
        { status: 403 }
      )
    }
  }

  const grille = await grilleDuParcours(moduleRow.id)
  if (!grille) return NextResponse.json({ error: 'Arbre de décision introuvable' }, { status: 404 })

  const { data: cas } = await supabaseAdmin
    .from('region_simulation_cases')
    .select('id, slug, presentation')
    .eq('module_id', moduleRow.id)
    .eq('status', 'published')

  const disponibles = cas || []
  if (!disponibles.length) {
    return NextResponse.json({ error: 'Aucun cas disponible' }, { status: 404 })
  }

  // Tirage aléatoire, mais on évite de redonner un cas déjà vu tant qu'il en
  // reste d'autres : l'intérêt du simulateur tient à la variété des tableaux.
  const { data: passees } = await supabaseAdmin
    .from('region_simulation_sessions')
    .select('case_id')
    .eq('user_id', userId)
    .order('started_at', { ascending: false })
    .limit(50)

  const vus = new Set((passees || []).map((s: any) => s.case_id))
  const jamaisVus = disponibles.filter((c: any) => !vus.has(c.id))
  const bassin = jamaisVus.length ? jamaisVus : disponibles
  const tire = bassin[Math.floor(Math.random() * bassin.length)]

  const { data: session, error } = await supabaseAdmin
    .from('region_simulation_sessions')
    .insert({ user_id: userId, case_id: tire.id })
    .select('id')
    .single()

  if (error || !session) throw new Error(error?.message || 'Session non créée')

  return NextResponse.json({
    sessionId: session.id,
    presentation: tire.presentation,
    ...optionsDeLaGrille(grille),
  })
}

async function interroger(userId: string, corps: any) {
  const charge = await chargerSession(userId, String(corps?.sessionId || ''))
  if (!charge) return NextResponse.json({ error: 'Session introuvable' }, { status: 404 })
  const { session, cas } = charge

  if (session.finished_at) {
    return NextResponse.json({ error: 'Consultation terminée' }, { status: 409 })
  }

  const code = String(corps?.code || '')
  const question = QUESTION_BY_CODE[code]
  if (!question) return NextResponse.json({ error: 'Question inconnue' }, { status: 400 })

  // La réponse vient du cas, ou à défaut de la réponse ordinaire du catalogue.
  const reponse = (cas.reponses || {})[code] || question.normal || 'Je ne sais pas trop quoi vous dire.'

  const transcript: SimulationTurn[] = session.transcript || []
  if (!transcript.some((t) => t.code === code)) {
    await supabaseAdmin
      .from('region_simulation_sessions')
      .update({
        transcript: [
          ...transcript,
          { role: 'praticien', texte: question.label, code },
          { role: 'patient', texte: reponse, code },
        ],
      })
      .eq('id', session.id)
  }

  return NextResponse.json({ code, reponse })
}

async function examiner(userId: string, corps: any) {
  const charge = await chargerSession(userId, String(corps?.sessionId || ''))
  if (!charge) return NextResponse.json({ error: 'Session introuvable' }, { status: 404 })
  const { session, cas } = charge

  if (session.finished_at) {
    return NextResponse.json({ error: 'Consultation terminée' }, { status: 409 })
  }

  const code = String(corps?.code || '')
  const examen = EXAM_BY_CODE[code]
  if (!examen) return NextResponse.json({ error: 'Examen inconnu' }, { status: 400 })

  // Le résultat vient du cas, ou à défaut du résultat normal du catalogue.
  const resultat = (cas.exams || {})[code] || examen.normal

  const faits: SimulationExam[] = session.exams || []
  if (!faits.some((e) => e.code === code)) {
    await supabaseAdmin
      .from('region_simulation_sessions')
      .update({ exams: [...faits, { code, libelle: examen.label, resultat }] })
      .eq('id', session.id)
  }

  return NextResponse.json({ code, libelle: examen.label, resultat })
}

async function conclure(userId: string, corps: any) {
  const charge = await chargerSession(userId, String(corps?.sessionId || ''))
  if (!charge) return NextResponse.json({ error: 'Session introuvable' }, { status: 404 })
  const { session, cas } = charge

  if (session.verdict) return NextResponse.json({ verdict: session.verdict })

  const grille = await grilleDuParcours(cas.module_id)
  if (!grille) return NextResponse.json({ error: 'Arbre de décision introuvable' }, { status: 404 })
  const { options, axes } = optionsDeLaGrille(grille)
  const choix = lireChoix(corps?.choix, options)
  if (!choix) return NextResponse.json({ error: 'Conclusion incomplète' }, { status: 400 })

  const verdict = corriger({
    cas,
    choix,
    options,
    axes,
    questionsPosees: ((session.transcript || []) as SimulationTurn[]).map((t) => t.code || ''),
    examensFaits: ((session.exams || []) as SimulationExam[]).map((e) => e.code),
  })

  await supabaseAdmin
    .from('region_simulation_sessions')
    .update({ verdict, finished_at: new Date().toISOString() })
    .eq('id', session.id)

  return NextResponse.json({ verdict })
}

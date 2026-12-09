import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createRouteHandlerClient } from '@/lib/supabase-server-helpers'
import { MS_DAY, jourISO, lireTout } from '@/lib/admin-content-usage'

/**
 * Suivi d’utilisation de l’Académie : est-ce que les parcours servent, qui va
 * jusqu’au bout, où l’on décroche, quels exercices bloquent, et ce que donne
 * le simulateur.
 *
 * Sources : ouvertures et étape atteinte (`region_chapter_lectures`, depuis le
 * 7 décembre 2026), chapitres terminés, réponses aux exercices, consultations
 * du simulateur et jours d’étude. Les indicateurs du haut suivent la période
 * choisie ; le détail par chapitre et par cas couvre tout l’historique, sans
 * quoi un chapitre lu il y a deux mois paraîtrait abandonné.
 *
 * Les comptes administrateurs sont exclus par défaut : leurs tests
 * fausseraient chaque taux. `?admins=inclus` rend la mesure brute.
 */

export const dynamic = 'force-dynamic'

type Profil = { id: string; email: string | null; full_name: string | null; role: string | null }
type Module = { id: string; slug: string; title: string; status: string; order_index: number | null }
type Chapitre = { id: string; module_id: string; slug: string; title: string; part: string | null; order_index: number | null }
type Activite = { id: string; chapter_id: string; kind: string; title: string }
type Fini = { user_id: string; chapter_id: string; completed_at: string | null }
type Lecture = {
  user_id: string
  chapter_id: string
  premiere_ouverture: string
  derniere_activite: string
  ouvertures: number
  etape_max: number
  etapes: number | null
}
type Tentative = {
  user_id: string
  activity_id: string
  is_correct: boolean | null
  answered_at: string | null
  essais: number | null
  juste_premier_essai: boolean | null
}
type Cas = { id: string; module_id: string; slug: string; label: string; presentation: any; status: string }
type Session = { user_id: string; case_id: string; started_at: string | null; finished_at: string | null; verdict: any }
type JourEtude = { user_id: string; day: string }

/** Les formats qui n’ont pas de bonne réponse ne comptent pas dans la réussite. */
const NON_NOTES = new Set(['probabilite', 'arbre_decision', 'scene'])

const pourcent = (part: number, total: number) => (total > 0 ? Math.round((part / total) * 100) : null)

function mediane(valeurs: number[]): number | null {
  if (!valeurs.length) return null
  const v = [...valeurs].sort((a, b) => a - b)
  const m = Math.floor(v.length / 2)
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2
}

/** Score d’une consultation sur 1 : axes justes (version 2), ou juste/faux (version 1). */
function scoreVerdict(verdict: any): number | null {
  if (!verdict) return null
  if (verdict.version === 2 && verdict.total > 0) return verdict.justes / verdict.total
  if (typeof verdict.juste === 'boolean') return verdict.juste ? 1 : 0
  return null
}

export async function GET(req: NextRequest) {
  const supabase = createRouteHandlerClient({ cookies })
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { data: moi } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (moi?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const params = req.nextUrl.searchParams
  const inclureAdmins = params.get('admins') === 'inclus'
  const joursParam = params.get('jours')
  const jours = joursParam === 'tout' ? null : Math.max(1, Math.min(365, Number(joursParam) || 30))

  let donnees
  try {
    donnees = await Promise.all([
      lireTout<Profil>('profiles', 'id, email, full_name, role'),
      lireTout<Module>('region_modules', 'id, slug, title, status, order_index'),
      lireTout<Chapitre>('region_chapters', 'id, module_id, slug, title, part, order_index'),
      lireTout<Activite>('region_chapter_activities', 'id, chapter_id, kind, title'),
      lireTout<Fini>('region_chapter_progress', 'user_id, chapter_id, completed_at'),
      lireTout<Lecture>(
        'region_chapter_lectures',
        'user_id, chapter_id, premiere_ouverture, derniere_activite, ouvertures, etape_max, etapes'
      ),
      lireTout<Tentative>('region_activity_attempts', 'user_id, activity_id, is_correct, answered_at, essais, juste_premier_essai'),
      lireTout<Cas>('region_simulation_cases', 'id, module_id, slug, label, presentation, status'),
      lireTout<Session>('region_simulation_sessions', 'user_id, case_id, started_at, finished_at, verdict'),
      lireTout<JourEtude>('region_study_days', 'user_id, day'),
    ])
  } catch (error: any) {
    console.error('[suivi académie]', error?.message || error)
    return NextResponse.json({ error: 'Lecture des données impossible' }, { status: 500 })
  }

  const [profils, modules, chapitres, activites, finisBruts, lecturesBrutes, tentativesBrutes, cas, sessionsBrutes, joursBruts] =
    donnees

  const admins = new Set(profils.filter((p) => p.role === 'admin').map((p) => p.id))
  const garde = <T extends { user_id: string }>(lignes: T[]) =>
    inclureAdmins ? lignes : lignes.filter((l) => !admins.has(l.user_id))
  const finis = garde(finisBruts)
  const lectures = garde(lecturesBrutes)
  const tentatives = garde(tentativesBrutes)
  const sessions = garde(sessionsBrutes)
  const joursEtude = garde(joursBruts)

  const maintenant = Date.now()
  const depuis = jours ? maintenant - jours * MS_DAY : 0
  const dansPeriode = (d: string | null | undefined) => Boolean(d) && new Date(d as string).getTime() >= depuis

  // Chaque trace d’activité, datée : la base des apprenants actifs.
  const traces: { user: string; date: string }[] = [
    ...joursEtude.map((j) => ({ user: j.user_id, date: `${j.day}T12:00:00Z` })),
    ...finis.filter((f) => f.completed_at).map((f) => ({ user: f.user_id, date: f.completed_at as string })),
    ...tentatives.filter((t) => t.answered_at).map((t) => ({ user: t.user_id, date: t.answered_at as string })),
    ...sessions.filter((s) => s.started_at).map((s) => ({ user: s.user_id, date: s.started_at as string })),
    ...lectures.map((l) => ({ user: l.user_id, date: l.derniere_activite })),
    ...lectures.map((l) => ({ user: l.user_id, date: l.premiere_ouverture })),
  ]

  const premiereTrace = new Map<string, number>()
  const derniereTrace = new Map<string, number>()
  for (const t of traces) {
    const ms = new Date(t.date).getTime()
    if (!premiereTrace.has(t.user) || ms < (premiereTrace.get(t.user) as number)) premiereTrace.set(t.user, ms)
    if (!derniereTrace.has(t.user) || ms > (derniereTrace.get(t.user) as number)) derniereTrace.set(t.user, ms)
  }

  const actifs = new Set(traces.filter((t) => dansPeriode(t.date)).map((t) => t.user))
  const nouveaux = [...premiereTrace.entries()].filter(([, ms]) => ms >= depuis).length

  const activiteParId = new Map(activites.map((a) => [a.id, a]))
  const tentativesNotees = tentatives.filter((t) => {
    const a = activiteParId.get(t.activity_id)
    return a && !NON_NOTES.has(a.kind)
  })
  const tentativesPeriode = tentativesNotees.filter((t) => dansPeriode(t.answered_at))
  const premiersConnus = tentativesPeriode.filter((t) => t.juste_premier_essai !== null)

  const sessionsPeriode = sessions.filter((s) => dansPeriode(s.started_at))
  const concluesPeriode = sessionsPeriode.filter((s) => s.finished_at && s.verdict)
  const scoresPeriode = concluesPeriode.map((s) => scoreVerdict(s.verdict)).filter((v): v is number => v !== null)

  const kpis = {
    apprenants: actifs.size,
    apprenantsTotal: premiereTrace.size,
    nouveaux,
    chapitresOuverts: lectures.filter((l) => dansPeriode(l.derniere_activite)).length,
    chapitresTermines: finis.filter((f) => dansPeriode(f.completed_at)).length,
    reponses: tentativesPeriode.length,
    reussitePremierEssai: pourcent(premiersConnus.filter((t) => t.juste_premier_essai).length, premiersConnus.length),
    consultations: sessionsPeriode.length,
    consultationsConclues: concluesPeriode.length,
    scoreMoyen: scoresPeriode.length
      ? Math.round((scoresPeriode.reduce((a, b) => a + b, 0) / scoresPeriode.length) * 100)
      : null,
  }

  // Apprenants actifs par jour, sur 90 jours (UTC, comme les autres séries admin).
  const parJour = new Map<string, Set<string>>()
  for (let i = 89; i >= 0; i--) parJour.set(jourISO(new Date(maintenant - i * MS_DAY)), new Set())
  for (const t of traces) parJour.get(t.date.slice(0, 10))?.add(t.user)
  const serie = [...parJour.entries()].map(([date, users]) => ({ date, apprenants: users.size }))

  // Par parcours et par chapitre, sur tout l’historique.
  const chapitresTries = [...chapitres].sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
  const finisParChapitre = new Map<string, Set<string>>()
  for (const f of finis) {
    if (!finisParChapitre.has(f.chapter_id)) finisParChapitre.set(f.chapter_id, new Set())
    finisParChapitre.get(f.chapter_id)!.add(f.user_id)
  }
  const lecturesParChapitre = new Map<string, Lecture[]>()
  for (const l of lectures) {
    if (!lecturesParChapitre.has(l.chapter_id)) lecturesParChapitre.set(l.chapter_id, [])
    lecturesParChapitre.get(l.chapter_id)!.push(l)
  }
  const tentativesParActivite = new Map<string, Tentative[]>()
  for (const t of tentativesNotees) {
    if (!tentativesParActivite.has(t.activity_id)) tentativesParActivite.set(t.activity_id, [])
    tentativesParActivite.get(t.activity_id)!.push(t)
  }

  /** Réussite d’un lot de réponses : au premier essai quand on le connaît, sinon au dernier état. */
  const reussite = (lot: Tentative[]) => {
    const premiers = lot.filter((t) => t.juste_premier_essai !== null)
    if (premiers.length) {
      return { taux: pourcent(premiers.filter((t) => t.juste_premier_essai).length, premiers.length), premierEssai: true }
    }
    return { taux: pourcent(lot.filter((t) => t.is_correct).length, lot.length), premierEssai: false }
  }

  const parcours = [...modules]
    .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0))
    .map((m) => {
      const siens = chapitresTries.filter((c) => c.module_id === m.id)
      const lignes = siens.map((c) => {
        const termines = finisParChapitre.get(c.id) || new Set<string>()
        const lus = lecturesParChapitre.get(c.id) || []
        const lecteurs = new Set([...lus.map((l) => l.user_id), ...termines])
        const enCours = lus.filter((l) => !termines.has(l.user_id) && l.etapes && l.etapes > 0)
        const lot = activites
          .filter((a) => a.chapter_id === c.id && !NON_NOTES.has(a.kind))
          .flatMap((a) => tentativesParActivite.get(a.id) || [])
        const r = reussite(lot)
        return {
          slug: c.slug,
          titre: c.title,
          partie: c.part,
          ordre: c.order_index,
          lecteurs: lecteurs.size,
          termines: termines.size,
          achevement: pourcent(termines.size, lecteurs.size),
          enCours: enCours.length,
          // Où s’arrêtent ceux qui n’ont pas fini : la médiane de l’étape atteinte.
          arret: mediane(enCours.map((l) => Math.round((l.etape_max / (l.etapes as number)) * 100))),
          reponses: lot.length,
          reussite: r.taux,
        }
      })
      const lecteursParcours = new Set(
        siens.flatMap((c) => [
          ...(lecturesParChapitre.get(c.id) || []).map((l) => l.user_id),
          ...(finisParChapitre.get(c.id) || new Set<string>()),
        ])
      )
      const toutFini = [...lecteursParcours].filter((u) =>
        siens.every((c) => (finisParChapitre.get(c.id) || new Set()).has(u))
      )
      return {
        slug: m.slug,
        titre: m.title,
        statut: m.status,
        chapitres: lignes,
        apprenants: lecteursParcours.size,
        termines: siens.length ? toutFini.length : 0,
      }
    })

  // Les exercices qui bloquent : au moins trois réponses, du moins réussi au plus réussi.
  const chapitreParId = new Map(chapitres.map((c) => [c.id, c]))
  const exercicesDifficiles = [...tentativesParActivite.entries()]
    .filter(([, lot]) => lot.length >= 3)
    .map(([id, lot]) => {
      const a = activiteParId.get(id)!
      const r = reussite(lot)
      const essais = lot.map((t) => t.essais || 1)
      return {
        titre: a.title,
        format: a.kind,
        chapitre: chapitreParId.get(a.chapter_id)?.title || '',
        reponses: lot.length,
        reussite: r.taux,
        premierEssai: r.premierEssai,
        essaisMoyens: Math.round((essais.reduce((x, y) => x + y, 0) / essais.length) * 10) / 10,
      }
    })
    .sort((x, y) => (x.reussite ?? 100) - (y.reussite ?? 100))
    .slice(0, 10)

  // Le simulateur, cas par cas.
  const simulateur = cas
    .filter((c) => c.status === 'published')
    .map((c) => {
      const siennes = sessions.filter((s) => s.case_id === c.id)
      const conclues = siennes.filter((s) => s.finished_at && s.verdict)
      const scores = conclues.map((s) => scoreVerdict(s.verdict)).filter((v): v is number => v !== null)
      const securite = conclues.filter((s) => typeof s.verdict?.securiteJuste === 'boolean')
      return {
        slug: c.slug,
        tableau: c.label,
        prenom: c.presentation?.prenom || null,
        consultations: siennes.length,
        conclues: conclues.length,
        scoreMoyen: scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) : null,
        securiteJuste: pourcent(securite.filter((s) => s.verdict.securiteJuste).length, securite.length),
      }
    })
    .sort((a, b) => b.consultations - a.consultations || a.tableau.localeCompare(b.tableau))

  // Les apprenants, du plus récemment actif au plus ancien.
  const profilParId = new Map(profils.map((p) => [p.id, p]))
  const totalChapitres = chapitres.length
  const apprenants = [...derniereTrace.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 100)
    .map(([id, ms]) => {
      const p = profilParId.get(id)
      return {
        id,
        nom: p?.full_name || null,
        email: p?.email || null,
        admin: admins.has(id),
        chapitresTermines: finis.filter((f) => f.user_id === id).length,
        chapitresTotal: totalChapitres,
        chapitresOuverts: lectures.filter((l) => l.user_id === id).length,
        consultations: sessions.filter((s) => s.user_id === id).length,
        joursEtude: joursEtude.filter((j) => j.user_id === id).length,
        derniereActivite: new Date(ms).toISOString(),
      }
    })

  return NextResponse.json({
    periode: { jours, inclureAdmins },
    kpis,
    serie,
    parcours,
    exercicesDifficiles,
    simulateur,
    apprenants,
  })
}

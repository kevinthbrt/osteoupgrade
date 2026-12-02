import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin } from '@/lib/equipe-server'
import { genererBrouillons, iaDisponible } from '@/lib/equipe-ia'
import { CANAUX, lienSuivi, slugifier, type Canal } from '@/lib/equipe'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

const SITE = process.env.NEXT_PUBLIC_APP_URL || 'https://www.osteo-upgrade.fr'

/**
 * POST { sortie_id, canaux?, consigne?, publication_id? } : fait écrire par
 * Claude des brouillons pour la fiche.
 *
 * Avec `publication_id` (une publication déjà planifiée, sans texte), le
 * brouillon remplit cette publication. Sinon chaque brouillon devient une
 * publication « brouillon » sans date, à caler dans le calendrier.
 */
export async function POST(request: Request) {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  if (!iaDisponible()) return erreur('IA indisponible : ANTHROPIC_API_KEY absente', 503)
  const b = await request.json().catch(() => ({}))

  const [{ data: sortie }, { data: reglages }] = await Promise.all([
    supabaseAdmin.from('equipe_sorties').select('*').eq('id', b.sortie_id).maybeSingle(),
    supabaseAdmin.from('equipe_reglages').select('guide_ton, ai_enabled').eq('id', true).maybeSingle(),
  ])
  if (!sortie) return erreur('Fiche introuvable', 404)
  if (reglages && reglages.ai_enabled === false) return erreur('L’IA est coupée dans les réglages', 403)

  let cible: any = null
  if (b.publication_id) {
    const { data } = await supabaseAdmin.from('equipe_publications').select('*').eq('id', b.publication_id).maybeSingle()
    cible = data
  }
  const canaux: Canal[] = cible
    ? [cible.channel]
    : Array.isArray(b.canaux) && b.canaux.length
      ? b.canaux.filter((c: any) => CANAUX.includes(c))
      : ['instagram', 'tiktok', 'linkedin', 'newsletter']

  // Exemples : les dernières publications publiées sur ces canaux. Elles
  // ont été relues et validées par l'équipe, ce sont les meilleures
  // références de ton dont on dispose.
  const { data: exemples } = await supabaseAdmin
    .from('equipe_publications')
    .select('channel, title, body')
    .eq('status', 'publie')
    .in('channel', canaux)
    .not('body', 'is', null)
    .order('published_at', { ascending: false })
    .limit(4)

  let brouillons
  try {
    brouillons = await genererBrouillons({
      sortie,
      canaux,
      guideTon: reglages?.guide_ton || null,
      consigne: b.consigne || null,
      exemples: exemples || [],
    })
  } catch (err: any) {
    console.error('Brouillons IA:', err?.message || err)
    return erreur(err?.message || 'Génération impossible', 502)
  }

  const avecVisuel = (t: string, v: string) => (v ? `${t}\n\n[Visuel conseillé : ${v}]` : t)

  if (cible && brouillons[0]) {
    const { data } = await supabaseAdmin
      .from('equipe_publications')
      .update({
        body: avecVisuel(brouillons[0].texte, brouillons[0].visuel),
        status: cible.status === 'idee' ? 'brouillon' : cible.status,
        ai_generated: true,
      })
      .eq('id', cible.id)
      .select()
      .single()
    return NextResponse.json({ publications: [data] })
  }

  const campagne = slugifier(sortie.title).slice(0, 40)
  const { data, error } = await supabaseAdmin
    .from('equipe_publications')
    .insert(
      brouillons.map((br) => ({
        sortie_id: sortie.id,
        channel: br.channel,
        format: br.format,
        title: br.titre || `${br.channel} : ${sortie.title}`.slice(0, 200),
        body: avecVisuel(br.texte, br.visuel),
        status: 'brouillon',
        utm_campaign: campagne,
        link_url: lienSuivi(sortie.landing_url || SITE, br.channel, campagne),
        ai_generated: true,
        created_by: admin.id,
      }))
    )
    .select()
  if (error) return erreur(error.message, 500)
  return NextResponse.json({ publications: data || [] })
}

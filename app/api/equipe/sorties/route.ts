import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin, envoyerPush, prenomAdmin } from '@/lib/equipe-server'
import { aujourdhuiParis, PRODUITS, SORTIE_KINDS } from '@/lib/equipe'

export const dynamic = 'force-dynamic'

/**
 * GET : toutes les fiches, avec le nombre de publications et de médias.
 * Le tri par défaut met la dette de communication en tête : jamais
 * communiqué, fort potentiel, plus récent d'abord.
 */
export async function GET() {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const [{ data, error }, { data: pubs }, { data: medias }] = await Promise.all([
    supabaseAdmin
      .from('equipe_sorties')
      .select('*')
      .order('potentiel', { ascending: false })
      .order('released_at', { ascending: false, nullsFirst: true })
      .limit(1000),
    supabaseAdmin.from('equipe_publications').select('sortie_id, status').not('sortie_id', 'is', null),
    supabaseAdmin.from('equipe_medias').select('sortie_id').not('sortie_id', 'is', null),
  ])
  if (error) return erreur(error.message, 500)
  const fiches = (data || []).map((s: any) => {
    const p = (pubs || []).filter((x: any) => x.sortie_id === s.id)
    return {
      ...s,
      publications: p.length,
      publiees: p.filter((x: any) => x.status === 'publie').length,
      medias: (medias || []).filter((m: any) => m.sortie_id === s.id).length,
    }
  })
  return NextResponse.json({ sorties: fiches })
}

/**
 * POST : nouvelle fiche à la main (une vidéo, une offre, une version de
 * MyOsteoflow). Le kit com est demandé à son auteur.
 */
export async function POST(request: Request) {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  const b = await request.json().catch(() => ({}))
  const title = String(b.title || '').trim()
  if (!title) return erreur('Titre obligatoire')

  const { data, error } = await supabaseAdmin
    .from('equipe_sorties')
    .insert({
      title,
      description: b.description || null,
      product: PRODUITS.includes(b.product) ? b.product : 'osteoupgrade',
      kind: SORTIE_KINDS.includes(b.kind) ? b.kind : 'fonctionnalite',
      released_at: b.released_at || aujourdhuiParis(),
      potentiel: [1, 2, 3].includes(Number(b.potentiel)) ? Number(b.potentiel) : 2,
      landing_url: b.landing_url || null,
      owner_id: b.owner_id || admin.id,
      created_by: admin.id,
    })
    .select()
    .single()
  if (error) return erreur(error.message, 500)

  const prenom = await prenomAdmin(admin.id)
  await envoyerPush(
    'publication',
    { title: `Nouvelle sortie : ${data.title}`, body: `Ajoutée par ${prenom}. Le plan de diffusion peut démarrer.`, url: `/equipe/sorties/${data.id}` },
    { sauf: admin.id }
  )
  return NextResponse.json({ sortie: data })
}

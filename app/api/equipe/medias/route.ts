import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin, envoyerPush, prenomAdmin } from '@/lib/equipe-server'
import { MEDIA_STATUTS } from '@/lib/equipe'

export const dynamic = 'force-dynamic'

/** GET ?sortie=…&statut=… : la médiathèque, du plus récent au plus ancien. */
export async function GET(request: Request) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const url = new URL(request.url)
  let requete = supabaseAdmin
    .from('equipe_medias')
    .select('*, sortie:equipe_sorties(id, title), publications:equipe_publication_medias(publication:equipe_publications(id, title, channel, scheduled_at, status))')
    .order('created_at', { ascending: false })
    .limit(500)
  const sortie = url.searchParams.get('sortie')
  const statut = url.searchParams.get('statut')
  if (sortie) requete = requete.eq('sortie_id', sortie)
  if (statut && MEDIA_STATUTS.includes(statut as any)) requete = requete.eq('status', statut)
  const { data, error } = await requete
  if (error) return erreur(error.message, 500)
  return NextResponse.json({ medias: data || [] })
}

/** POST : enregistre un fichier qui vient d'être envoyé sur Vercel Blob. */
export async function POST(request: Request) {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  const b = await request.json().catch(() => ({}))
  if (!b.url || !b.pathname || !b.filename) return erreur('Fichier incomplet')
  if (!String(b.url).includes('.blob.vercel-storage.com/')) return erreur('Adresse de fichier refusée')

  const mime = String(b.mime || '')
  const { data, error } = await supabaseAdmin
    .from('equipe_medias')
    .insert({
      url: b.url,
      pathname: b.pathname,
      filename: String(b.filename).slice(0, 200),
      mime: mime || null,
      size_bytes: Number(b.size_bytes) || null,
      width: Number(b.width) || null,
      height: Number(b.height) || null,
      duration_seconds: Number(b.duration_seconds) || null,
      kind: mime.startsWith('image/') ? 'image' : mime.startsWith('video/') ? 'video' : 'autre',
      status: MEDIA_STATUTS.includes(b.status) ? b.status : 'brut',
      title: b.title || null,
      sortie_id: b.sortie_id || null,
      uploaded_by: admin.id,
    })
    .select()
    .single()
  if (error) return erreur(error.message, 500)

  if (b.publication_id) {
    await supabaseAdmin.from('equipe_publication_medias').insert({ publication_id: b.publication_id, media_id: data.id, position: 99 })
  }

  const prenom = await prenomAdmin(admin.id)
  await envoyerPush(
    'publication',
    { title: `${prenom} a déposé un média`, body: data.title || data.filename, url: `/equipe/medias?id=${data.id}`, tag: 'medias' },
    { sauf: admin.id }
  )
  return NextResponse.json({ media: data })
}

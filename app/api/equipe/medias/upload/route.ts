import { NextResponse } from 'next/server'
import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'
import { currentAdmin } from '@/lib/api-guards'
import { MEDIA_MAX_BYTES } from '@/lib/equipe'

export const dynamic = 'force-dynamic'

/**
 * Jeton d'envoi direct vers Vercel Blob. Le fichier part du navigateur sans
 * transiter par une fonction serverless (limitée à 4,5 Mo) : une vidéo
 * facecam de plusieurs centaines de Mo passe, en plusieurs morceaux.
 *
 * Seul un administrateur obtient un jeton. La ligne `equipe_medias` est
 * ensuite créée par le navigateur (POST /api/equipe/medias), le rappel
 * `onUploadCompleted` de Vercel n'atteignant pas un poste de développement.
 */
export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody
  try {
    const resultat = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!(await currentAdmin())) throw new Error('Accès réservé à l’équipe')
        if (!pathname.startsWith('equipe/')) throw new Error('Chemin refusé')
        return {
          allowedContentTypes: ['image/*', 'video/*', 'audio/*', 'application/pdf'],
          maximumSizeInBytes: MEDIA_MAX_BYTES,
          addRandomSuffix: true,
        }
      },
    })
    return NextResponse.json(resultat)
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Envoi refusé' }, { status: 400 })
  }
}

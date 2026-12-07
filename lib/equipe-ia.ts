/**
 * Brouillons de communication écrits par Claude à partir d'une fiche de
 * sortie : le contenu source, le kit com, le guide de ton de l'équipe et,
 * quand il y en a, les publications qui ont le mieux marché.
 *
 * Rien ne part sans relecture : les brouillons arrivent dans le calendrier
 * au statut « brouillon », sans date.
 */

import Anthropic from '@anthropic-ai/sdk'
import { CANAUX, FORMATS, type Canal, type Format } from '@/lib/equipe'

const MODEL = 'claude-opus-5-5'
const FALLBACK_BETA = 'server-side-fallback-2026-07-01'

let client: Anthropic | null = null
function getClient(): Anthropic {
  if (!client) client = new Anthropic({ maxRetries: 1 })
  return client
}

export function iaDisponible(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY)
}

const CONTEXTE = `OsteoUpgrade est une plateforme française de formation continue pour ostéopathes : l'Académie (parcours par région anatomique, chapitres en vidéo animée, cas cliniques, simulateur de consultation), des tests orthopédiques, des outils de pratique. MyOsteoflow est le logiciel de gestion de cabinet associé : dossiers patients, consultations avec anamnèse dictée et synthétisée par IA, facturation, comptabilité, emails de suivi. Les deux se vendent par abonnement, ensemble (Premium) ou séparément, avec 7 jours d'essai gratuit.

L'équipe : Kevin conçoit le produit et crée les contenus (dont les vidéos animées). Gérald s'occupe de la communication et tourne les vidéos facecam. Les brouillons sont pour Gérald.`

const CONSIGNES_CANAL: Record<Canal, string> = {
  instagram: `Instagram : soit un carrousel (6 à 8 images : écris le texte de chaque image, numérotées « Image 1 », « Image 2 »…, la première est une accroche qui arrête le pouce, la dernière l'appel à l'action), soit un post simple. Puis la légende (150 à 250 mots, première ligne forte, phrases courtes, 3 à 6 hashtags pertinents en français à la fin).`,
  tiktok: `TikTok : un script de facecam que Gérald dit face caméra, 30 à 45 secondes. Structure : ACCROCHE (0 à 3 s, une phrase qui crée la curiosité ou contredit une idée reçue), 3 points concrets, APPEL À L'ACTION. Indique entre crochets les moments où insérer un extrait de vidéo animée ou une capture d'écran. Ajoute la légende courte et 3 hashtags.`,
  linkedin: `LinkedIn : un post de 150 à 250 mots, vouvoiement, ton professionnel et concret, orienté pratique de cabinet et temps gagné. Première ligne qui donne envie de cliquer sur « voir plus ». Pas plus de 3 hashtags.`,
  newsletter: `Newsletter : un paragraphe d'annonce (80 à 120 mots) avec un titre court, prêt à coller dans la newsletter mensuelle, et le texte du bouton.`,
  email: `Email aux clients concernés : objet, puis corps (120 à 180 mots), vouvoiement, un seul appel à l'action. Signature : « L'équipe OsteoUpgrade × MyOsteoflow ».`,
  autre: `Texte court adapté au support indiqué.`,
}

const FORMAT_PAR_CANAL: Record<Canal, Format> = {
  instagram: 'carrousel',
  tiktok: 'video',
  linkedin: 'post',
  newsletter: 'email',
  email: 'email',
  autre: 'post',
}

const SCHEMA = {
  type: 'object',
  properties: {
    brouillons: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          channel: { type: 'string', enum: [...CANAUX] },
          format: { type: 'string', enum: [...FORMATS] },
          titre: { type: 'string', description: 'Titre interne court pour le calendrier' },
          texte: { type: 'string', description: 'Le brouillon complet, prêt à relire' },
          visuel: { type: 'string', description: 'Le visuel ou l’extrait vidéo conseillé, en une ou deux phrases' },
        },
        required: ['channel', 'format', 'titre', 'texte', 'visuel'],
        additionalProperties: false,
      },
    },
  },
  required: ['brouillons'],
  additionalProperties: false,
} as const

export type Brouillon = { channel: Canal; format: Format; titre: string; texte: string; visuel: string }

function texteDe(content: Anthropic.Beta.BetaContentBlock[]): string {
  return content
    .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text')
    .map((b) => b.text)
    .join('')
    .trim()
}

const sansTirets = (s: string) => s.replace(/\s+[—–]\s+/g, ' : ').replace(/[—–]/g, ',')

export async function genererBrouillons(params: {
  sortie: {
    title: string
    description: string | null
    product: string
    kind: string
    kit_points: string[]
    kit_message: string | null
    kit_cible: string | null
    landing_url: string | null
  }
  canaux: Canal[]
  guideTon: string | null
  consigne?: string | null
  exemples: { channel: string; title: string; body: string | null }[]
}): Promise<Brouillon[]> {
  const { sortie, canaux, guideTon, consigne, exemples } = params
  const produit = sortie.product === 'osteoflow' ? 'MyOsteoflow' : sortie.product === 'les_deux' ? 'OsteoUpgrade et MyOsteoflow' : 'OsteoUpgrade'

  const kit = [
    sortie.kit_points?.length ? `Points clés choisis par l'auteur :\n${sortie.kit_points.map((p) => `- ${p}`).join('\n')}` : null,
    sortie.kit_message ? `Message à faire passer : ${sortie.kit_message}` : null,
    sortie.kit_cible ? `Cible : ${sortie.kit_cible}` : null,
  ]
    .filter(Boolean)
    .join('\n')

  const system = `${CONTEXTE}

Tu écris des brouillons de publications pour les réseaux sociaux et les emails de l'équipe. Ils doivent faire vendre sans racoler : un bénéfice concret pour le praticien d'abord, la fonctionnalité ensuite, des faits plutôt que des superlatifs. Jamais de promesse thérapeutique ni de chiffre inventé : n'utilise que les faits fournis.

Règles de rédaction absolues : jamais de tiret cadratin ni demi-cadratin (utilise deux-points, virgule, parenthèses ou une nouvelle phrase), guillemets français « », apostrophes typographiques.

${guideTon ? `Guide de ton de l'équipe :\n<guide>\n${guideTon}\n</guide>` : ''}`

  const user = `Contenu livré (${produit}, ${sortie.kind}) :
<contenu>
Titre : ${sortie.title}
${sortie.description ? sortie.description.slice(0, 5000) : ''}
</contenu>
${kit ? `\n<kit_com>\n${kit}\n</kit_com>\n` : '\nLe kit com n’est pas encore rempli : appuie-toi sur le contenu.\n'}
${exemples.length ? `\nPublications passées de l'équipe qui ont bien marché, pour le ton et la structure (ne les recopie pas) :\n${exemples.map((e) => `<exemple canal="${e.channel}">\n${(e.body || e.title).slice(0, 1200)}\n</exemple>`).join('\n')}\n` : ''}
Lien de destination : ${sortie.landing_url || 'la page d’accueil du site'} (il sera ajouté automatiquement avec le suivi, ne l'écris pas en entier).
${consigne ? `\nConsigne de Gérald pour cette fois : ${consigne}\n` : ''}
Écris un brouillon pour chacun de ces canaux, dans cet ordre :
${canaux.map((c) => `- ${c} (format ${FORMAT_PAR_CANAL[c]}) : ${CONSIGNES_CANAL[c]}`).join('\n')}`

  const stream = getClient().beta.messages.stream(
    {
      model: MODEL,
      max_tokens: 16000,
      betas: [FALLBACK_BETA],
      fallbacks: 'default',
      output_config: { effort: 'medium', format: { type: 'json_schema', schema: SCHEMA as any } },
      system,
      messages: [{ role: 'user', content: user }],
    } as any,
    { timeout: 120_000 }
  )
  const response = await stream.finalMessage()
  if (response.stop_reason === 'refusal') throw new Error('Claude n’a pas pu écrire ces brouillons.')

  const parsed = JSON.parse(texteDe(response.content))
  return (parsed.brouillons || [])
    .filter((b: any) => CANAUX.includes(b.channel))
    .map((b: any) => ({
      channel: b.channel,
      format: FORMATS.includes(b.format) ? b.format : FORMAT_PAR_CANAL[b.channel as Canal],
      titre: sansTirets(String(b.titre || '')).slice(0, 200),
      texte: sansTirets(String(b.texte || '')),
      visuel: sansTirets(String(b.visuel || '')),
    }))
}

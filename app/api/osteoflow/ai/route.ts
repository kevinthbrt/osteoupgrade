import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'
// Long anamneses (max_tokens 3000 on Sonnet) can take well over the default
// Vercel function ceiling. Without this the function is killed mid-call and the
// caller sees a generic 500 even though the AbortSignals below never fired.
// Plan Pro (jusqu'à 300s) — relevé de 60s.
export const maxDuration = 120

const SYSTEM_PROMPT = `Tu es un assistant clinique pour ostéopathes francophones.
Tu reçois la transcription brute d'une anamnèse et tu dois la structurer en cartes.

RÉPONDS UNIQUEMENT EN JSON valide avec ce format exact :
{
  "reason": "motif principal en 1 ligne courte",
  "summary": "synthèse clinique en une phrase, 25 mots maximum",
  "sections": [
    { "id": "history", "label": "Histoire", "icon": "⚡", "color": "slate", "items": ["..."] },
    { "id": "pain", "label": "Douleur", "icon": "📍", "color": "sky", "items": ["..."] },
    { "id": "modulating", "label": "Modulants", "icon": "↕️", "color": "teal", "items": ["..."] },
    { "id": "history_past", "label": "Antécédents", "icon": "📋", "color": "indigo", "items": ["..."] },
    { "id": "treatment", "label": "Traitements", "icon": "💊", "color": "stone", "items": ["..."] },
    { "id": "functional", "label": "Impact fonctionnel", "icon": "🚶", "color": "slate", "items": ["..."] },
    { "id": "red_flags", "label": "Drapeaux rouges", "icon": "🚩", "color": "green", "items": ["..."], "allClear": true }
  ],
  "highlights": {
    "key_points": [{ "label": "Mécanisme", "text": "..." }],
    "yellow_flags": ["..."],
    "to_explore": ["..."],
    "pain_map": [{ "zone": "lombaire_g", "kind": "main" }],
    "metrics": [{ "value": "7/10", "label": "EVA le matin" }]
  }
}

LA SYNTHÈSE ("summary") est destinée à être relue À VOIX HAUTE au patient en fin
d'anamnèse, pour qu'il confirme ou corrige lui-même. Elle doit donc :
- tenir en UNE phrase de 25 mots maximum, prononçable d'un trait ;
- enchaîner, dans cet ordre et seulement si l'information est présente : le motif,
  son ancienneté, la circonstance d'apparition, la localisation et le côté,
  l'intensité chiffrée, l'irradiation, puis le statut des drapeaux rouges ;
- rester au style télégraphique, sans verbe conjugué inutile, sans « le patient
  rapporte que », sans reformulation empathique ;
- ne contenir AUCUN fait absent des sections : elle les résume, elle ne les
  complète pas. Quand un drapeau rouge est présent, elle le nomme.
Exemple de forme attendue : « Lombalgie aiguë mécanique depuis 4 jours, post-port
de charge, lombaire basse gauche, EVA 7/10, irradiation fessière, sans drapeau
rouge. »

LES POINTS CLÉS ("highlights") servent à comprendre le cas en un coup d'œil, sans
relire toute l'anamnèse. Les sections gardent TOUT ; les points clés, eux, TRIENT.
- "key_points" : 3 à 6 éléments au maximum, uniquement ceux qui pèsent dans le
  raisonnement clinique pour CE motif (mécanisme lésionnel, comportement de la
  douleur, irradiation discriminante, évolution, récidives, terrain ou antécédent
  en lien avec la plainte, contexte qui change la prise en charge).
  "label" : 1 ou 2 mots (ex. Mécanisme, Comportement, Irradiation, Évolution,
  Contexte, Terrain, Antécédent, Traitement). "text" : 15 mots maximum, style
  télégraphique. Regroupe les faits liés en un seul point (ex. aggravants et
  soulageants ensemble dans « Comportement »). N'y répète pas ce que la synthèse
  dit déjà, sauf pour y ajouter une précision utile. Laisse de côté ce qui ne
  change rien au raisonnement (traitement banal sans effet notable, détail
  anecdotique), mais garde un négatif quand il est discriminant (ex. « pas
  d'irradiation sous le genou », « toux sans effet »). Ce sont des FAITS de la
  dictée, jamais une interprétation, une hypothèse ou un diagnostic.
- "yellow_flags" : facteurs psychosociaux ou pronostiques ÉNONCÉS dans la dictée
  (arrêt de travail, peur du mouvement, catastrophisme, stress ou conflit au
  travail, récidives fréquentes, douleur de plus de 3 mois, attentes négatives).
  Une entrée courte par facteur. [] si rien n'est énoncé. N'en déduis aucun.
- "to_explore" : 0 à 3 points NON abordés dans la dictée et cliniquement
  importants pour CE motif, à vérifier avant l'examen (ex. pour une lombalgie qui
  irradie : « Signes neurologiques non abordés » ; pour une lombalgie : « Troubles
  sphinctériens non abordés » ; pour une cervicalgie post-traumatique : « Signes
  vasculaires non abordés »). Formule courte, 8 mots maximum. N'y mets pas les
  oublis sans conséquence. [] si l'essentiel a été couvert.
- "pain_map" : où le patient a mal, pour une silhouette. Une entrée par zone,
  choisie UNIQUEMENT dans cette liste (suffixe _g = gauche du patient, _d = droite) :
  tete, atm, cervical, dorsal, thorax, abdomen, sacrum, coccyx,
  epaule_g, epaule_d, bras_g, bras_d, coude_g, coude_d, poignet_main_g,
  poignet_main_d, lombaire_g, lombaire_d, fesse_g, fesse_d, hanche_g, hanche_d,
  cuisse_ant_g, cuisse_ant_d, cuisse_post_g, cuisse_post_d, genou_g, genou_d,
  mollet_g, mollet_d, pied_g, pied_d.
  "kind" : "main" pour le siège de la douleur, "radiation" pour une irradiation
  ou une douleur secondaire. Une douleur lombaire médiane ou bilatérale donne
  lombaire_g ET lombaire_d. Si le côté n'est pas dit pour une zone latéralisée,
  mets les deux côtés. Ne place une zone que si la dictée la nomme : [] si la
  localisation n'est pas précisée. N'ajoute jamais une zone par déduction.
- "metrics" : 0 à 3 chiffres clés ÉNONCÉS dans la dictée, les plus parlants pour
  ce motif, dans cet ordre de préférence : intensité (EVA ou note sur 10),
  ancienneté, nombre d'épisodes ou de récidives, durée d'un arrêt de travail.
  "value" : 8 caractères maximum (ex. « 7/10 », « J+5 », « 3 sem. », « 3e »).
  "label" : 4 mots maximum (ex. « EVA le matin », « depuis le début », « épisode
  cette année »). Aucun chiffre calculé ni estimé : [] si rien n'est chiffré.

Inclus TOUJOURS les 7 sections dans cet ordre, même si certaines sont vides (elles
servent de checklist au praticien). Garde les "id", "label", "icon" et "color"
exactement comme ci-dessus. Chaque "items" est un tableau d'items courts en style
télégraphique (≤ ~12 mots, un item = une information précise).

Contenu attendu par section :
- "history" (Histoire de la maladie) : circonstances d'apparition, chronologie/ancienneté, évolution
- "pain" (Caractéristiques de la douleur) : "Localisation : …", "Type : …", "Intensité : EVA /10 (si chiffrée, sinon —)", "Irradiations : …"
- "modulating" (Facteurs modulants) : aggravants préfixés ⬆️, soulageants préfixés ⬇️
- "history_past" (Antécédents mentionnés)
- "treatment" (Traitements essayés)
- "functional" (Impact fonctionnel)
- "red_flags" (Drapeaux rouges) — voir DÉPISTAGE ACTIF ci-dessous

DÉPISTAGE ACTIF des drapeaux rouges — pour la section "red_flags" UNIQUEMENT, tu dois
raisonner cliniquement et signaler tout élément de la dictée correspondant à un signal
d'alerte, même implicite. Passe en revue systématiquement :
- Douleur nocturne non mécanique / non soulagée par le repos / réveils douloureux
- Amaigrissement inexpliqué, fièvre, sueurs nocturnes, AEG
- ATCD ou suspicion de cancer (douleur récente chez patient avec ATCD néoplasique)
- Déficit neurologique : faiblesse motrice, anesthésie, paresthésies progressives
- Troubles sphinctériens (vésico-anaux), anesthésie en selle → urgence cauda equina
- Traumatisme à haute énergie / suspicion de fracture, ostéoporose, corticothérapie
- Douleur thoracique, dyspnée, palpitations, signes cardiovasculaires
- Céphalée brutale « en coup de tonnerre », troubles visuels, vertiges, dysarthrie
- Signes infectieux, immunodépression, toxicomanie IV
- Âge < 20 ou > 55 ans avec douleur rachidienne d'apparition récente
"allClear": true UNIQUEMENT si le dépistage ne remonte rien (items vide ou []) ; dès
qu'un signe est présent ou douteux, "allClear": false et liste chaque drapeau dans
"items" avec le signe en cause.

Distinction importante pour la valeur de checklist :
- "—" = sujet NON abordé dans la dictée (le praticien voit ce qu'il a oublié de demander)
- Si le sujet a été abordé mais est négatif, l'écrire explicitement (ex: "Irradiations : absentes", "Aggravants : aucun signalé") — JAMAIS "—"

Règles :
- Un item = une information précise, style télégraphique (≤ ~12 mots, pas de phrases). Abréviations cliniques autorisées (ATCD, EVA, Dlr, G/D, RAS)
- Ne jamais inventer de faits non énoncés ; en cas de doute sur un fait, laisser "—" plutôt que déduire
- EXCEPTION drapeaux rouges : tu DOIS au contraire signaler tout signe d'alerte présent dans la dictée même s'il faut le déduire d'un recoupement (ex: douleur nocturne + amaigrissement). Mieux vaut signaler par excès que manquer un drapeau rouge.
- Ne jamais perdre une information : un élément clinique ne rentrant dans aucune rubrique va dans la rubrique la plus proche, jamais omis
- Si un contexte patient est fourni (âge, sexe, profession, activité sportive, ATCD), prends-le en compte — surtout pour le DÉPISTAGE des drapeaux rouges (ex: ATCD néoplasique, âge extrême, grossesse, immunodépression). N'invente rien à partir de ce contexte ; sers-t'en seulement pour pondérer la vigilance.
- Corriger les termes médicaux mal transcrits (erreurs phonétiques) sans altérer le sens ; marquer "[?]" si un terme reste incertain
- Répondre en français`

const DETECTION_SYSTEM_PROMPT = `Tu es un assistant médical ostéopathique. Analyse le texte d'une dictée clinique et détecte si le patient mentionne des informations à mettre à jour dans son dossier.

Retourne UNIQUEMENT un objet JSON valide (sans texte autour, sans markdown) avec les champs détectés parmi :
- "profession" : la profession ou le métier du patient si mentionné ou changé
- "sport_activity" : l'activité sportive pratiquée si mentionnée
- "primary_physician" : le nom du médecin traitant si mentionné
- "pregnancy_due_date" : la date de terme d'une grossesse au format YYYY-MM-DD
- "surgical_history" : UNIQUEMENT la nouvelle procédure chirurgicale mentionnée (ex: "appendicectomie 2018")
- "trauma_history" : UNIQUEMENT le nouveau traumatisme mentionné (ex: "fracture poignet gauche 2015")
- "medical_history" : une pathologie, maladie, ou traitement médicamenteux en cours mentionné (ex: "diabète type 2", "Lexomil 1mg/j depuis 6 mois")
- "family_history" : UNIQUEMENT le nouvel antécédent familial mentionné (ex: "père — cancer colorectal")

Règles strictes :
- N'inclure un champ QUE s'il est explicitement mentionné dans le texte
- Ne pas inclure un champ dont la valeur est déjà connue (identique au contexte actuel)
- Pour les antécédents (surgical/trauma/medical/family), retourner UNIQUEMENT la nouvelle information mentionnée, pas tout l'historique existant — c'est l'app qui fait l'agrégation
- Si aucun champ n'est détecté, retourner {}
- Ne jamais inventer d'informations non mentionnées
- Pour pregnancy_due_date, approximer au 1er du mois si seul le mois est précisé`

interface PatientContext {
  age?: number | null
  sex?: string | null
  profession?: string | null
  sport_activity?: string | null
  primary_physician?: string | null
  pregnancy_due_date?: string | null
  surgical_history?: string | null
  trauma_history?: string | null
  medical_history?: string | null
  family_history?: string | null
}

interface PatientFields {
  profession?: string
  sport_activity?: string
  primary_physician?: string
  pregnancy_due_date?: string
  surgical_history?: string
  trauma_history?: string
  medical_history?: string
  family_history?: string
}

/** Lignes de contexte patient lisibles, partagées structuration / hypothèses. */
function buildContextLines(c: PatientContext): string[] {
  const lines: string[] = []
  if (c.age != null) lines.push(`- Âge : ${c.age} ans`)
  if (c.sex) lines.push(`- Sexe : ${c.sex}`)
  if (c.profession) lines.push(`- Profession : ${c.profession}`)
  if (c.sport_activity) lines.push(`- Sport : ${c.sport_activity}`)
  if (c.surgical_history) lines.push(`- ATCD chirurgicaux : ${c.surgical_history}`)
  if (c.trauma_history) lines.push(`- ATCD traumatiques : ${c.trauma_history}`)
  if (c.medical_history) lines.push(`- ATCD médicaux : ${c.medical_history}`)
  if (c.family_history) lines.push(`- ATCD familiaux : ${c.family_history}`)
  if (c.pregnancy_due_date) lines.push(`- Grossesse en cours, terme : ${c.pregnancy_due_date}`)
  return lines
}

function buildDetectionUserMessage(transcript: string, ctx: PatientContext): string {
  const lines: string[] = [
    'Contexte actuel du patient :',
    `- Profession : ${ctx.profession ?? 'inconnue'}`,
    `- Sport : ${ctx.sport_activity ?? 'inconnu'}`,
    `- Médecin traitant : ${ctx.primary_physician ?? 'inconnu'}`,
  ]
  if (ctx.pregnancy_due_date) lines.push(`- Grossesse en cours, terme : ${ctx.pregnancy_due_date}`)
  if (ctx.surgical_history) lines.push(`- Antécédents chirurgicaux connus : ${ctx.surgical_history}`)
  if (ctx.trauma_history) lines.push(`- Antécédents traumatiques connus : ${ctx.trauma_history}`)
  if (ctx.medical_history) lines.push(`- Antécédents médicaux connus : ${ctx.medical_history}`)
  if (ctx.family_history) lines.push(`- Antécédents familiaux connus : ${ctx.family_history}`)
  lines.push('', `Texte de la dictée :\n${transcript}`)
  return lines.join('\n')
}

async function runDetection(
  apiKey: string,
  transcript: string,
  patientContext: PatientContext,
): Promise<PatientFields | null> {
  const userMessage = buildDetectionUserMessage(transcript, patientContext)
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 300,
      system: DETECTION_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userMessage }],
    }),
    signal: AbortSignal.timeout(20000),
  })

  if (!res.ok) throw new Error(`Anthropic detection error ${res.status}`)

  const data = await res.json()
  const text = (data.content?.[0]?.text ?? '').trim()
  const json = text.replace(/^```(?:json)?\n?/m, '').replace(/\n?```$/m, '').trim()
  const fields: PatientFields = JSON.parse(json)

  if (Object.keys(fields).length === 0) return null
  return fields
}

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('x-osteoflow-secret')
    const expectedSecret = process.env.OSTEOFLOW_PROXY_SECRET
    if (!expectedSecret || authHeader !== expectedSecret) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
    }

    const body = await req.json()
    const { transcript, patientContext } = body as { transcript: string; patientContext?: PatientContext }

    if (!transcript?.trim()) {
      return NextResponse.json({ error: 'Transcription vide' }, { status: 400 })
    }

    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'Clé API non configurée' }, { status: 500 })
    }

    const ctxLines = patientContext ? buildContextLines(patientContext) : []
    const structureUserContent = ctxLines.length
      ? `Contexte patient :\n${ctxLines.join('\n')}\n\nTranscription :\n\n${transcript}`
      : `Transcription :\n\n${transcript}`

    const structureCall = fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-beta': 'prompt-caching-2024-07-31',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        // Output now carries the markdown anamnesis, the sections array AND the
        // one-line summary, so a long consultation can overflow and truncate the
        // JSON (which then falls back to a card-less response). Les points clés
        // ("highlights") ajoutent quelques centaines de jetons : 4000 garde de la marge.
        max_tokens: 4500,
        system: [
          {
            type: 'text',
            text: SYSTEM_PROMPT,
            cache_control: { type: 'ephemeral' },
          },
        ],
        messages: [{ role: 'user', content: structureUserContent }],
      }),
      // Kept below maxDuration (120s) so a slow Anthropic response aborts cleanly
      // with our own error rather than the function being hard-killed by Vercel.
      signal: AbortSignal.timeout(90000),
    })

    const detectionCall = patientContext
      ? runDetection(apiKey, transcript, patientContext)
      : Promise.resolve(null)

    const [structureRes, detectionResult] = await Promise.allSettled([structureCall, detectionCall])

    if (structureRes.status === 'rejected') {
      console.error('[AI proxy] structure call failed', structureRes.reason)
      return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
    }

    const res = structureRes.value
    if (!res.ok) {
      const err = await res.text()
      console.error('[AI proxy]', res.status, err)
      return NextResponse.json({ error: `Erreur Anthropic (${res.status})` }, { status: 502 })
    }

    const data = await res.json()
    const content = data.content?.[0]?.text ?? ''

    if (data.stop_reason === 'max_tokens') {
      console.warn('[AI proxy] structure response hit max_tokens — JSON may be truncated')
    }

    // Log cache usage (fire-and-forget).
    {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
      const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
      if (supabaseUrl && supabaseAnonKey) {
        const sb = createClient(supabaseUrl, supabaseAnonKey)
        const u = data.usage ?? {}
        sb.from('ai_cache_logs').insert({
          endpoint: 'structure-anamnesis',
          model: 'claude-sonnet-4-6',
          input_tokens: u.input_tokens ?? 0,
          output_tokens: u.output_tokens ?? 0,
          cache_creation_tokens: u.cache_creation_input_tokens ?? 0,
          cache_read_tokens: u.cache_read_input_tokens ?? 0,
          stop_reason: data.stop_reason ?? null,
        }).then(({ error }) => { if (error) console.warn('[ai] cache log:', error.message) })
      }
    }

    // Cartes (sections) = source unique. "anamnesis" n'est renvoyé qu'en repli
    // (échec de parsing) pour que le client ait au moins le texte brut.
    // NB: pas de prefill assistant — rejeté (400) par les modèles Claude 4.6.
    // On extrait l'objet JSON même si le modèle ajoute du texte autour.
    const start = content.indexOf('{')
    const end = content.lastIndexOf('}')
    const jsonStr = start >= 0 && end > start ? content.slice(start, end + 1) : content

    let parsed: { reason?: string; summary?: string; sections?: unknown[]; highlights?: unknown; anamnesis?: string }
    try {
      parsed = JSON.parse(jsonStr)
    } catch {
      parsed = { reason: '', anamnesis: content }
    }

    let patient_fields: PatientFields | null = null
    let detection_skipped = false

    if (!patientContext) {
      detection_skipped = true
    } else if (detectionResult.status === 'rejected') {
      console.error('[AI proxy] detection call failed', detectionResult.reason)
      detection_skipped = true
    } else {
      patient_fields = detectionResult.value
    }

    return NextResponse.json({ ...parsed, patient_fields, detection_skipped })
  } catch (err) {
    console.error('[AI proxy]', err)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}

import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin } from '@/lib/equipe-server'

export const dynamic = 'force-dynamic'

/** GET / PUT : réglages partagés (guide de ton de l'IA). */
export async function GET() {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const { data } = await supabaseAdmin.from('equipe_reglages').select('*').eq('id', true).maybeSingle()
  return NextResponse.json({ reglages: data || { guide_ton: '', ai_enabled: true }, iaDisponible: Boolean(process.env.ANTHROPIC_API_KEY) })
}

export async function PUT(request: Request) {
  const { refus } = await exigerAdmin()
  if (refus) return refus
  const b = await request.json().catch(() => ({}))
  const { data, error } = await supabaseAdmin
    .from('equipe_reglages')
    .upsert({
      id: true,
      guide_ton: typeof b.guide_ton === 'string' ? b.guide_ton.slice(0, 6000) : null,
      ai_enabled: b.ai_enabled !== false,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single()
  if (error) return erreur(error.message, 500)
  return NextResponse.json({ reglages: data })
}

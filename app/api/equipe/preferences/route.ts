import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin } from '@/lib/equipe-server'
import { NOTIF_CATEGORIES } from '@/lib/equipe'

export const dynamic = 'force-dynamic'

const DEFAUT = { muted_categories: ['inscription'], quiet_start: 21, quiet_end: 8, role_title: null }

export async function GET() {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  const { data } = await supabaseAdmin.from('equipe_preferences').select('*').eq('profile_id', admin.id).maybeSingle()
  return NextResponse.json({ preferences: data || { profile_id: admin.id, ...DEFAUT } })
}

export async function PUT(request: Request) {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  const b = await request.json().catch(() => ({}))
  const heure = (h: any) => (h === null || h === '' ? null : Math.min(23, Math.max(0, Math.round(Number(h)))))
  const ligne = {
    profile_id: admin.id,
    muted_categories: Array.isArray(b.muted_categories) ? b.muted_categories.filter((c: string) => NOTIF_CATEGORIES.includes(c as any)) : [],
    quiet_start: heure(b.quiet_start),
    quiet_end: heure(b.quiet_end),
    role_title: b.role_title ? String(b.role_title).slice(0, 80) : null,
    updated_at: new Date().toISOString(),
  }
  const { data, error } = await supabaseAdmin.from('equipe_preferences').upsert(ligne).select().single()
  if (error) return erreur(error.message, 500)
  return NextResponse.json({ preferences: data })
}

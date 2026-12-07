import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-server'
import { erreur, exigerAdmin } from '@/lib/equipe-server'
import { DEPENSE_CATEGORIES, PRODUITS } from '@/lib/equipe'

export const dynamic = 'force-dynamic'

/** POST : nouvelle dépense. `recurring` : recopiée chaque mois. */
export async function POST(request: Request) {
  const { admin, refus } = await exigerAdmin()
  if (refus) return refus
  const b = await request.json().catch(() => ({}))
  const label = String(b.label || '').trim()
  const euros = Number(String(b.montant ?? '').replace(',', '.'))
  if (!label || !Number.isFinite(euros) || euros < 0) return erreur('Libellé et montant obligatoires')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.spent_on || '')) return erreur('Date invalide')

  const { data, error } = await supabaseAdmin
    .from('equipe_depenses')
    .insert({
      spent_on: b.spent_on,
      label,
      category: DEPENSE_CATEGORIES.includes(b.category) ? b.category : 'autre',
      amount_cents: Math.round(euros * 100),
      product: PRODUITS.includes(b.product) ? b.product : null,
      recurring: Boolean(b.recurring),
      created_by: admin.id,
    })
    .select()
    .single()
  if (error) return erreur(error.message, 500)
  return NextResponse.json({ depense: data })
}

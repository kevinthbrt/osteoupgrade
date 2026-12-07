/**
 * Objectifs du mois : cible saisie par l'équipe, valeur mesurée ici.
 *
 * Les clés connues (OBJECTIFS_AUTO) se mesurent seules ; toute autre clé
 * garde la valeur saisie à la main (`manual_value`).
 */

import { supabaseAdmin } from '@/lib/supabase-server'
import { ajouterMois } from '@/lib/equipe'
import { ventesDuMois } from '@/lib/equipe-compta'

export type ObjectifMesure = {
  id: string
  key: string
  label: string
  target: number
  valeur: number | null
  owner_id: string | null
  auto: boolean
}

export async function mesures(mois: string): Promise<Record<string, number | null>> {
  const fin = ajouterMois(mois, 1)
  const debutIso = `${mois}T00:00:00Z`
  const finIso = `${fin}T00:00:00Z`
  const [essais, conversions, publications, contenus, ventes] = await Promise.all([
    supabaseAdmin.from('profiles').select('id', { count: 'exact', head: true }).gte('trial_used_at', debutIso).lt('trial_used_at', finIso),
    supabaseAdmin
      .from('admin_customer_overview')
      .select('id', { count: 'exact', head: true })
      .eq('has_trialed', true)
      .gte('first_subscribed_at', debutIso)
      .lt('first_subscribed_at', finIso),
    supabaseAdmin.from('equipe_publications').select('id', { count: 'exact', head: true }).eq('status', 'publie').gte('published_at', debutIso).lt('published_at', finIso),
    supabaseAdmin.from('equipe_sorties').select('id', { count: 'exact', head: true }).gte('released_at', mois).lt('released_at', fin),
    ventesDuMois(mois),
  ])
  return {
    essais: essais.count ?? null,
    conversions: conversions.count ?? null,
    publications: publications.count ?? null,
    contenus_livres: contenus.count ?? null,
    ventes_eur: ventes == null ? null : Math.round(ventes / 100),
  }
}

export async function objectifsDuMois(mois: string): Promise<ObjectifMesure[]> {
  const { data } = await supabaseAdmin.from('equipe_objectifs').select('*').eq('month', mois).order('created_at')
  if (!data?.length) return []
  const m = await mesures(mois)
  return data.map((o: any) => {
    const auto = o.key in m
    return {
      id: o.id,
      key: o.key,
      label: o.label,
      target: Number(o.target),
      valeur: auto ? m[o.key] : o.manual_value == null ? null : Number(o.manual_value),
      owner_id: o.owner_id,
      auto,
    }
  })
}

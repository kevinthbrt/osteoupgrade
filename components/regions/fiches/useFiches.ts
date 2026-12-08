'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { fetchProfilePayload } from '@/lib/profile-client'
import { hasOsteoupgrade } from '@/lib/entitlements'
import { chargerFiches, type Fiche } from '@/lib/fiches'

export type DonneesFiches = {
  module: { id: string; slug: string; title: string; status: string }
  fiches: Fiche[]
  /** Titre de chaque chapitre du parcours, pour les renvois « Vu dans ». */
  chapitres: Record<string, string>
  abonne: boolean
}

/** Charge le parcours, ses fiches et les titres de ses chapitres. */
export function useFiches(slug: string) {
  const router = useRouter()
  const [etat, setEtat] = useState<{ chargement: boolean; donnees: DonneesFiches | null }>({
    chargement: true,
    donnees: null,
  })

  useEffect(() => {
    let annule = false
    void (async () => {
      try {
        const payload = await fetchProfilePayload()
        if (!payload?.user) {
          router.push('/')
          return
        }
        const { data: module } = await supabase
          .from('region_modules')
          .select('id, slug, title, status')
          .eq('slug', slug)
          .maybeSingle()
        if (!module) {
          if (!annule) setEtat({ chargement: false, donnees: null })
          return
        }
        const abonne = hasOsteoupgrade(payload.profile)
        const [fiches, { data: chapitres }] = await Promise.all([
          // La base ne renvoie rien à un compte sans accès (RLS).
          chargerFiches(module.id).catch(() => [] as Fiche[]),
          supabase.from('region_chapters').select('slug, title').eq('module_id', module.id),
        ])
        if (annule) return
        setEtat({
          chargement: false,
          donnees: {
            module,
            fiches,
            chapitres: Object.fromEntries((chapitres || []).map((c: any) => [c.slug, c.title])),
            abonne,
          },
        })
      } catch (error) {
        console.error('Erreur de chargement des fiches:', error)
        if (!annule) setEtat({ chargement: false, donnees: null })
      }
    })()
    return () => {
      annule = true
    }
  }, [slug, router])

  return etat
}

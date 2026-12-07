'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Check, RotateCcw, Sparkles } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { imagePersonnage } from '@/lib/personnages'
import { jourParis } from '@/lib/progression'
import { apresReponse, cartesDuJour, decouper, REVISIONS_PAR_JOUR, type PointCle } from '@/lib/revisions'

type Carte = PointCle & { boite: number }

const jourDe = (iso: string) => jourParis(new Date(iso))

/**
 * Révisions du jour sur le tableau de bord : trois points clés des chapitres
 * terminés, à se rappeler avant de retourner la carte. Rien ne s'affiche
 * tant qu'aucun chapitre n'est terminé.
 */
export default function Revisions({
  userId,
  abonne,
}: {
  userId: string | null
  /** Accès OsteoUpgrade : sans lui, seuls les chapitres en accès libre sont révisés. */
  abonne: boolean
}) {
  const [cartes, setCartes] = useState<Carte[] | null>(null)
  const [dejaFaites, setDejaFaites] = useState(0)
  const [n, setN] = useState(0)
  const [retournee, setRetournee] = useState(false)
  const [souvenus, setSouvenus] = useState(0)
  const [envoi, setEnvoi] = useState(false)

  useEffect(() => {
    if (!userId) return
    let annule = false
    ;(async () => {
      const { data: faits } = await supabase
        .from('region_chapter_progress')
        .select('chapter_id, completed_at')
        .eq('user_id', userId)
      if (!faits?.length) return
      const [{ data: chapitres }, { data: lignes }] = await Promise.all([
        supabase
          .from('region_chapters')
          .select('id, slug, title, key_points, order_index, is_free_access, region_modules(slug, order_index, is_free_access)')
          .in('id', faits.map((f: any) => f.chapter_id)),
        supabase
          .from('region_revisions')
          .select('chapter_id, point_index, boite, a_revoir, derniere_revision')
          .eq('user_id', userId),
      ])
      const termineLe = new Map(faits.map((f: any) => [f.chapter_id, f.completed_at ? jourDe(f.completed_at) : '0000-00-00']))
      // Un compte sans formule OsteoUpgrade (abonnement résilié, par exemple)
      // ne révise que les chapitres en accès libre : les autres sont fermés.
      const ouverts = (chapitres || []).filter(
        (c: any) => abonne || c.is_free_access || c.region_modules?.is_free_access
      )
      const points: PointCle[] = ouverts.flatMap((c: any) =>
        (Array.isArray(c.key_points) ? c.key_points : []).map((texte: string, index: number) => ({
          chapterId: c.id,
          index,
          texte,
          chapitre: c.title,
          lien: `/regions/${c.region_modules?.slug}/${c.slug}`,
          termineLe: termineLe.get(c.id) as string,
          ordre: (c.region_modules?.order_index ?? 0) * 1000 + (c.order_index ?? 0),
        }))
      )
      const { cartes: du, faitesAujourdhui } = cartesDuJour(points, lignes || [], jourParis(), jourDe)
      if (annule) return
      setDejaFaites(faitesAujourdhui)
      setCartes(du)
    })().catch(() => {})
    return () => {
      annule = true
    }
  }, [userId, abonne])

  if (!userId || cartes === null) return null
  // Rien de dû et rien fait aujourd'hui : pas de carte vide sur le tableau de bord.
  if (cartes.length === 0 && dejaFaites === 0) return null

  const repondre = async (souvenu: boolean) => {
    const carte = cartes[n]
    if (!carte || envoi) return
    setEnvoi(true)
    const suite = apresReponse(carte.boite, souvenu, jourParis())
    const { data: existante } = await supabase
      .from('region_revisions')
      .select('revisions')
      .eq('user_id', userId)
      .eq('chapter_id', carte.chapterId)
      .eq('point_index', carte.index)
      .maybeSingle()
    await supabase.from('region_revisions').upsert({
      user_id: userId,
      chapter_id: carte.chapterId,
      point_index: carte.index,
      boite: suite.boite,
      a_revoir: suite.a_revoir,
      revisions: (existante?.revisions ?? 0) + 1,
      derniere_revision: new Date().toISOString(),
    })
    if (souvenu) setSouvenus((s) => s + 1)
    setRetournee(false)
    setN((x) => x + 1)
    setEnvoi(false)
  }

  const total = cartes.length
  const fini = n >= total
  const carte = cartes[n]
  const { amorce, suite } = carte ? decouper(carte.texte) : { amorce: null, suite: '' }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 via-white to-amber-50 p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imagePersonnage('osteo', fini ? 'sourire' : 'attention')} alt="" className="h-28 w-auto self-center perso-repos" />
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-700">
            <Sparkles className="h-3.5 w-3.5" />
            Révisions du jour
            {!fini && total > 1 && (
              <span className="font-medium normal-case tracking-normal text-amber-600">
                · {n + 1}/{total}
              </span>
            )}
          </p>

          {fini ? (
            <>
              <p className="mt-1 font-bold text-slate-900">
                {total > 0
                  ? `Révisions terminées : ${souvenus} sur ${total} retrouvé${souvenus > 1 ? 's' : ''}.`
                  : `Vos ${Math.min(dejaFaites, REVISIONS_PAR_JOUR)} révisions du jour sont faites.`}
              </p>
              <p className="mt-0.5 text-sm text-slate-600">
                Les points retrouvés reviendront plus tard, les autres dès demain.
              </p>
            </>
          ) : (
            <>
              <p className="mt-1 text-sm text-slate-500">
                Chapitre « {carte.chapitre} »
              </p>
              {amorce ? (
                <p className="mt-1 font-semibold text-slate-900">
                  {amorce} :{' '}
                  {retournee ? (
                    <span className="font-normal text-slate-700">{suite}</span>
                  ) : (
                    <span className="font-normal text-slate-400">…</span>
                  )}
                </p>
              ) : retournee ? (
                <p className="mt-1 text-slate-800">{suite}</p>
              ) : (
                <p className="mt-1 font-semibold text-slate-900">
                  Quel point clé de ce chapitre vous revient ? Formulez-le, puis retournez la carte.
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {!retournee ? (
                  <button
                    type="button"
                    onClick={() => setRetournee(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-amber-600"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Retourner la carte
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={envoi}
                      onClick={() => repondre(true)}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
                    >
                      <Check className="h-4 w-4" />
                      Je m’en souvenais
                    </button>
                    <button
                      type="button"
                      disabled={envoi}
                      onClick={() => repondre(false)}
                      className="inline-flex items-center gap-2 rounded-xl border border-amber-300 bg-white px-4 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-50 disabled:opacity-60"
                    >
                      À revoir
                    </button>
                    <Link
                      href={carte.lien}
                      className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-800"
                    >
                      Relire le chapitre <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

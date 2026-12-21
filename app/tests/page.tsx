'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import AuthLayout from '@/components/AuthLayout'
import FreeContentGate from '@/components/FreeContentGate'
import FreeUserBanner from '@/components/FreeUserBanner'
import Loupe from '@/components/academie/Loupe'
import CarteTests from '@/components/tests/CarteTests'
import CarteFiche from '@/components/tests/CarteFiche'
import FicheDetail from '@/components/tests/FicheDetail'
import GuideValeurs from '@/components/tests/GuideValeurs'
import NouveauClusterModal from '@/components/tests/NouveauClusterModal'
import { supabase } from '@/lib/supabase'
import { fetchProfilePayload } from '@/lib/profile-client'
import { planOf } from '@/lib/entitlements'
import {
  CATEGORIES_GRATUITES,
  TOUTES_ZONES,
  TRIS,
  ZONES_CORPS,
  ZONES_GENERALES,
  correspond,
  FIGURE_TESTS,
  forceRvNegatif,
  forceRvPositif,
  formater,
  nombre,
  regionDeSecours,
  trier,
  utilePourConfirmer,
  utilePourExclure,
  type ClusterOrtho,
  type TestOrtho,
  type Tri,
  type ZoneTests,
} from '@/lib/tests-ortho'
import {
  ArrowDown,
  Brain,
  Layers,
  Loader2,
  Lock,
  PlayCircle,
  Plus,
  Search,
  ShieldCheck,
  ShieldX,
  Sparkles,
  Stethoscope,
  X,
} from 'lucide-react'

type Item = TestOrtho | ClusterOrtho
type Onglet = 'tout' | 'clusters' | 'tests'

const estCluster = (i: Item): i is ClusterOrtho => 'tests' in i

export default function TestsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<any>(null)
  const [tests, setTests] = useState<TestOrtho[]>([])
  const [clusters, setClusters] = useState<ClusterOrtho[]>([])

  const [zoneId, setZoneId] = useState<string | null>('epaule')
  const [sousCategorie, setSousCategorie] = useState<string | null>(null)
  const [requete, setRequete] = useState('')
  const [onglet, setOnglet] = useState<Onglet>('tout')
  const [avecVideo, setAvecVideo] = useState(false)
  const [pourConfirmer, setPourConfirmer] = useState(false)
  const [pourExclure, setPourExclure] = useState(false)
  const [tri, setTri] = useState<Tri>('nom')

  const [ouverte, setOuverte] = useState<{ item: Item; retour: ClusterOrtho | null } | null>(null)
  const [nouveauCluster, setNouveauCluster] = useState(false)
  const fiches = useRef<HTMLElement>(null)

  const admin = profile?.role === 'admin'
  const limite = profile?.role === 'free' || profile?.role === 'trial'

  const charger = useCallback(async () => {
    const [{ data: testsData }, { data: clustersData }, { data: liens }] = await Promise.all([
      supabase.from('orthopedic_tests').select('*').order('name'),
      supabase.from('orthopedic_test_clusters').select('*').order('name'),
      supabase.from('orthopedic_test_cluster_items').select('cluster_id, test_id, order_index'),
    ])

    const lesTests: TestOrtho[] = (testsData || []).map((t: any) => ({
      ...t,
      region: t.category || regionDeSecours(t.name),
    }))
    const parId = new Map(lesTests.map((t) => [t.id, t]))
    const ordonnes = [...(liens || [])].sort((a: any, b: any) => (a.order_index ?? 0) - (b.order_index ?? 0))

    setTests(lesTests)
    setClusters(
      (clustersData || []).map((c: any) => ({
        ...c,
        region: c.region || 'Systémique',
        tests: ordonnes
          .filter((l: any) => l.cluster_id === c.id)
          .map((l: any) => parId.get(l.test_id))
          .filter(Boolean) as TestOrtho[],
      }))
    )
  }, [])

  useEffect(() => {
    void (async () => {
      try {
        const payload = await fetchProfilePayload()
        if (!payload?.user) {
          router.push('/')
          return
        }
        setProfile(payload.profile)
        await charger()
      } catch (error) {
        console.error('Erreur de chargement des tests :', error)
      } finally {
        setLoading(false)
      }
    })()
  }, [router, charger])

  /* ---------------------------------------------------------------- */
  /* Accès                                                             */
  /* ---------------------------------------------------------------- */

  const zoneVerrouillee = useCallback(
    (z: ZoneTests | undefined) => Boolean(limite && z && !z.categories.some((c) => CATEGORIES_GRATUITES.includes(c))),
    [limite]
  )
  const itemVerrouille = useCallback(
    (i: Item) => Boolean(limite && (!CATEGORIES_GRATUITES.includes(i.region) || !i.is_free_access)),
    [limite]
  )

  /* ---------------------------------------------------------------- */
  /* Sélection                                                         */
  /* ---------------------------------------------------------------- */

  const zone = TOUTES_ZONES.find((z) => z.id === zoneId)
  const dansZone = useCallback((i: Item, z: ZoneTests) => z.categories.includes(i.region), [])

  const compte = useCallback(
    (id: string) => {
      const z = TOUTES_ZONES.find((zz) => zz.id === id)
      if (!z) return 0
      return tests.filter((t) => dansZone(t, z)).length + clusters.filter((c) => dansZone(c, z)).length
    },
    [tests, clusters, dansZone]
  )

  const recherche = requete.trim().length > 0

  const { clustersAffiches, testsAffiches } = useMemo(() => {
    const garder = (i: Item) => {
      if (recherche) {
        if (!correspond(i, requete)) return false
      } else if (zone) {
        if (!dansZone(i, zone)) return false
        if (sousCategorie && i.region !== sousCategorie) return false
      }
      if (avecVideo && !i.video_url) return false
      if (pourConfirmer && !utilePourConfirmer(i)) return false
      if (pourExclure && !utilePourExclure(i)) return false
      return true
    }
    return {
      clustersAffiches: onglet === 'tests' ? [] : trier(clusters.filter(garder), tri),
      testsAffiches: onglet === 'clusters' ? [] : trier(tests.filter(garder), tri),
    }
  }, [tests, clusters, zone, sousCategorie, recherche, requete, onglet, avecVideo, pourConfirmer, pourExclure, tri, dansZone])

  const liste: Item[] = useMemo(() => [...clustersAffiches, ...testsAffiches], [clustersAffiches, testsAffiches])

  const choisirZone = (id: string | null) => {
    setZoneId(id)
    setSousCategorie(null)
    setRequete('')
  }

  const reinitialiserFiltres = () => {
    setAvecVideo(false)
    setPourConfirmer(false)
    setPourExclure(false)
    setOnglet('tout')
    setSousCategorie(null)
    setRequete('')
  }

  /* ---------------------------------------------------------------- */
  /* Fiche ouverte, et lien direct ?test=… ou ?cluster=…               */
  /* ---------------------------------------------------------------- */

  const ouvrir = useCallback(
    (item: Item, retour: ClusterOrtho | null = null) => {
      if (itemVerrouille(item)) return
      setOuverte({ item, retour })
      const url = new URL(window.location.href)
      url.searchParams.delete('test')
      url.searchParams.delete('cluster')
      url.searchParams.set(estCluster(item) ? 'cluster' : 'test', item.id)
      window.history.replaceState(null, '', url)
    },
    [itemVerrouille]
  )

  const fermer = useCallback(() => {
    setOuverte(null)
    const url = new URL(window.location.href)
    url.searchParams.delete('test')
    url.searchParams.delete('cluster')
    window.history.replaceState(null, '', url)
  }, [])

  // À l'arrivée : la fiche demandée par l'URL, et sa région sur la carte.
  const lienTraite = useRef(false)
  useEffect(() => {
    if (loading || lienTraite.current) return
    lienTraite.current = true
    const params = new URLSearchParams(window.location.search)
    const item: Item | undefined = params.get('test')
      ? tests.find((t) => t.id === params.get('test'))
      : params.get('cluster')
        ? clusters.find((c) => c.id === params.get('cluster'))
        : undefined
    const zoneDepart = item
      ? TOUTES_ZONES.find((z) => z.categories.includes(item.region))
      : limite
        ? ZONES_CORPS.find((z) => !zoneVerrouillee(z))
        : ZONES_CORPS.find((z) => z.id === 'epaule')
    if (zoneDepart) setZoneId(zoneDepart.id)
    if (item) ouvrir(item)
  }, [loading, tests, clusters, limite, zoneVerrouillee, ouvrir])

  const rang = ouverte
    ? liste.findIndex((i) => i.id === ouverte.item.id && estCluster(i) === estCluster(ouverte.item))
    : -1
  const naviguer = (delta: number) => {
    let r = rang + delta
    while (r >= 0 && r < liste.length && itemVerrouille(liste[r])) r += delta
    if (r >= 0 && r < liste.length) ouvrir(liste[r])
  }

  const supprimerTest = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce test ?')) return
    await supabase.from('orthopedic_tests').delete().eq('id', id)
    await charger()
  }
  const supprimerCluster = async (id: string) => {
    if (!confirm('Supprimer ce cluster et ses liens avec les tests ?')) return
    await supabase.from('orthopedic_test_cluster_items').delete().eq('cluster_id', id)
    await supabase.from('orthopedic_test_clusters').delete().eq('id', id)
    await charger()
  }
  const lienModification = (i: Item) =>
    estCluster(i) ? `/admin/tests/cluster/${i.id}/edit` : `/admin/tests/${i.id}/edit`

  if (loading) {
    return (
      <AuthLayout>
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
        </div>
      </AuthLayout>
    )
  }

  const nbVideos = tests.filter((t) => t.video_url).length + clusters.filter((c) => c.video_url).length
  const filtresActifs = avecVideo || pourConfirmer || pourExclure || onglet !== 'tout' || Boolean(sousCategorie)
  const verrouZone = !recherche && zoneVerrouillee(zone)

  const carte = (i: Item) => (
    <FreeContentGate key={`${estCluster(i) ? 'c' : 't'}-${i.id}`} isLocked={itemVerrouille(i)} className="h-full">
      <CarteFiche
        item={i}
        onOuvrir={() => ouvrir(i)}
        afficherRegion={recherche || !zone}
        admin={admin}
        onModifier={() => router.push(lienModification(i))}
        onSupprimer={() => (estCluster(i) ? supprimerCluster(i.id) : supprimerTest(i.id))}
      />
    </FreeContentGate>
  )

  return (
    <AuthLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        {limite && <FreeUserBanner plan={planOf(profile)} />}

        {/* En-tête */}
        <header className="relative overflow-hidden rounded-3xl bg-slate-950 p-6 text-white shadow-xl sm:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-600/40 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/personnages/scientifique/presente.webp"
            alt=""
            className="pointer-events-none absolute -bottom-4 right-2 hidden h-64 w-auto select-none drop-shadow-2xl lg:block"
          />
          <div className="relative lg:pr-64">
            <div className="flex items-center gap-2 text-violet-300">
              <Stethoscope className="h-5 w-5" />
              <span className="text-sm font-semibold uppercase tracking-widest">Tests orthopédiques</span>
            </div>
            <h1 className="mt-3 max-w-2xl text-3xl font-bold leading-tight sm:text-4xl">Le bon test, au bon moment</h1>
            <p className="mt-3 max-w-2xl text-slate-300">
              Choisissez une région sur le patient, ou cherchez un test par son nom. Chaque fiche montre sa réalisation,
              sa vidéo et ce qu’il vaut vraiment pour confirmer ou exclure.
            </p>

            <div className="relative mt-6 max-w-xl">
              <Search className="pointer-events-none absolute left-4 top-1/2 z-10 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                inputMode="search"
                enterKeyHint="search"
                aria-label="Rechercher un test ou un cluster"
                value={requete}
                onChange={(e) => setRequete(e.target.value)}
                placeholder="Rechercher un test, un cluster, une indication…"
                className="w-full rounded-2xl border border-white/15 bg-white/10 py-3 pl-12 pr-10 text-white placeholder:text-slate-400 backdrop-blur focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-500/40"
              />
              {recherche && (
                <button
                  type="button"
                  onClick={() => setRequete('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:text-white"
                  aria-label="Effacer la recherche"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat icone={<Stethoscope className="h-4 w-4" />} valeur={tests.length} libelle="tests" />
              <Stat icone={<Layers className="h-4 w-4" />} valeur={clusters.length} libelle="clusters" />
              <Stat icone={<PlayCircle className="h-4 w-4" />} valeur={nbVideos} libelle="vidéos" />
              <Stat
                icone={<ShieldCheck className="h-4 w-4" />}
                valeur={tests.filter(utilePourConfirmer).length}
                libelle="tests pour confirmer"
              />
            </dl>

            {admin && (
              <div className="mt-6 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => router.push('/admin/tests/new')}
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/20 hover:bg-white/20"
                >
                  <Plus className="h-4 w-4" />
                  Nouveau test
                </button>
                <button
                  type="button"
                  onClick={() => setNouveauCluster(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/20 hover:bg-white/20"
                >
                  <Layers className="h-4 w-4" />
                  Nouveau cluster
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Carte du corps et région choisie */}
        {!recherche && (
          <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="relative overflow-hidden rounded-3xl border border-violet-100 bg-gradient-to-b from-violet-50 via-white to-fuchsia-50 p-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-300/30 blur-3xl"
              />
              <div className="relative mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-violet-700">
                <span>Choisissez une région</span>
                <button
                  type="button"
                  onClick={() => choisirZone(null)}
                  className={`rounded-full px-2.5 py-0.5 ${zone ? 'hover:bg-violet-100' : 'bg-violet-600 text-white'}`}
                >
                  Toutes les régions
                </button>
              </div>
              <CarteTests
                compte={compte}
                verrouillee={(id) => zoneVerrouillee(TOUTES_ZONES.find((z) => z.id === id))}
                choisie={zoneId}
                onChoisir={choisirZone}
              />
              <div className="relative mt-4 space-y-3">
                <div className="flex flex-wrap justify-center gap-1.5">
                  {ZONES_CORPS.map((z) => (
                    <PuceZone
                      key={z.id}
                      zone={z}
                      active={z.id === zoneId}
                      nombre={compte(z.id)}
                      verrou={zoneVerrouillee(z)}
                      onClick={() => choisirZone(z.id)}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                    <Brain className="h-3.5 w-3.5" />
                    Examens généraux
                  </span>
                  {ZONES_GENERALES.map((z) => (
                    <PuceZone
                      key={z.id}
                      zone={z}
                      active={z.id === zoneId}
                      nombre={compte(z.id)}
                      verrou={zoneVerrouillee(z)}
                      onClick={() => choisirZone(z.id)}
                    />
                  ))}
                </div>
              </div>
            </div>

            <PanneauZone
              key={zoneId || 'toutes'}
              zone={zone}
              tests={zone ? tests.filter((t) => dansZone(t, zone)) : tests}
              clusters={zone ? clusters.filter((c) => dansZone(c, zone)) : clusters}
              verrouille={zoneVerrouillee(zone)}
              sousCategorie={sousCategorie}
              onSousCategorie={setSousCategorie}
              onOuvrir={ouvrir}
              itemVerrouille={itemVerrouille}
              onVoir={() => fiches.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            />
          </section>
        )}

        {!recherche && <GuideValeurs />}

        {/* Fiches */}
        <section ref={fiches} className="scroll-mt-6 space-y-5 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                {recherche ? `Résultats pour « ${requete.trim()} »` : zone ? zone.nom : 'Toutes les régions'}
              </h2>
              <p className="text-sm text-slate-500">
                {clustersAffiches.length} cluster{clustersAffiches.length > 1 ? 's' : ''} et {testsAffiches.length} test
                {testsAffiches.length > 1 ? 's' : ''}
                {recherche && ', toutes régions confondues'}
              </p>
            </div>
            <select
              value={tri}
              onChange={(e) => setTri(e.target.value as Tri)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-200"
              aria-label="Trier les fiches"
            >
              {TRIS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.libelle}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-slate-100 p-1">
              {(
                [
                  ['tout', 'Tout'],
                  ['clusters', 'Clusters'],
                  ['tests', 'Tests'],
                ] as [Onglet, string][]
              ).map(([id, libelle]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setOnglet(id)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
                    onglet === id ? 'bg-white text-violet-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {libelle}
                </button>
              ))}
            </div>
            <Bascule actif={pourConfirmer} onClick={() => setPourConfirmer((v) => !v)} icone={<ShieldCheck className="h-4 w-4" />} couleur="emerald">
              Pour confirmer
            </Bascule>
            <Bascule actif={pourExclure} onClick={() => setPourExclure((v) => !v)} icone={<ShieldX className="h-4 w-4" />} couleur="sky">
              Pour exclure
            </Bascule>
            <Bascule actif={avecVideo} onClick={() => setAvecVideo((v) => !v)} icone={<PlayCircle className="h-4 w-4" />} couleur="violet">
              Avec vidéo
            </Bascule>
            {filtresActifs && (
              <button
                type="button"
                onClick={reinitialiserFiltres}
                className="text-sm font-medium text-slate-500 underline-offset-2 hover:text-violet-700 hover:underline"
              >
                Tout effacer
              </button>
            )}
          </div>

          {verrouZone ? (
            <Verrou />
          ) : liste.length === 0 ? (
            <div className="flex flex-col items-center gap-4 py-10 text-center sm:flex-row sm:justify-center sm:text-left">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/personnages/osteo/sourire.webp" alt="" className="h-40 w-auto" />
              <div>
                <p className="text-lg font-bold text-slate-900">Aucune fiche ne correspond</p>
                <p className="mt-1 max-w-sm text-sm text-slate-500">
                  {recherche
                    ? 'Essayez un autre mot, ou une partie du nom seulement.'
                    : filtresActifs
                      ? 'Les filtres sont peut-être trop stricts pour cette région.'
                      : 'Cette région n’a pas encore de fiche. Elles arrivent au fil des parcours.'}
                </p>
                {(filtresActifs || recherche) && (
                  <button
                    type="button"
                    onClick={reinitialiserFiltres}
                    className="mt-3 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
                  >
                    Effacer les filtres
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {clustersAffiches.length > 0 && (
                <div>
                  {onglet === 'tout' && (
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
                      <Layers className="h-4 w-4" />
                      Clusters
                    </h3>
                  )}
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{clustersAffiches.map(carte)}</div>
                </div>
              )}
              {testsAffiches.length > 0 && (
                <div>
                  {onglet === 'tout' && (
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
                      <Stethoscope className="h-4 w-4" />
                      Tests
                    </h3>
                  )}
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{testsAffiches.map(carte)}</div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {ouverte && (
        <FicheDetail
          item={ouverte.item}
          retour={ouverte.retour}
          clustersDuTest={
            estCluster(ouverte.item)
              ? []
              : clusters.filter((c) => c.tests.some((t) => t.id === ouverte.item.id) && !itemVerrouille(c))
          }
          onOuvrir={(i, depuis) => ouvrir(i, depuis || null)}
          onRetour={() => ouverte.retour && ouvrir(ouverte.retour)}
          onFermer={fermer}
          onPrecedent={!ouverte.retour && rang > 0 ? () => naviguer(-1) : undefined}
          onSuivant={!ouverte.retour && rang >= 0 && rang < liste.length - 1 ? () => naviguer(1) : undefined}
          position={!ouverte.retour && rang >= 0 ? `${rang + 1} / ${liste.length}` : undefined}
          admin={admin}
          onModifier={() => router.push(lienModification(ouverte.item))}
        />
      )}

      {nouveauCluster && (
        <NouveauClusterModal
          tests={tests}
          regionInitiale={zone?.categories.length === 1 ? zone.categories[0] : undefined}
          onFermer={() => setNouveauCluster(false)}
          onCree={() => {
            setNouveauCluster(false)
            void charger()
          }}
        />
      )}
    </AuthLayout>
  )
}

function Stat({ icone, valeur, libelle }: { icone: React.ReactNode; valeur: number | string; libelle: string }) {
  return (
    <div className="rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-white/10 backdrop-blur">
      <dd className="flex items-center gap-2 text-2xl font-bold tabular-nums">
        <span className="text-violet-300">{icone}</span>
        {valeur}
      </dd>
      <dt className="text-xs text-slate-300">{libelle}</dt>
    </div>
  )
}

function PuceZone({
  zone,
  active,
  nombre: n,
  verrou,
  onClick,
}: {
  zone: ZoneTests
  active: boolean
  nombre: number
  verrou: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
        active
          ? 'bg-violet-600 text-white'
          : n > 0
            ? 'bg-white text-violet-700 ring-1 ring-violet-200 hover:bg-violet-50'
            : 'bg-white/60 text-slate-400 ring-1 ring-slate-200 hover:text-slate-600'
      }`}
    >
      {verrou && <Lock className="h-3 w-3" />}
      {zone.nom}
      <span className={`tabular-nums ${active ? 'text-violet-200' : 'text-slate-400'}`}>{n}</span>
    </button>
  )
}

function Bascule({
  actif,
  onClick,
  icone,
  couleur,
  children,
}: {
  actif: boolean
  onClick: () => void
  icone: React.ReactNode
  couleur: 'emerald' | 'sky' | 'violet'
  children: React.ReactNode
}) {
  const teintes = {
    emerald: 'bg-emerald-600 text-white ring-emerald-600',
    sky: 'bg-sky-600 text-white ring-sky-600',
    violet: 'bg-violet-600 text-white ring-violet-600',
  }
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={actif}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition-colors ${
        actif ? teintes[couleur] : 'bg-white text-slate-600 ring-slate-200 hover:ring-slate-300'
      }`}
    >
      {icone}
      {children}
    </button>
  )
}

function Verrou() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-amber-300 bg-amber-50/60 px-6 py-10 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500 text-white shadow-lg">
        <Lock className="h-5 w-5" />
      </span>
      <p className="text-lg font-bold text-slate-900">Cette région est incluse avec OsteoUpgrade</p>
      <p className="max-w-md text-sm text-slate-600">
        Les tests de l’épaule sont ouverts à tous. Les autres régions, leurs vidéos et leurs clusters se débloquent avec
        l’abonnement.
      </p>
      <Link
        href="/settings/subscription"
        className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600"
      >
        <Sparkles className="h-4 w-4" />
        Débloquer toutes les régions
      </Link>
    </div>
  )
}

/** Le panneau de la région choisie : la loupe, les chiffres, et les deux tests qui tranchent le mieux. */
function PanneauZone({
  zone,
  tests,
  clusters,
  verrouille,
  sousCategorie,
  onSousCategorie,
  onOuvrir,
  itemVerrouille,
  onVoir,
}: {
  zone: ZoneTests | undefined
  tests: TestOrtho[]
  clusters: ClusterOrtho[]
  verrouille: boolean
  sousCategorie: string | null
  onSousCategorie: (c: string | null) => void
  onOuvrir: (i: Item) => void
  itemVerrouille: (i: Item) => boolean
  onVoir: () => void
}) {
  const accessibles = tests.filter((t) => !itemVerrouille(t))
  const meilleur = (cle: 'rv_positive' | 'rv_negative', sens: 1 | -1) =>
    accessibles
      .filter((t) => nombre(t[cle]) !== null)
      .sort((a, b) => ((nombre(a[cle]) as number) - (nombre(b[cle]) as number)) * sens)[0]
  const confirmer = meilleur('rv_positive', -1)
  const exclure = meilleur('rv_negative', 1)
  const forceConfirmer = confirmer ? forceRvPositif(nombre(confirmer.rv_positive)) : null
  const forceExclure = exclure ? forceRvNegatif(nombre(exclure.rv_negative)) : null
  const montrerConfirmer = confirmer && (forceConfirmer === 'forte' || forceConfirmer === 'moderee')
  const montrerExclure = exclure && (forceExclure === 'forte' || forceExclure === 'moderee')
  const total = tests.length + clusters.length

  return (
    <aside className="academie-panneau flex flex-col rounded-3xl border border-violet-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-4">
        {zone?.x !== undefined && zone.y !== undefined ? (
          <Loupe figure={FIGURE_TESTS} point={{ x: zone.x, y: zone.y }} taille={88} zoom={3} />
        ) : (
          <span className="flex h-[88px] w-[88px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-200 to-fuchsia-200 text-violet-700">
            {zone ? <Brain className="h-9 w-9" /> : <Stethoscope className="h-9 w-9" />}
          </span>
        )}
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-violet-600">{zone ? 'Région' : 'Vue d’ensemble'}</p>
          <h2 className="text-2xl font-bold leading-tight text-slate-900">{zone ? zone.nom : 'Toutes les régions'}</h2>
          <p className="mt-1 text-sm text-slate-500">
            {clusters.length} cluster{clusters.length > 1 ? 's' : ''} · {tests.length} test{tests.length > 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {zone && zone.categories.length > 1 && !verrouille && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => onSousCategorie(null)}
            className={`rounded-full px-3 py-1 text-xs font-semibold ${!sousCategorie ? 'bg-violet-600 text-white' : 'bg-violet-50 text-violet-700 hover:bg-violet-100'}`}
          >
            Tout
          </button>
          {zone.categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => onSousCategorie(c)}
              className={`rounded-full px-3 py-1 text-xs font-semibold ${sousCategorie === c ? 'bg-violet-600 text-white' : 'bg-violet-50 text-violet-700 hover:bg-violet-100'}`}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {verrouille ? (
        <div className="mt-5 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
          <p className="flex items-center gap-1.5 font-semibold">
            <Lock className="h-4 w-4" />
            Réservée à l’abonnement
          </p>
          <p className="mt-1 text-amber-800">
            Ses {total} fiche{total > 1 ? 's' : ''} se débloquent avec OsteoUpgrade.
          </p>
        </div>
      ) : montrerConfirmer || montrerExclure ? (
        <div className="mt-5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Les tests qui tranchent le mieux</p>
          {montrerConfirmer && confirmer && (
            <Raccourci
              icone={<ShieldCheck className="h-4 w-4" />}
              teinte="emerald"
              libelle="Pour confirmer"
              nom={confirmer.name}
              valeur={`RV+ ${formater(nombre(confirmer.rv_positive) as number)}`}
              onClick={() => onOuvrir(confirmer)}
            />
          )}
          {montrerExclure && exclure && (
            <Raccourci
              icone={<ShieldX className="h-4 w-4" />}
              teinte="sky"
              libelle="Pour exclure"
              nom={exclure.name}
              valeur={`RV- ${formater(nombre(exclure.rv_negative) as number)}`}
              onClick={() => onOuvrir(exclure)}
            />
          )}
        </div>
      ) : total > 0 ? (
        <p className="mt-5 text-sm text-slate-500">
          Ouvrez une fiche pour voir sa réalisation, sa vidéo et ses valeurs diagnostiques.
        </p>
      ) : (
        <p className="mt-5 text-sm text-slate-500">Pas encore de fiche pour cette région.</p>
      )}

      <div className="mt-auto pt-6">
        {verrouille ? (
          <Link
            href="/settings/subscription"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition-transform hover:-translate-y-0.5"
          >
            <Sparkles className="h-4 w-4" />
            Débloquer la région
          </Link>
        ) : (
          <button
            type="button"
            onClick={onVoir}
            disabled={total === 0}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/25 transition-transform hover:-translate-y-0.5 disabled:opacity-40 disabled:hover:translate-y-0"
          >
            Voir les {total} fiche{total > 1 ? 's' : ''}
            <ArrowDown className="h-4 w-4" />
          </button>
        )}
      </div>
    </aside>
  )
}

function Raccourci({
  icone,
  teinte,
  libelle,
  nom,
  valeur,
  onClick,
}: {
  icone: React.ReactNode
  teinte: 'emerald' | 'sky'
  libelle: string
  nom: string
  valeur: string
  onClick: () => void
}) {
  const couleurs = {
    emerald: 'border-emerald-200 bg-emerald-50/60 hover:bg-emerald-50 text-emerald-800',
    sky: 'border-sky-200 bg-sky-50/60 hover:bg-sky-50 text-sky-800',
  }
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition-colors ${couleurs[teinte]}`}
    >
      <span className="shrink-0">{icone}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-semibold uppercase tracking-wide opacity-80">{libelle}</span>
        <span className="block truncate font-semibold text-slate-900">{nom.trim()}</span>
      </span>
      <span className="shrink-0 rounded-md bg-white px-1.5 py-0.5 text-xs font-bold tabular-nums">{valeur}</span>
    </button>
  )
}

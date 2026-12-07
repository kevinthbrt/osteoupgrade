'use client'

import { useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Compass,
  Flag,
  ListChecks,
  Map as Carte,
  MousePointerClick,
  RotateCcw,
  Search,
  ShieldCheck,
  Siren,
  Stethoscope,
  TrendingUp,
} from 'lucide-react'
import type { GrilleAxeCle, GrilleNoeud, GrillePayload } from '@/lib/region-modules'

/**
 * L'arbre de décision rangé sur les quatre axes de « Croiser les axes ».
 *
 * Deux lectures. Le déroulé pas à pas pose une question à la fois et remplit,
 * à côté, les quatre lignes de la conclusion : c'est la forme qui enseigne,
 * parce qu'on voit chaque ligne s'écrire au moment où l'examen la décide. La
 * carte complète montre tout d'un coup, rangé par axe, pour voir où se joue
 * chaque décision et ce que les autres branches auraient donné.
 *
 * Le déroulé est le mode par défaut : il tient sur un téléphone, la carte
 * demande de la place.
 */

/** Les bandes de la grille, dans l'ordre non négociable du cours. */
const BANDES: { cle: GrilleAxeCle; icone: typeof ShieldCheck; teinte: string; pastille: string }[] = [
  { cle: 'securite', icone: ShieldCheck, teinte: 'border-rose-200 bg-rose-50/50', pastille: 'bg-rose-600' },
  { cle: 'mecanisme', icone: Activity, teinte: 'border-sky-200 bg-sky-50/50', pastille: 'bg-sky-600' },
  { cle: 'profil', icone: Compass, teinte: 'border-violet-200 bg-violet-50/50', pastille: 'bg-violet-600' },
  { cle: 'risque', icone: TrendingUp, teinte: 'border-amber-200 bg-amber-50/50', pastille: 'bg-amber-500' },
  { cle: 'tableau', icone: Search, teinte: 'border-emerald-200 bg-emerald-50/50', pastille: 'bg-emerald-600' },
]

const TONS = {
  urgence: { carte: 'border-rose-300 bg-rose-50', titre: 'text-rose-900', pastille: 'bg-rose-600', icone: Siren, libelle: 'Urgence' },
  orienter: { carte: 'border-amber-300 bg-amber-50', titre: 'text-amber-900', pastille: 'bg-amber-500', icone: Flag, libelle: 'Réorienter' },
  traiter: { carte: 'border-emerald-300 bg-emerald-50', titre: 'text-emerald-900', pastille: 'bg-emerald-600', icone: Stethoscope, libelle: 'Prendre en charge' },
} as const

function axeDuNoeud(noeud: GrilleNoeud | undefined): GrilleAxeCle | null {
  if (!noeud || noeud.type === 'synthese') return null
  return noeud.axe
}

function useGrille(grille: GrillePayload) {
  return useMemo(() => {
    const axes = Object.fromEntries((grille.axes || []).map((a) => [a.cle, a]))
    /** La bande où s'affiche un axe : la première intention vit dans le profil. */
    const bande = (cle: GrilleAxeCle | null): GrilleAxeCle | null => (cle ? axes[cle]?.rattache || cle : null)
    const libelleAxe = (cle: GrilleAxeCle | null) => {
      if (!cle) return ''
      const a = axes[cle]
      if (!a) return cle
      if (a.numero) return `Axe ${a.numero}, ${a.titre.toLowerCase()}`
      if (a.rattache && axes[a.rattache]?.numero) return `Axe ${axes[a.rattache].numero}, ${a.titre.toLowerCase()}`
      return a.titre
    }
    // Parcours en largeur depuis la racine : l'ordre de lecture de la carte.
    const ordre: string[] = []
    const file = [grille.racine]
    while (file.length) {
      const cle = file.shift() as string
      if (ordre.includes(cle) || !grille.noeuds[cle]) continue
      ordre.push(cle)
      const n = grille.noeuds[cle]
      if (n.type === 'question') n.options.forEach((o) => file.push(o.vers))
      if (n.type === 'constat') file.push(n.suite)
    }
    return { axes, bande, libelleAxe, ordre }
  }, [grille])
}

/** Le lien vers le chapitre qui justifie une étape, quand on est dans un parcours. */
function LienChapitre({ chapitre }: { chapitre?: string }) {
  const params = useParams<{ slug?: string }>()
  if (!chapitre || !params?.slug) return null
  return (
    <Link
      href={`/regions/${params.slug}/${chapitre}`}
      className="inline-flex items-center gap-1 text-xs font-medium text-violet-600 hover:text-violet-800 hover:underline"
    >
      <BookOpen className="h-3.5 w-3.5" />
      Revoir le chapitre
    </Link>
  )
}

export default function GrilleDecision({ grille }: { grille: GrillePayload }) {
  const [mode, setMode] = useState<'pas_a_pas' | 'carte'>('pas_a_pas')
  return (
    <div>
      <div className="mb-3 inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
        {([
          ['pas_a_pas', 'Dérouler pas à pas', MousePointerClick],
          ['carte', 'Carte complète', Carte],
        ] as const).map(([valeur, libelle, Icone]) => (
          <button
            key={valeur}
            onClick={() => setMode(valeur)}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === valeur ? 'bg-violet-600 text-white' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Icone className="h-3.5 w-3.5" />
            {libelle}
          </button>
        ))}
      </div>
      {mode === 'pas_a_pas' ? <GrillePasAPas grille={grille} /> : <GrilleCarte grille={grille} />}
    </div>
  )
}

/* ------------------------------------------------------------------------ */
/* Déroulé pas à pas                                                         */
/* ------------------------------------------------------------------------ */

export function GrillePasAPas({ grille }: { grille: GrillePayload }) {
  const { bande, libelleAxe, axes } = useGrille(grille)
  // Les nœuds traversés, le dernier est l'étape en cours. Le libellé de
  // l'option choisie est gardé pour relire le chemin.
  const [parcours, setParcours] = useState<{ cle: string; choix?: string }[]>([{ cle: grille.racine }])
  const courant = parcours[parcours.length - 1]
  const noeud = grille.noeuds[courant.cle]
  const haut = useRef<HTMLDivElement>(null)

  const aller = (vers: string, choix?: string) => {
    setParcours((p) => [...p.slice(0, -1), { ...p[p.length - 1], choix }, { cle: vers }])
    requestAnimationFrame(() => haut.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }))
  }
  const revenirA = (index: number) => setParcours((p) => p.slice(0, index + 1).map((e, i) => (i === index ? { cle: e.cle } : e)))
  const recommencer = () => setParcours([{ cle: grille.racine }])

  if (!noeud) return null

  const bandeCourante = bande(axeDuNoeud(noeud))
  const sortie = noeud.type === 'conclusion'
  const fini = noeud.type === 'synthese' || sortie
  const constats = parcours
    .map((e, index) => ({ ...e, index, n: grille.noeuds[e.cle] }))
    .filter((e) => e.n && (e.n.type === 'constat' || e.n.type === 'conclusion'))

  return (
    <div ref={haut} className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0">
        {/* La frise des axes : où l'on en est. */}
        <ol className="mb-4 flex flex-wrap gap-1.5">
          {BANDES.map(({ cle, icone: Icone, pastille }) => {
            const ordreCourant = BANDES.findIndex((b) => b.cle === bandeCourante)
            const i = BANDES.findIndex((b) => b.cle === cle)
            const etat = noeud.type === 'synthese' || i < ordreCourant ? 'fait' : i === ordreCourant ? 'actif' : sortie ? 'sans' : 'avenir'
            const a = axes[cle]
            return (
              <li
                key={cle}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  etat === 'actif'
                    ? `${pastille} text-white`
                    : etat === 'fait'
                      ? 'bg-emerald-100 text-emerald-800'
                      : etat === 'sans'
                        ? 'bg-slate-100 text-slate-400 line-through'
                        : 'bg-slate-100 text-slate-500'
                }`}
              >
                {etat === 'fait' ? <CheckCircle2 className="h-3 w-3" /> : <Icone className="h-3 w-3" />}
                {a?.numero ? `${a.numero}. ` : ''}
                {a?.titre || cle}
              </li>
            )
          })}
        </ol>

        <div key={`${courant.cle}-${parcours.length}`} className="bulle-entre">
          {noeud.type === 'question' && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-violet-600">{libelleAxe(noeud.axe)}</p>
                <LienChapitre chapitre={noeud.chapitre} />
              </div>
              <p className="mt-1 font-medium text-slate-900">{noeud.texte}</p>
              <div className="mt-3 space-y-2">
                {noeud.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => aller(option.vers, option.label)}
                    className="flex w-full items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 text-left text-sm text-slate-800 transition-colors hover:border-violet-300 hover:bg-violet-50/60"
                  >
                    <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-violet-500" />
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {noeud.type === 'constat' && (
            <div className="rounded-2xl border border-emerald-200 bg-white p-5">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                {libelleAxe(noeud.axe)} : ligne écrite
              </p>
              <h4 className="mt-2 text-lg font-semibold text-slate-900">{noeud.titre}</h4>
              <p className="mt-2 text-sm text-slate-700">{noeud.conduite}</p>
              {noeud.pourquoi && <p className="mt-3 border-t border-slate-100 pt-3 text-sm italic text-slate-600">{noeud.pourquoi}</p>}
              <button
                onClick={() => aller(noeud.suite)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-violet-600 bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2.5 text-sm font-semibold text-white"
              >
                {(() => {
                  const suivant = bande(axeDuNoeud(grille.noeuds[noeud.suite]))
                  if (grille.noeuds[noeud.suite]?.type === 'synthese') return 'Voir ma conclusion'
                  return suivant && suivant !== bande(noeud.axe) ? `Passer à : ${libelleAxe(suivant)}` : 'Continuer'
                })()}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {noeud.type === 'conclusion' && (
            <div>
              <CarteConclusion noeud={noeud} />
              <p className="mt-3 text-sm text-slate-600">
                Le tri de sécurité a répondu non : les autres axes sont sans objet, et rien ne se traite avant cette
                orientation.
              </p>
            </div>
          )}

          {noeud.type === 'synthese' && (
            <div className="rounded-2xl border border-violet-200 bg-white p-5">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-violet-600">
                <ListChecks className="h-4 w-4" />
                {noeud.titre}
              </p>
              <ul className="mt-3 space-y-3">
                {constats.map(({ cle, n }) =>
                  n && n.type !== 'synthese' && n.type !== 'question' ? (
                    <li key={cle} className="rounded-xl bg-slate-50 p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{libelleAxe(n.axe)}</p>
                      <p className="font-semibold text-slate-900">{n.titre}</p>
                      <p className="mt-1 text-sm text-slate-600">{n.conduite}</p>
                    </li>
                  ) : null
                )}
              </ul>
              <p className="mt-4 text-sm italic text-slate-600">{noeud.texte}</p>
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          {parcours.length > 1 && (
            <button
              onClick={() => revenirA(parcours.length - 2)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Étape précédente
            </button>
          )}
          {parcours.length > 1 && (
            <button
              onClick={recommencer}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {fini ? 'Dérouler un autre patient' : 'Repartir du début'}
            </button>
          )}
        </div>

        {fini && grille.explication && (
          <p className="mt-4 rounded-xl bg-white/80 p-4 text-sm text-slate-700 ring-1 ring-violet-100">{grille.explication}</p>
        )}
      </div>

      {/* La conclusion qui s'écrit : une ligne par axe. */}
      <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-4 lg:sticky lg:top-4">
        <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-slate-500">
          <ListChecks className="h-4 w-4 text-violet-500" />
          Votre conclusion
        </p>
        <ol className="space-y-2.5">
          {BANDES.map(({ cle, pastille }) => {
            const lignes = constats.filter((c) => c.n && bande(axeDuNoeud(c.n)) === cle)
            const enCours = bandeCourante === cle && !fini
            const a = axes[cle]
            return (
              <li key={cle} className="flex gap-2.5">
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${
                    lignes.length ? pastille : 'bg-slate-200'
                  }`}
                >
                  {a?.numero || '+'}
                </span>
                <div className="min-w-0 text-sm">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">{a?.titre || cle}</p>
                  {lignes.length ? (
                    lignes.map((l) => (
                      <button
                        key={l.cle}
                        onClick={() => revenirA(l.index)}
                        title="Revenir à cette étape"
                        className="block text-left font-medium text-slate-800 hover:text-violet-700 hover:underline"
                      >
                        {l.n && 'titre' in l.n ? l.n.titre : ''}
                      </button>
                    ))
                  ) : (
                    <p className={enCours ? 'text-violet-600' : 'text-slate-400'}>
                      {enCours ? 'en cours…' : sortie ? 'sans objet' : noeud.type === 'synthese' ? 'aucun tableau particulier' : 'à venir'}
                    </p>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      </aside>
    </div>
  )
}

function CarteConclusion({ noeud }: { noeud: Extract<GrilleNoeud, { type: 'conclusion' }> }) {
  const ton = TONS[noeud.ton] || TONS.traiter
  const Icone = ton.icone
  return (
    <div className={`rounded-2xl border p-5 ${ton.carte}`}>
      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-white ${ton.pastille}`}>
        <Icone className="h-3.5 w-3.5" />
        {ton.libelle}
      </span>
      <h4 className={`mt-2.5 text-lg font-semibold ${ton.titre}`}>{noeud.titre}</h4>
      <p className="mt-2 text-sm text-slate-700">{noeud.conduite}</p>
      {noeud.pourquoi && <p className="mt-3 border-t border-white/70 pt-3 text-sm italic text-slate-600">{noeud.pourquoi}</p>}
    </div>
  )
}

/* ------------------------------------------------------------------------ */
/* Carte complète                                                            */
/* ------------------------------------------------------------------------ */

/**
 * Toute la grille d'un coup, une bande par axe. Les questions sont numérotées
 * dans l'ordre de lecture ; chaque réponse dit où elle mène, et un clic sur sa
 * destination y conduit. Pas de flèches qui traversent l'écran : une
 * destination nommée se lit sur un téléphone, un graphe de quarante boîtes non.
 */
export function GrilleCarte({ grille }: { grille: GrillePayload }) {
  const { bande, libelleAxe, axes, ordre } = useGrille(grille)
  const [eclaire, setEclaire] = useState<string | null>(null)
  const prefixe = useRef(`grille-${Math.random().toString(36).slice(2, 8)}`).current

  const numeros = useMemo(() => {
    const m: Record<string, number> = {}
    // Numérotées dans l'ordre où la carte les montre : bande après bande.
    let i = 0
    BANDES.forEach(({ cle }) =>
      ordre
        .filter((c) => grille.noeuds[c]?.type === 'question' && bande(axeDuNoeud(grille.noeuds[c])) === cle)
        .forEach((c) => (m[c] = ++i))
    )
    return m
  }, [ordre, grille, bande])

  const viser = (cle: string) => {
    setEclaire(cle)
    document.getElementById(`${prefixe}-${cle}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    window.setTimeout(() => setEclaire((e) => (e === cle ? null : e)), 1600)
  }

  const Destination = ({ vers, depuis }: { vers: string; depuis: GrilleAxeCle }) => {
    const cible = grille.noeuds[vers]
    if (!cible) return null
    let texte = ''
    let classes = 'bg-slate-100 text-slate-700'
    if (cible.type === 'question') {
      const autre = bande(cible.axe) !== bande(depuis)
      texte = autre ? `${libelleAxe(bande(cible.axe))} · Q${numeros[vers]}` : `Q${numeros[vers]}`
      classes = autre ? 'bg-violet-100 text-violet-800' : 'bg-slate-100 text-slate-700'
    } else if (cible.type === 'synthese') {
      texte = 'Conclusion en quatre lignes'
      classes = 'bg-violet-600 text-white'
    } else if (cible.type === 'conclusion') {
      texte = cible.titre
      classes = cible.ton === 'urgence' ? 'bg-rose-600 text-white' : 'bg-amber-500 text-white'
    } else {
      texte = cible.titre
      classes = 'bg-emerald-100 text-emerald-800'
    }
    return (
      <button
        type="button"
        onClick={() => viser(vers)}
        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold transition-opacity hover:opacity-80 ${classes}`}
      >
        <ArrowRight className="h-3 w-3" />
        {texte}
      </button>
    )
  }

  const halo = (cle: string) => (eclaire === cle ? 'ring-4 ring-violet-300' : '')

  return (
    <div className="space-y-4">
      {BANDES.map(({ cle, icone: Icone, teinte, pastille }) => {
        const a = axes[cle]
        const noeuds = ordre.filter((c) => bande(axeDuNoeud(grille.noeuds[c])) === cle)
        if (!noeuds.length) return null
        const questions = noeuds.filter((c) => grille.noeuds[c].type === 'question')
        // Les lignes de l'axe lui-même d'abord, puis celles de l'étape rattachée.
        const issues = noeuds
          .filter((c) => grille.noeuds[c].type !== 'question')
          .sort((x, y) => Number(Boolean(axes[axeDuNoeud(grille.noeuds[x]) as GrilleAxeCle]?.rattache)) - Number(Boolean(axes[axeDuNoeud(grille.noeuds[y]) as GrilleAxeCle]?.rattache)))
        return (
          <section key={cle} className={`rounded-2xl border p-4 ${teinte}`}>
            <header className="mb-3 flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white ${pastille}`}>
                  <Icone className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                    {a?.numero ? `Axe ${a.numero}, ` : ''}
                    {a?.titre}
                  </p>
                  <p className="font-semibold text-slate-900">{a?.question}</p>
                </div>
              </div>
              <LienChapitre chapitre={a?.chapitre} />
            </header>

            <div className="space-y-2.5">
              {questions.map((c) => {
                const n = grille.noeuds[c]
                if (n.type !== 'question') return null
                return (
                  <div key={c} id={`${prefixe}-${c}`} className={`rounded-xl bg-white p-3.5 shadow-sm transition-shadow ${halo(c)}`}>
                    <p className="text-sm font-medium text-slate-900">
                      <span className="mr-1.5 rounded-md bg-slate-900 px-1.5 py-0.5 text-[11px] font-bold text-white">Q{numeros[c]}</span>
                      {axes[n.axe]?.rattache && (
                        <span className="mr-1.5 text-[11px] font-semibold uppercase tracking-wide text-violet-600">
                          {axes[n.axe].titre} :
                        </span>
                      )}
                      {n.texte}
                    </p>
                    <ul className="mt-2 space-y-1.5">
                      {n.options.map((o, i) => (
                        <li key={i} className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm text-slate-700">
                          <span className="min-w-0">{o.label}</span>
                          <Destination vers={o.vers} depuis={n.axe} />
                        </li>
                      ))}
                    </ul>
                  </div>
                )
              })}
            </div>

            {issues.length > 0 && (
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {issues.map((c) => {
                  const n = grille.noeuds[c]
                  if (n.type === 'synthese' || n.type === 'question') return null
                  const sortie = n.type === 'conclusion'
                  return (
                    <div
                      key={c}
                      id={`${prefixe}-${c}`}
                      className={`rounded-xl border p-3 transition-shadow ${
                        sortie ? (n.ton === 'urgence' ? 'border-rose-300 bg-rose-50' : 'border-amber-300 bg-amber-50') : 'border-emerald-200 bg-white'
                      } ${halo(c)}`}
                    >
                      <p className="text-sm font-semibold text-slate-900">{n.titre}</p>
                      <p className="mt-1 text-xs text-slate-600">{n.conduite}</p>
                      <div className="mt-2 text-[11px] font-semibold text-slate-500">
                        {sortie ? (
                          <span className={n.ton === 'urgence' ? 'text-rose-700' : 'text-amber-700'}>
                            {n.ton === 'urgence' ? 'Urgence : fin du raisonnement' : 'Orientation : fin du raisonnement'}
                          </span>
                        ) : (
                          <span className="inline-flex flex-wrap items-center gap-1.5">
                            puis <Destination vers={n.suite} depuis={n.axe} />
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        )
      })}

      {Object.entries(grille.noeuds).map(([c, n]) =>
        n.type === 'synthese' ? (
          <div key={c} id={`${prefixe}-${c}`} className={`rounded-2xl bg-violet-600 p-4 text-white transition-shadow ${halo(c)}`}>
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-violet-200">
              <ListChecks className="h-4 w-4" />
              {n.titre}
            </p>
            <p className="mt-1 text-sm">{n.texte}</p>
          </div>
        ) : null
      )}
    </div>
  )
}

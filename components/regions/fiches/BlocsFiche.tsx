import { AlertTriangle, ArrowDown, CheckCircle2, Info, Lightbulb, ShieldAlert, Sparkles, Square } from 'lucide-react'
import type { BlocFiche, Ton } from '@/lib/fiches'
import Barres from '@/components/regions/anime/visuels/Barres'
import Comparatif from '@/components/regions/anime/visuels/Comparatif'
import Frise from '@/components/regions/anime/visuels/Frise'
import type { VisuelLibre } from '@/components/regions/anime/visuels/types'
import SchemaFiche, { COULEURS_RACINES } from './SchemasFiche'

/** Gras en `**...**`, le reste en texte brut (aucun HTML interprété). */
export function TexteRiche({ texte }: { texte: string }) {
  const morceaux = texte.split(/(\*\*[^*]+\*\*)/g)
  return (
    <>
      {morceaux.map((m, i) =>
        m.startsWith('**') && m.endsWith('**') ? (
          <strong key={i} className="font-semibold text-slate-900">
            {m.slice(2, -2)}
          </strong>
        ) : (
          <span key={i}>{m}</span>
        )
      )}
    </>
  )
}

const TONS: Record<Ton, { cadre: string; titre: string; puce: string; Icone: typeof Info }> = {
  neutre: { cadre: 'border-slate-200 bg-white', titre: 'text-slate-900', puce: 'bg-slate-400', Icone: Info },
  alerte: { cadre: 'border-red-200 bg-red-50', titre: 'text-red-800', puce: 'bg-red-500', Icone: ShieldAlert },
  piege: { cadre: 'border-amber-200 bg-amber-50', titre: 'text-amber-900', puce: 'bg-amber-500', Icone: AlertTriangle },
  cle: { cadre: 'border-violet-200 bg-violet-50', titre: 'text-violet-900', puce: 'bg-violet-500', Icone: Lightbulb },
  pratique: { cadre: 'border-sky-200 bg-sky-50', titre: 'text-sky-900', puce: 'bg-sky-500', Icone: Sparkles },
  rassurant: { cadre: 'border-emerald-200 bg-emerald-50', titre: 'text-emerald-900', puce: 'bg-emerald-500', Icone: CheckCircle2 },
}

function Puces({ items, puce }: { items: string[]; puce: string }) {
  return (
    <ul className="space-y-1.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-slate-700">
          <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${puce}`} />
          <span>
            <TexteRiche texte={item} />
          </span>
        </li>
      ))}
    </ul>
  )
}

/** Les visuels statiques utiles dans une fiche, affichés en entier. */
function Visuel({ v }: { v: VisuelLibre }) {
  switch (v.type) {
    case 'barres':
      return <Barres v={v} />
    case 'frise':
      return <Frise v={v} complet />
    case 'comparatif':
      return <Comparatif v={v} complet />
    default:
      return null
  }
}

/** Pastille colorée d'une racine (même couleur que dans les schémas). */
function Racine({ nom }: { nom: string }) {
  const c = COULEURS_RACINES[nom]
  return <span className={`inline-flex rounded-md px-2 py-0.5 text-xs font-bold print:[print-color-adjust:exact] ${c.puce}`}>{nom}</span>
}

const FOND_TON: Record<Ton, string> = {
  neutre: 'bg-slate-800 text-white',
  alerte: 'bg-red-600 text-white',
  piege: 'bg-amber-500 text-white',
  cle: 'bg-violet-600 text-white',
  pratique: 'bg-sky-600 text-white',
  rassurant: 'bg-emerald-600 text-white',
}

function Bloc({ bloc }: { bloc: BlocFiche }) {
  switch (bloc.type) {
    case 'essentiel':
      return (
        <div className="rounded-2xl bg-violet-600 bg-gradient-to-r from-violet-600 to-fuchsia-600 p-4 text-white shadow-sm print:border print:border-violet-600 print:bg-white print:bg-none print:text-slate-900">
          <p className="text-xs font-bold uppercase tracking-widest text-violet-100 print:text-violet-700">L’essentiel</p>
          <p className="mt-1 text-[15px] leading-relaxed [&_strong]:text-white print:[&_strong]:text-slate-900">
            <TexteRiche texte={bloc.texte} />
          </p>
        </div>
      )
    case 'liste': {
      const ton = TONS[bloc.ton || 'neutre']
      return (
        <section className={`rounded-2xl border p-4 break-inside-avoid ${ton.cadre}`}>
          <h3 className={`mb-2.5 text-sm font-bold uppercase tracking-wide ${ton.titre}`}>{bloc.titre}</h3>
          <Puces items={bloc.items} puce={ton.puce} />
        </section>
      )
    }
    case 'encart': {
      const ton = TONS[bloc.ton]
      return (
        <section className={`rounded-2xl border p-4 break-inside-avoid ${ton.cadre}`}>
          <h3 className={`mb-2 flex items-center gap-2 text-sm font-bold ${ton.titre}`}>
            <ton.Icone className="h-4 w-4 shrink-0" />
            {bloc.titre}
          </h3>
          {bloc.texte && (
            <p className="text-sm leading-relaxed text-slate-700">
              <TexteRiche texte={bloc.texte} />
            </p>
          )}
          {bloc.items && <Puces items={bloc.items} puce={ton.puce} />}
        </section>
      )
    }
    case 'tableau':
      return (
        <section className="break-inside-avoid">
          {bloc.titre && (
            <h3 className={`mb-2 text-sm font-bold uppercase tracking-wide text-slate-900 ${bloc.saisie ? 'print:mb-1 print:text-xs' : ''}`}>
              {bloc.titre}
            </h3>
          )}
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table
              className={`w-full border-collapse text-left text-sm ${bloc.saisie ? 'min-w-[600px] print:min-w-0 print:text-[11px]' : 'min-w-[520px]'}`}
            >
              {bloc.colonnes.some((c) => c) && (
                <thead>
                  <tr className="bg-slate-900 text-white print:bg-slate-200 print:text-slate-900">
                    {bloc.colonnes.map((c, i) => (
                      <th
                        key={i}
                        className={`px-3 text-xs font-semibold uppercase tracking-wide ${bloc.saisie ? 'py-2 print:py-1 print:text-[10px]' : 'py-2'}`}
                      >
                        {c}
                      </th>
                    ))}
                  </tr>
                </thead>
              )}
              <tbody>
                {bloc.lignes.map((ligne, i) => (
                  <tr key={i} className={`border-t border-slate-200 ${bloc.saisie ? 'bg-white' : 'odd:bg-white even:bg-slate-50'}`}>
                    {ligne.map((cellule, j) => (
                      <td
                        key={j}
                        className={`px-3 align-top leading-snug text-slate-700 ${j === 0 ? 'font-semibold text-slate-900' : ''} ${
                          bloc.saisie
                            ? 'h-10 whitespace-pre-wrap border-l border-slate-200 py-2.5 first:border-l-0 print:h-7 print:px-2 print:py-1'
                            : 'py-2'
                        }`}
                      >
                        {j === 0 && COULEURS_RACINES[cellule] ? <Racine nom={cellule} /> : <TexteRiche texte={cellule} />}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {bloc.note && (
            <p className={`mt-1.5 text-xs leading-relaxed text-slate-500 ${bloc.saisie ? 'print:mt-0.5 print:text-[10px] print:leading-snug' : ''}`}>
              <TexteRiche texte={bloc.note} />
            </p>
          )}
        </section>
      )
    case 'visuel':
      return (
        <section className="break-inside-avoid">
          {bloc.titre && <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-900">{bloc.titre}</h3>}
          <Visuel v={bloc.visuel} />
          {bloc.note && (
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              <TexteRiche texte={bloc.note} />
            </p>
          )}
        </section>
      )
    case 'schema':
      return (
        <figure className="rounded-2xl border border-slate-200 bg-white p-3 break-inside-avoid">
          {bloc.titre && <figcaption className="mb-1 text-sm font-bold uppercase tracking-wide text-slate-900">{bloc.titre}</figcaption>}
          <div className="mx-auto max-w-sm print:max-w-[260px]">
            <SchemaFiche nom={bloc.nom} />
          </div>
          {bloc.legende && (
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              <TexteRiche texte={bloc.legende} />
            </p>
          )}
        </figure>
      )
    case 'criteres': {
      const ton = TONS[bloc.ton || 'neutre']
      return (
        <section className={`rounded-2xl border p-4 break-inside-avoid ${ton.cadre}`}>
          <h3 className={`mb-2.5 flex items-center gap-2 text-sm font-bold uppercase tracking-wide ${ton.titre}`}>
            <ton.Icone className="h-4 w-4 shrink-0" />
            {bloc.titre}
          </h3>
          <ul className="space-y-1.5">
            {bloc.items.map((item, i) => (
              <li key={i} className="flex gap-2 text-sm leading-snug text-slate-800">
                <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <span>
                  <TexteRiche texte={item} />
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-3 space-y-1.5">
            {bloc.regles.map((r, i) => (
              <p key={i} className={`rounded-lg px-3 py-2 text-sm font-semibold print:[print-color-adjust:exact] ${FOND_TON[r.ton || 'neutre']} [&_strong]:text-inherit`}>
                <TexteRiche texte={r.texte} />
              </p>
            ))}
          </div>
        </section>
      )
    }
    case 'flux':
      return (
        <section className="break-inside-avoid">
          {bloc.titre && <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-900">{bloc.titre}</h3>}
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="mx-auto w-fit rounded-xl bg-slate-900 px-4 py-2 text-center text-sm font-bold text-white print:[print-color-adjust:exact]">
              <TexteRiche texte={bloc.depart} />
            </p>
            <div
              className={`mt-2 grid gap-3 ${
                bloc.branches.length === 3
                  ? 'md:grid-cols-3 print:grid-cols-3'
                  : bloc.branches.length > 1
                    ? 'sm:grid-cols-2 print:grid-cols-2'
                    : ''
              }`}
            >
              {bloc.branches.map((b, i) => (
                <div key={i} className="flex flex-col items-center">
                  <ArrowDown className="h-5 w-5 text-slate-400" />
                  <p className={`w-full rounded-lg px-3 py-1.5 text-center text-sm font-bold print:[print-color-adjust:exact] ${FOND_TON[b.ton || 'neutre']} [&_strong]:text-inherit`}>
                    <TexteRiche texte={b.si} />
                  </p>
                  {b.etapes.map((e, k) => (
                    <div key={k} className="flex w-full flex-col items-center">
                      <ArrowDown className="h-4 w-4 text-slate-300" />
                      <p className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm leading-snug text-slate-700">
                        <TexteRiche texte={e} />
                      </p>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>
      )
    case 'colonnes':
      return (
        <div className="grid gap-4 md:grid-cols-2 print:grid-cols-2">
          {bloc.blocs.map((b, i) => (
            <Bloc key={i} bloc={b} />
          ))}
        </div>
      )
    default:
      return null
  }
}

export default function BlocsFiche({ blocs }: { blocs: BlocFiche[] }) {
  return (
    <div className="space-y-4 print:space-y-3">
      {blocs.map((bloc, i) => (
        <Bloc key={i} bloc={bloc} />
      ))}
    </div>
  )
}

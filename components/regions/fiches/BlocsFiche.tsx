import { AlertTriangle, CheckCircle2, Info, Lightbulb, ShieldAlert, Sparkles } from 'lucide-react'
import type { BlocFiche, Ton } from '@/lib/fiches'
import Barres from '@/components/regions/anime/visuels/Barres'
import Cartes from '@/components/regions/anime/visuels/Cartes'
import Comparatif from '@/components/regions/anime/visuels/Comparatif'
import Compteur from '@/components/regions/anime/visuels/Compteur'
import Frise from '@/components/regions/anime/visuels/Frise'
import type { VisuelLibre } from '@/components/regions/anime/visuels/types'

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

/** Les visuels utiles dans une fiche, affichés en entier. */
function Visuel({ v }: { v: VisuelLibre }) {
  const ancre = { paragraphe: 0 }
  switch (v.type) {
    case 'barres':
      return <Barres v={v} />
    case 'compteur':
      return <Compteur v={{ ...v, ...ancre }} />
    case 'frise':
      return <Frise v={v} complet />
    case 'comparatif':
      return <Comparatif v={v} complet />
    case 'cartes':
      return <Cartes v={{ ...v, ...ancre }} />
    default:
      return null
  }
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
                        <TexteRiche texte={cellule} />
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

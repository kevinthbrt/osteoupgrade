import type { VisuelBarres } from './types'

/** Ordre fixe des séries (validé daltonisme et contraste sur fond blanc). */
const COULEURS = ['bg-violet-600', 'bg-sky-600']

const nombre = (x: number) => x.toLocaleString('fr-FR', { maximumFractionDigits: 2 })

/** Barres horizontales statiques : lisibles d'un coup d'œil et à l'impression. */
export default function Barres({ v }: { v: Pick<VisuelBarres, 'series' | 'unite' | 'prefixe' | 'echelle' | 'max' | 'reperes' | 'items'> }) {
  const log = v.echelle === 'log'
  const plusGrand = Math.max(...v.items.flatMap((it) => it.valeurs), ...(v.reperes ?? []).map((r) => r.valeur))
  const max = v.max ?? (v.unite === '%' ? 100 : plusGrand)
  // Échelle log : 1 (rapport neutre) au bord gauche.
  const pos = (x: number) => Math.max(0, Math.min(100, log ? (Math.log(Math.max(x, 1)) / Math.log(max)) * 100 : (x / max) * 100))
  const series = v.series ?? []
  const texteValeur = (x: number) => `${v.prefixe ? `${v.prefixe} ` : ''}${nombre(x)}${v.unite === '%' ? ' %' : v.unite ? ` ${v.unite}` : ''}`

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm break-inside-avoid">
      {series.length > 1 && (
        <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-slate-600">
          {series.map((s, j) => (
            <span key={s} className="inline-flex items-center gap-1.5">
              <i className={`h-2.5 w-2.5 rounded-sm ${COULEURS[j]} print:[print-color-adjust:exact]`} aria-hidden />
              {s}
            </span>
          ))}
        </div>
      )}
      <ul className="space-y-3">
        {v.items.map((it) => (
          <li key={it.label}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-medium text-slate-800">{it.label}</span>
              <span className="shrink-0 tabular-nums font-semibold text-slate-900">
                {it.valeurs.map((x, j) => (
                  <span key={j} className={j ? 'ml-2 text-slate-500' : ''}>
                    {texteValeur(x)}
                  </span>
                ))}
              </span>
            </div>
            <div className="relative mt-1.5 space-y-0.5">
              {it.valeurs.map((x, j) => (
                <div
                  key={j}
                  className="group relative h-2.5 rounded-full bg-slate-100"
                  title={`${it.label}${series[j] ? ` (${series[j]})` : ''} : ${texteValeur(x)}`}
                >
                  <div
                    className={`h-full rounded-full ${COULEURS[j % 2]} print:[print-color-adjust:exact]`}
                    style={{ width: `${pos(x)}%` }}
                  />
                </div>
              ))}
              {(v.reperes ?? []).map((r) => (
                <span
                  key={r.valeur}
                  className="pointer-events-none absolute -bottom-0.5 -top-0.5 w-0 border-l-2 border-dashed border-slate-400"
                  style={{ left: `${pos(r.valeur)}%` }}
                  aria-hidden
                />
              ))}
            </div>
            {it.texte && <p className="mt-1 text-xs leading-relaxed text-slate-500">{it.texte}</p>}
          </li>
        ))}
      </ul>
      {!!v.reperes?.length && (
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-slate-100 pt-2 text-xs text-slate-500">
          {v.reperes.map((r) => (
            <span key={r.valeur} className="inline-flex items-center gap-1.5">
              <i className="h-3 w-0 border-l-2 border-dashed border-slate-400" aria-hidden />
              {r.label}
            </span>
          ))}
          {log && <span>Échelle logarithmique : 1 au bord gauche (ne change rien).</span>}
        </p>
      )}
    </div>
  )
}

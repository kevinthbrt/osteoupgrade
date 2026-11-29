/** Grand anneau de progression, sur fond clair ou sombre. */
export default function AnneauProgression({
  pourcent,
  fini = false,
  sombre = false,
  libelle = 'exploré',
  taille = 'h-24 w-24',
}: {
  pourcent: number
  fini?: boolean
  sombre?: boolean
  libelle?: string
  taille?: string
}) {
  const r = 34
  const tour = 2 * Math.PI * r
  const id = sombre ? 'anneau-violet-sombre' : 'anneau-violet'
  return (
    <div className={`relative shrink-0 ${taille}`}>
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={sombre ? '#a78bfa' : '#7c3aed'} />
            <stop offset="100%" stopColor={sombre ? '#f0abfc' : '#d946ef'} />
          </linearGradient>
        </defs>
        <circle cx="40" cy="40" r={r} fill="none" stroke={sombre ? 'rgba(255,255,255,0.12)' : '#ede9fe'} strokeWidth="8" />
        <circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke={fini ? '#10b981' : `url(#${id})`}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={tour}
          strokeDashoffset={tour * (1 - pourcent / 100)}
          className="transition-[stroke-dashoffset] duration-1000"
        />
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <b className={`text-xl tabular-nums ${sombre ? 'text-white' : 'text-slate-900'}`}>{pourcent} %</b>
        <span className={`text-[10px] uppercase tracking-wide ${sombre ? 'text-slate-300' : 'text-slate-500'}`}>
          {libelle}
        </span>
      </span>
    </div>
  )
}

/**
 * Schémas des fiches mémoire, dessinés en SVG : volontairement simples,
 * légendés, sans prétention anatomique au-delà de ce qu'ils expliquent.
 * Couleurs des racines partagées avec les tableaux (COULEURS_RACINES).
 */

export const COULEURS_RACINES: Record<string, { trait: string; puce: string }> = {
  L2: { trait: '#0ea5e9', puce: 'bg-sky-500 text-white' },
  L3: { trait: '#6366f1', puce: 'bg-indigo-500 text-white' },
  L4: { trait: '#f97316', puce: 'bg-orange-500 text-white' },
  L5: { trait: '#16a34a', puce: 'bg-green-600 text-white' },
  S1: { trait: '#ca8a04', puce: 'bg-yellow-500 text-slate-900' },
}

const OS = { fill: '#f1f5f9', stroke: '#94a3b8' }
const HERNIE = '#ef4444'
const texte = { fontSize: 11, fill: '#334155', fontFamily: 'inherit' } as const
const petit = { fontSize: 10, fill: '#64748b', fontFamily: 'inherit' } as const

/** Vue de profil simplifiée : la hernie postéro-latérale L4-L5 touche la racine qui descend (L5). */
function HernieRacine() {
  return (
    <svg viewBox="0 0 340 230" className="h-auto w-full" role="img" aria-label="Hernie discale L4-L5 postéro-latérale comprimant la racine L5">
      <rect x="60" y="18" width="110" height="62" rx="8" {...OS} strokeWidth="1.5" />
      <text x="115" y="54" textAnchor="middle" {...texte} fontWeight="700">L4</text>
      <rect x="56" y="86" width="118" height="22" rx="10" fill="#ede9fe" stroke="#a78bfa" strokeWidth="1.5" />
      <text x="115" y="101" textAnchor="middle" {...petit}>disque L4-L5</text>
      <rect x="60" y="114" width="110" height="62" rx="8" {...OS} strokeWidth="1.5" />
      <text x="115" y="150" textAnchor="middle" {...texte} fontWeight="700">L5</text>
      <rect x="56" y="182" width="118" height="20" rx="10" fill="#ede9fe" stroke="#a78bfa" strokeWidth="1.5" />
      <text x="115" y="196" textAnchor="middle" {...petit}>disque L5-S1</text>
      {/* Sac dural */}
      <rect x="196" y="4" width="16" height="222" rx="8" fill="#e0f2fe" stroke="#7dd3fc" />
      {/* Racines : chacune sort sous la vertèbre du même nom */}
      <path d="M212 34 C 236 44, 250 62, 300 70" fill="none" stroke={COULEURS_RACINES.L4.trait} strokeWidth="5" strokeLinecap="round" />
      <path d="M212 62 C 228 80, 234 110, 238 130 C 244 148, 262 158, 300 164" fill="none" stroke={COULEURS_RACINES.L5.trait} strokeWidth="5" strokeLinecap="round" />
      <path d="M212 150 C 222 176, 236 200, 300 214" fill="none" stroke={COULEURS_RACINES.S1.trait} strokeWidth="5" strokeLinecap="round" opacity="0.7" />
      <text x="306" y="74" {...texte} fontWeight="700" fill={COULEURS_RACINES.L4.trait}>L4</text>
      <text x="306" y="168" {...texte} fontWeight="700" fill={COULEURS_RACINES.L5.trait}>L5</text>
      <text x="306" y="218" {...texte} fontWeight="700" fill={COULEURS_RACINES.S1.trait}>S1</text>
      {/* Hernie postéro-latérale */}
      <path d="M172 90 C 196 84, 236 88, 236 97 C 236 106, 198 112, 172 105 Z" fill={HERNIE} opacity="0.9" />
      <path d="M238 97 L 250 97" stroke="#334155" strokeWidth="1" />
      <text x="254" y="95" {...texte} fontWeight="600">hernie</text>
      <text x="254" y="108" {...petit}>comprime L5</text>
    </svg>
  )
}

/** Coupe horizontale : une hernie médiane volumineuse écrase toutes les racines du canal. */
function QueueDeCheval() {
  const racines = [
    [140, 150], [152, 156], [164, 158], [176, 154], [186, 146], [130, 140], [196, 136], [124, 128], [202, 124], [160, 146],
  ]
  return (
    <svg viewBox="0 0 370 200" className="h-auto w-full" role="img" aria-label="Hernie médiane volumineuse comprimant les racines de la queue de cheval">
      <ellipse cx="160" cy="52" rx="84" ry="42" {...OS} strokeWidth="1.5" />
      <text x="160" y="46" textAnchor="middle" {...texte} fontWeight="600">corps vertébral</text>
      {/* Arc postérieur et canal */}
      <path d="M104 92 C 96 140, 120 186, 160 190 C 200 186, 224 140, 216 92" fill="#e0f2fe" stroke="#94a3b8" strokeWidth="6" />
      {/* Hernie médiane */}
      <path d="M120 90 C 130 126, 190 126, 200 90 Z" fill={HERNIE} opacity="0.9" />
      {racines.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="5" fill="#7c3aed" />
      ))}
      <path d="M200 108 L 246 96" stroke="#334155" strokeWidth="1" />
      <text x="250" y="94" {...texte} fontWeight="600">hernie médiane</text>
      <text x="250" y="107" {...petit}>volumineuse</text>
      <path d="M206 140 L 246 150" stroke="#334155" strokeWidth="1" />
      <text x="250" y="148" {...texte} fontWeight="600">racines</text>
      <text x="250" y="161" {...petit}>de la queue de cheval</text>
      <text x="250" y="174" {...petit}>vessie, périnée, jambes</text>
    </svg>
  )
}

/** Le canal se rétrécit en extension et s'ouvre en flexion : d'où le caddie et le vélo. */
function StenosePosture() {
  const racines = (x0: number, serre: boolean) =>
    [0, 1, 2].map((i) => (
      <path
        key={i}
        d={serre ? `M${x0 + 14 + i * 8} 30 C ${x0 + 22 + i * 3} 90, ${x0 + 22 + i * 3} 110, ${x0 + 14 + i * 8} 170` : `M${x0 + 12 + i * 10} 30 L ${x0 + 12 + i * 10} 170`}
        fill="none"
        stroke="#7c3aed"
        strokeWidth="3"
        strokeLinecap="round"
      />
    ))
  return (
    <svg viewBox="-20 0 370 220" className="h-auto w-full" role="img" aria-label="Canal lombaire plus étroit en extension, plus large en flexion">
      {/* Extension : parois qui bombent */}
      <path d="M40 26 C 40 80, 62 100, 62 100 C 62 100, 40 120, 40 174" fill="none" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
      <path d="M110 26 C 110 80, 88 100, 88 100 C 88 100, 110 120, 110 174" fill="none" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
      {racines(47, true)}
      <text x="75" y="196" textAnchor="middle" {...texte} fontWeight="700" fill="#b91c1c">Debout, en extension</text>
      <text x="75" y="210" textAnchor="middle" {...petit}>canal plus étroit : jambes lourdes</text>
      {/* Flexion : canal ouvert */}
      <path d="M220 26 L 220 174" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
      <path d="M300 26 L 300 174" stroke="#94a3b8" strokeWidth="6" strokeLinecap="round" />
      {racines(238, false)}
      <text x="260" y="196" textAnchor="middle" {...texte} fontWeight="700" fill="#15803d">Assis, penché en avant</text>
      <text x="260" y="210" textAnchor="middle" {...petit}>canal plus large : soulagement</text>
      <path d="M140 100 L 190 100" stroke="#64748b" strokeWidth="2" markerEnd="url(#fleche)" />
      <defs>
        <marker id="fleche" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" fill="#64748b" />
        </marker>
      </defs>
    </svg>
  )
}

export type NomSchema = 'hernie-racine' | 'queue-de-cheval' | 'stenose-posture'

export default function SchemaFiche({ nom }: { nom: NomSchema }) {
  switch (nom) {
    case 'hernie-racine':
      return <HernieRacine />
    case 'queue-de-cheval':
      return <QueueDeCheval />
    case 'stenose-posture':
      return <StenosePosture />
    default:
      return null
  }
}

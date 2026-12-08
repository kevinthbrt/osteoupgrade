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

/** Vue de dos : chaque racine sort sous son pédicule. Hernie postéro-latérale L4-L5 vers L5 (qui descend), foraminale vers L4 (qui sort). */
function HernieRacine() {
  const disque = { fill: '#ede9fe', stroke: '#a78bfa', strokeWidth: 1.5 }
  const pedicule = { rx: 13, ry: 16, fill: '#cbd5e1', stroke: '#64748b' }
  const racine = { fill: 'none', strokeWidth: 6, strokeLinecap: 'round' as const }
  return (
    <svg
      viewBox="0 0 360 300"
      className="h-auto w-full"
      role="img"
      aria-label="Vue de dos : chaque racine sort sous son pédicule. Une hernie postéro-latérale L4-L5 touche L5 qui descend, une hernie foraminale L4-L5 touche L4 qui sort."
    >
      {/* Corps vertébraux, disques et sacrum, vus de dos */}
      <rect x="80" y="22" width="180" height="66" rx="10" {...OS} strokeWidth="1.5" />
      <rect x="80" y="122" width="180" height="66" rx="10" {...OS} strokeWidth="1.5" />
      <rect x="76" y="94" width="188" height="22" rx="10" {...disque} />
      <rect x="76" y="194" width="188" height="20" rx="10" {...disque} />
      <path d="M84 222 L256 222 L236 296 L104 296 Z" {...OS} strokeWidth="1.5" />
      <text x="118" y="62" {...texte} fontWeight="700">L4</text>
      <text x="118" y="162" {...texte} fontWeight="700">L5</text>
      <text x="96" y="262" {...texte} fontWeight="700">sacrum</text>
      {/* Pédicules */}
      <ellipse cx="94" cy="44" {...pedicule} />
      <ellipse cx="246" cy="44" {...pedicule} />
      <ellipse cx="94" cy="144" {...pedicule} />
      <ellipse cx="246" cy="144" {...pedicule} />
      <text x="76" y="20" textAnchor="middle" {...petit}>pédicule</text>
      {/* Sac dural : se termine vers S2 */}
      <rect x="150" y="4" width="40" height="252" rx="18" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="1.5" />
      {/* Racines : chacune sort sous le pédicule de son numéro */}
      <path d="M190 40 C 214 52, 236 66, 262 72 L 340 80" stroke={COULEURS_RACINES.L4.trait} {...racine} />
      <path d="M190 186 C 204 200, 210 224, 214 246 C 218 266, 240 276, 340 286" stroke={COULEURS_RACINES.S1.trait} {...racine} opacity="0.75" />
      <path d="M190 80 C 200 86, 212 94, 220 102 C 226 110, 214 126, 214 146 C 214 162, 238 170, 262 172 L 340 182" stroke={COULEURS_RACINES.L5.trait} {...racine} />
      <text x="344" y="76" textAnchor="end" {...texte} fontWeight="700" fill={COULEURS_RACINES.L4.trait}>L4</text>
      <text x="344" y="178" textAnchor="end" {...texte} fontWeight="700" fill={COULEURS_RACINES.L5.trait}>L5</text>
      <text x="344" y="282" textAnchor="end" {...texte} fontWeight="700" fill={COULEURS_RACINES.S1.trait}>S1</text>
      {/* Hernie postéro-latérale (pleine) : touche L5 qui descend */}
      <path d="M178 106 C 178 94, 202 92, 218 98 C 228 102, 228 114, 216 118 C 200 122, 178 118, 178 106 Z" fill={HERNIE} stroke="#ffffff" strokeWidth="1.5" />
      {/* Hernie foraminale (pointillés) : touche L4 qui sort */}
      <path d="M240 96 C 240 82, 256 70, 270 72 C 282 76, 276 94, 262 100 C 252 104, 240 104, 240 96 Z" fill="none" stroke={HERNIE} strokeWidth="2.5" strokeDasharray="5 3" />
    </svg>
  )
}

/** Territoires sensitifs simplifiés, jambe droite de face et de dos. Indicatif : ils se chevauchent d'une personne à l'autre. */
function Dermatomes() {
  const c = COULEURS_RACINES
  const zone = { stroke: '#ffffff', strokeWidth: 1.5, strokeLinejoin: 'round' as const }
  const etiquette = { fontSize: 12, fontWeight: 700, textAnchor: 'middle' as const, fontFamily: 'inherit' }
  return (
    <svg viewBox="-40 0 360 310" className="h-auto w-full" role="img" aria-label="Territoires sensitifs : L2 et L3 en avant de la cuisse, L4 face médiale de jambe, L5 face latérale de jambe et dos du pied, S1 mollet, talon et bord latéral du pied">
      {/* De face : jambe droite, latéral à gauche, médial à droite */}
      <path d="M50 20 L120 20 L116 62 L54 62 Z" fill={c.L2.trait} fillOpacity="0.55" {...zone} />
      <path d="M54 62 L116 62 L108 135 L62 135 Z" fill={c.L3.trait} fillOpacity="0.5" {...zone} />
      <path d="M86 135 L108 135 L100 245 L86 245 Z" fill={c.L4.trait} fillOpacity="0.6" {...zone} />
      <path d="M62 135 L86 135 L86 245 L70 245 Z" fill={c.L5.trait} fillOpacity="0.55" {...zone} />
      <path d="M73 245 L104 245 L112 285 Q 92 292 73 289 Z" fill={c.L5.trait} fillOpacity="0.55" {...zone} />
      <path d="M66 245 L73 245 L73 289 Q 64 288 58 285 Z" fill={c.S1.trait} fillOpacity="0.65" {...zone} />
      {/* De dos */}
      <path d="M200 20 L270 20 L258 135 L212 135 Z" fill="#e2e8f0" {...zone} />
      <path d="M212 135 L223 135 L227 245 L220 245 Z" fill="#e2e8f0" {...zone} />
      <path d="M249 135 L258 135 L250 245 L243 245 Z" fill="#e2e8f0" {...zone} />
      <path d="M223 135 L249 135 L243 245 L227 245 Z" fill={c.S1.trait} fillOpacity="0.65" {...zone} />
      <path d="M218 245 L252 245 L251 276 Q 235 286 219 276 Z" fill={c.S1.trait} fillOpacity="0.65" {...zone} />
      <text x="85" y="46" {...etiquette} fill="#0c4a6e">L2</text>
      <text x="85" y="104" {...etiquette} fill="#312e81">L3</text>
      <text x="97" y="196" {...etiquette} fill="#7c2d12">L4</text>
      <text x="75" y="196" {...etiquette} fill="#14532d">L5</text>
      <text x="90" y="274" {...etiquette} fill="#14532d">L5</text>
      <text x="235" y="196" {...etiquette} fill="#713f12">S1</text>
      <text x="235" y="268" {...etiquette} fill="#713f12">S1</text>
      <text x="85" y="306" textAnchor="middle" {...petit}>de face</text>
      <text x="235" y="306" textAnchor="middle" {...petit}>de dos</text>
      <text x="40" y="200" textAnchor="end" {...petit}>latéral</text>
      <path d="M42 196 L64 196" stroke="#94a3b8" strokeWidth="1" />
      <text x="114" y="226" {...petit}>médial</text>
      <text x="54" y="300" textAnchor="end" {...petit}>bord latéral : S1</text>
      <path d="M56 296 L64 287" stroke="#94a3b8" strokeWidth="1" />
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

export type NomSchema = 'dermatomes' | 'hernie-racine' | 'queue-de-cheval' | 'stenose-posture'

export default function SchemaFiche({ nom }: { nom: NomSchema }) {
  switch (nom) {
    case 'hernie-racine':
      return <HernieRacine />
    case 'dermatomes':
      return <Dermatomes />
    case 'queue-de-cheval':
      return <QueueDeCheval />
    case 'stenose-posture':
      return <StenosePosture />
    default:
      return null
  }
}

'use client'

import { useState, type ReactNode } from 'react'
import Centralisation from './Centralisation'
import Comparatif from './Comparatif'
import EchelleRv from './EchelleRv'
import FauxPositifs from './FauxPositifs'
import Frise from './Frise'
import type { Visuel } from './types'

function Rendu({ v }: { v: Visuel }) {
  switch (v.type) {
    case 'comparatif':
      return <Comparatif v={v} />
    case 'frise':
      return <Frise v={v} />
    case 'echelle_rv':
      return <EchelleRv v={v} />
    case 'faux_positifs':
      return <FauxPositifs v={v} />
    case 'centralisation':
      return <Centralisation v={v} />
    default:
      return null
  }
}

/** Les blocs de premier niveau du HTML de section (paragraphes, listes, titres). */
function blocs(html: string): string[] {
  const trouves = html.match(/<(p|ul|ol|h3|h4|blockquote|table)\b[\s\S]*?<\/\1>/g)
  return trouves && trouves.join('').length >= html.trim().length * 0.9 ? trouves : [html]
}

function BlocVisuel({ v, texte }: { v: Visuel; texte?: string }) {
  const [enTexte, setEnTexte] = useState(false)
  return (
    <figure className="visuel-entre">
      {v.titre && <figcaption className="mb-2 text-xs font-semibold uppercase tracking-wide text-violet-700">{v.titre}</figcaption>}
      {enTexte && texte ? (
        <div className="region-html text-slate-700" dangerouslySetInnerHTML={{ __html: texte }} />
      ) : (
        <Rendu v={v} />
      )}
      {v.remplace && texte && (
        <button type="button" onClick={() => setEnTexte((x) => !x)} className="mt-2 text-xs font-medium text-violet-700 hover:underline">
          {enTexte ? 'Revenir au visuel' : 'Lire en texte'}
        </button>
      )}
    </figure>
  )
}

/** Corps d'une section, avec ses visuels insérés après (ou à la place de) leur paragraphe. */
export default function CorpsAvecVisuels({ html, visuels }: { html: string; visuels?: Visuel[] | null }) {
  if (!visuels?.length) return <div className="region-html text-slate-700" dangerouslySetInnerHTML={{ __html: html }} />

  const morceaux = blocs(html)
  const sortie: ReactNode[] = []
  morceaux.forEach((b, i) => {
    const ici = visuels.filter((v) => Math.min(v.paragraphe, morceaux.length - 1) === i)
    const remplace = ici.some((v) => v.remplace)
    if (!remplace) sortie.push(<div key={`p${i}`} className="region-html text-slate-700" dangerouslySetInnerHTML={{ __html: b }} />)
    ici.forEach((v, j) => sortie.push(<BlocVisuel key={`v${i}-${j}`} v={v} texte={v.remplace ? b : undefined} />))
  })
  return <div className="space-y-4">{sortie}</div>
}

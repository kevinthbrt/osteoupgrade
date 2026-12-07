'use client'

import { useState, type ReactNode } from 'react'
import Barres from './Barres'
import Centralisation from './Centralisation'
import Cartes from './Cartes'
import Comparatif from './Comparatif'
import Compteur from './Compteur'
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
    case 'cartes':
      return <Cartes v={v} />
    case 'compteur':
      return <Compteur v={v} />
    case 'echelle_rv':
      return <EchelleRv v={v} />
    case 'faux_positifs':
      return <FauxPositifs v={v} />
    case 'centralisation':
      return <Centralisation v={v} />
    case 'barres':
      return <Barres v={v} />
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
  const dernier = morceaux.length - 1
  const debut = (v: Visuel) => Math.min(v.paragraphe, dernier)
  const fin = (v: Visuel) => Math.min(Math.max(v.jusqua ?? v.paragraphe, v.paragraphe), dernier)
  // Blocs masqués par un visuel qui les remplace.
  const masque = (i: number) => visuels.some((v) => v.remplace && debut(v) <= i && i <= fin(v))

  const sortie: ReactNode[] = []
  morceaux.forEach((b, i) => {
    if (!masque(i)) sortie.push(<div key={`p${i}`} className="region-html text-slate-700" dangerouslySetInnerHTML={{ __html: b }} />)
    // Un visuel qui remplace s'affiche à la place de son premier bloc ; sinon après le bloc d'ancrage.
    visuels.forEach((v, j) => {
      if (debut(v) !== i) return
      const texte = v.remplace ? morceaux.slice(debut(v), fin(v) + 1).join('') : undefined
      sortie.push(<BlocVisuel key={`v${j}`} v={v} texte={texte} />)
    })
  })
  return <div className="space-y-4">{sortie}</div>
}

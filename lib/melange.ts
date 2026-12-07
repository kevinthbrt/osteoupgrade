/**
 * Mélange stable des options d'un exercice.
 *
 * En base, la bonne réponse était presque toujours en deuxième position : un
 * apprenant attentif finissait par répondre « B » sans lire. L'ordre affiché
 * est donc tiré de l'identifiant de l'exercice (et de l'étape) : il change
 * d'une question à l'autre, mais reste le même d'un affichage à l'autre, sur
 * le serveur comme dans le navigateur.
 */

function graineDe(texte: string): number {
  let h = 2166136261
  for (let i = 0; i < texte.length; i++) {
    h ^= texte.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function melangerStable<T>(items: T[], graine: string): T[] {
  const copie = items.slice()
  let s = graineDe(graine) || 1
  const hasard = () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1))
    ;[copie[i], copie[j]] = [copie[j], copie[i]]
  }
  return copie
}

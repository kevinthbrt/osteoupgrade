/**
 * Révisions espacées des points clés (table region_revisions).
 *
 * Chaque point clé d'un chapitre terminé entre en révision le lendemain. La
 * carte montre le début du point quand il en a un (« L’ordre des
 * embranchements… : »), sinon le chapitre seul ; l'apprenant se rappelle la
 * suite, retourne la carte et dit s'il s'en souvenait. Système de Leitner :
 * réussi, le point monte d'une boîte et revient plus tard ; à revoir, il
 * retombe en boîte 0 et revient le lendemain. Rien n'est ajouté au contenu :
 * la carte ne montre que le point clé tel qu'il est écrit.
 */

/** Délai en jours avant la prochaine révision, selon la boîte atteinte. */
export const DELAIS_BOITES = [1, 3, 7, 14, 30, 60]
export const REVISIONS_PAR_JOUR = 3

export type PointCle = {
  chapterId: string
  index: number
  texte: string
  chapitre: string
  lien: string
  /** Jour (Europe/Paris) où le chapitre a été terminé. */
  termineLe: string
  ordre: number
}

export type LigneRevision = {
  chapter_id: string
  point_index: number
  boite: number
  a_revoir: string
  derniere_revision: string
}

/** Sépare l'amorce (avant « : ») de la suite, quand le point en a une. */
export function decouper(texte: string): { amorce: string | null; suite: string } {
  const i = texte.indexOf(' : ')
  if (i < 12 || i > texte.length - 12) return { amorce: null, suite: texte }
  return { amorce: texte.slice(0, i), suite: texte.slice(i + 3) }
}

export function ajouterJours(jour: string, n: number): string {
  const d = new Date(`${jour}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/** La boîte et la date de la prochaine révision après une réponse. */
export function apresReponse(boite: number, souvenu: boolean, aujourdhui: string) {
  const nouvelle = souvenu ? Math.min(boite + 1, DELAIS_BOITES.length - 1) : 0
  return { boite: nouvelle, a_revoir: ajouterJours(aujourdhui, DELAIS_BOITES[nouvelle]) }
}

/**
 * Les cartes du jour : d'abord les points en retard (les plus anciens
 * d'abord), puis les nouveaux points des chapitres terminés avant
 * aujourd'hui, dans l'ordre où ils ont été terminés. Plafonné à
 * REVISIONS_PAR_JOUR, déduction faite de ce qui a déjà été révisé aujourd'hui.
 */
export function cartesDuJour(
  points: PointCle[],
  lignes: LigneRevision[],
  aujourdhui: string,
  jourDe: (iso: string) => string
): { cartes: (PointCle & { boite: number })[]; faitesAujourdhui: number } {
  const cle = (c: string, i: number) => `${c}:${i}`
  const parCle = new Map(lignes.map((l) => [cle(l.chapter_id, l.point_index), l]))
  const faitesAujourdhui = lignes.filter((l) => jourDe(l.derniere_revision) === aujourdhui).length
  const reste = Math.max(0, REVISIONS_PAR_JOUR - faitesAujourdhui)
  if (!reste) return { cartes: [], faitesAujourdhui }

  const dues = points
    .map((p) => ({ p, l: parCle.get(cle(p.chapterId, p.index)) }))
    .filter((x): x is { p: PointCle; l: LigneRevision } => Boolean(x.l) && x.l!.a_revoir <= aujourdhui)
    .sort((a, b) => a.l.a_revoir.localeCompare(b.l.a_revoir) || a.p.ordre - b.p.ordre || a.p.index - b.p.index)
    .map(({ p, l }) => ({ ...p, boite: l.boite }))

  const nouveaux = points
    .filter((p) => !parCle.has(cle(p.chapterId, p.index)) && p.termineLe < aujourdhui)
    .sort((a, b) => a.termineLe.localeCompare(b.termineLe) || a.ordre - b.ordre || a.index - b.index)
    .map((p) => ({ ...p, boite: 0 }))

  return { cartes: [...dues, ...nouveaux].slice(0, reste), faitesAujourdhui }
}

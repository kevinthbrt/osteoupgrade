/**
 * Offres de campagne : un code partagé, appliqué d'office depuis une page.
 *
 * À ne pas confondre avec la remise personnelle (`lib/funnel-promo.ts`), créée
 * à l'inscription, propre à chaque adresse et limitée aux tarifs mensuels. Ici
 * le code est public et annoncé ailleurs (une vidéo, une publicité) : le
 * visiteur doit retrouver sur la page exactement l'offre qu'on lui a promise,
 * sans rien avoir à recopier.
 *
 * Ces valeurs ne servent qu'à l'affichage. Au paiement, le code est relu chez
 * Stripe (`codeCampagneActif` dans la route checkout), qui reste seul juge de
 * sa validité, de sa date de fin et du nombre d'utilisations restantes. Elles
 * doivent donc décrire fidèlement le coupon : le modifier dans Stripe impose de
 * les modifier ici.
 *
 * Module sans dépendance serveur : il est lu par la page et par l'inscription.
 */
export type OffreCampagne = {
  code: string
  nom: string
  percent: number
  months: number
  /** ISO 8601, avec fuseau : l'instant où Stripe cesse d'accepter le code. */
  expiresAt: string
}

const CAMPAGNES: Record<string, OffreCampagne> = {
  'noel-academie': {
    code: 'NOEL-XDXJU',
    nom: 'Offre de Noël',
    percent: 30,
    months: 12,
    expiresAt: '2026-12-31T23:59:59+01:00',
  },
}

/** L'offre de campagne d'un funnel, ou `null` s'il n'en a pas ou qu'elle est finie. */
export function offreCampagne(slug: string | null | undefined, now: number = Date.now()): OffreCampagne | null {
  if (!slug || !Object.prototype.hasOwnProperty.call(CAMPAGNES, slug)) return null
  const offre = CAMPAGNES[slug]
  return new Date(offre.expiresAt).getTime() > now ? offre : null
}

/** Montant remisé, arrondi au centime comme le fait Stripe. */
export function montantCampagne(cents: number, offre: OffreCampagne): number {
  return Math.round((cents * (100 - offre.percent)) / 100)
}

/** « 31 décembre », à l'heure de Paris quel que soit le fuseau du visiteur. */
export function finCampagne(offre: OffreCampagne): string {
  return new Date(offre.expiresAt).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    timeZone: 'Europe/Paris',
  }).replace(' ', '\u00a0')
}

/**
 * Espace équipe : constantes, libellés et calculs de dates partagés entre les
 * pages (/equipe) et les routes (/api/equipe). Aucun import serveur ici : ce
 * module est chargé dans le navigateur.
 *
 * Voir docs/EQUIPE.md.
 */

export const PRODUITS = ['osteoupgrade', 'osteoflow', 'les_deux'] as const
export type Produit = (typeof PRODUITS)[number]
export const PRODUIT_LABELS: Record<Produit, { label: string; classes: string }> = {
  osteoupgrade: { label: 'OsteoUpgrade', classes: 'bg-violet-100 text-violet-700' },
  osteoflow: { label: 'MyOsteoflow', classes: 'bg-sky-100 text-sky-700' },
  les_deux: { label: 'Les deux', classes: 'bg-slate-100 text-slate-700' },
}

// ── Tâches ─────────────────────────────────────────────────────────────────

export const TACHE_STATUTS = ['a_faire', 'en_cours', 'en_revue', 'terminee'] as const
export type TacheStatut = (typeof TACHE_STATUTS)[number]
export const TACHE_STATUT_LABELS: Record<TacheStatut, { label: string; classes: string }> = {
  a_faire: { label: 'À faire', classes: 'bg-slate-100 text-slate-700' },
  en_cours: { label: 'En cours', classes: 'bg-amber-100 text-amber-800' },
  en_revue: { label: 'En revue', classes: 'bg-sky-100 text-sky-800' },
  terminee: { label: 'Terminée', classes: 'bg-emerald-100 text-emerald-800' },
}

// ── Idées ──────────────────────────────────────────────────────────────────

export const IDEE_STATUTS = ['nouvelle', 'a_etudier', 'planifiee', 'en_cours', 'livree', 'abandonnee'] as const
export type IdeeStatut = (typeof IDEE_STATUTS)[number]
export const IDEE_STATUT_LABELS: Record<IdeeStatut, { label: string; classes: string }> = {
  nouvelle: { label: 'Nouvelle', classes: 'bg-violet-100 text-violet-700' },
  a_etudier: { label: 'À étudier', classes: 'bg-slate-100 text-slate-700' },
  planifiee: { label: 'Planifiée', classes: 'bg-sky-100 text-sky-800' },
  en_cours: { label: 'En cours', classes: 'bg-amber-100 text-amber-800' },
  livree: { label: 'Livrée', classes: 'bg-emerald-100 text-emerald-800' },
  abandonnee: { label: 'Abandonnée', classes: 'bg-rose-50 text-rose-700' },
}
export const PRIORITES = ['basse', 'moyenne', 'haute'] as const
export const PRIORITE_LABELS: Record<(typeof PRIORITES)[number], string> = {
  basse: 'Basse',
  moyenne: 'Moyenne',
  haute: 'Haute',
}
export const EFFORTS = ['petit', 'moyen', 'gros'] as const
export const EFFORT_LABELS: Record<(typeof EFFORTS)[number], string> = {
  petit: 'Petit effort',
  moyen: 'Effort moyen',
  gros: 'Gros effort',
}

// ── Fiches de sortie ───────────────────────────────────────────────────────

export const SORTIE_KINDS = ['fonctionnalite', 'chapitre', 'video', 'outil', 'offre', 'autre'] as const
export type SortieKind = (typeof SORTIE_KINDS)[number]
export const SORTIE_KIND_LABELS: Record<SortieKind, string> = {
  fonctionnalite: 'Fonctionnalité',
  chapitre: 'Chapitre de l’Académie',
  video: 'Vidéo',
  outil: 'Outil',
  offre: 'Offre',
  autre: 'Autre',
}
export const COM_STATUTS = ['jamais', 'planifiee', 'en_cours', 'communiquee', 'ignoree'] as const
export type ComStatut = (typeof COM_STATUTS)[number]
export const COM_STATUT_LABELS: Record<ComStatut, { label: string; classes: string }> = {
  jamais: { label: 'Jamais communiqué', classes: 'bg-rose-50 text-rose-700' },
  planifiee: { label: 'Com planifiée', classes: 'bg-sky-100 text-sky-800' },
  en_cours: { label: 'Com en cours', classes: 'bg-amber-100 text-amber-800' },
  communiquee: { label: 'Communiqué', classes: 'bg-emerald-100 text-emerald-800' },
  ignoree: { label: 'Pas à communiquer', classes: 'bg-slate-100 text-slate-500' },
}
export const POTENTIEL_LABELS: Record<number, string> = {
  1: 'Faible',
  2: 'Moyen',
  3: 'Fort',
}

// ── Calendrier éditorial ───────────────────────────────────────────────────

export const CANAUX = ['instagram', 'tiktok', 'linkedin', 'newsletter', 'email', 'autre'] as const
export type Canal = (typeof CANAUX)[number]
export const CANAL_LABELS: Record<Canal, { label: string; classes: string; dot: string }> = {
  instagram: { label: 'Instagram', classes: 'bg-pink-100 text-pink-700', dot: 'bg-pink-500' },
  tiktok: { label: 'TikTok', classes: 'bg-slate-900 text-white', dot: 'bg-slate-900' },
  linkedin: { label: 'LinkedIn', classes: 'bg-blue-100 text-blue-800', dot: 'bg-blue-600' },
  newsletter: { label: 'Newsletter', classes: 'bg-violet-100 text-violet-700', dot: 'bg-violet-600' },
  email: { label: 'Email clients', classes: 'bg-emerald-100 text-emerald-800', dot: 'bg-emerald-600' },
  autre: { label: 'Autre', classes: 'bg-slate-100 text-slate-700', dot: 'bg-slate-400' },
}
export const FORMATS = ['post', 'carrousel', 'reel', 'story', 'video', 'article', 'email'] as const
export type Format = (typeof FORMATS)[number]
export const FORMAT_LABELS: Record<Format, string> = {
  post: 'Post',
  carrousel: 'Carrousel',
  reel: 'Reel',
  story: 'Story',
  video: 'Vidéo',
  article: 'Article',
  email: 'Email',
}
/** Formats conseillés par réseau, affichés à côté des médias. */
export const RATIOS_CONSEILLES: Record<Canal, string> = {
  instagram: '4:5 (fil), 9:16 (Reel, story)',
  tiktok: '9:16 vertical',
  linkedin: '1:1, 4:5 ou 1.91:1',
  newsletter: 'Paysage, 1200 px de large',
  email: 'Paysage, 1200 px de large',
  autre: '',
}
export const PUBLICATION_STATUTS = ['idee', 'brouillon', 'pret', 'publie', 'annule'] as const
export type PublicationStatut = (typeof PUBLICATION_STATUTS)[number]
export const PUBLICATION_STATUT_LABELS: Record<PublicationStatut, { label: string; classes: string }> = {
  idee: { label: 'Idée', classes: 'bg-slate-100 text-slate-600' },
  brouillon: { label: 'Brouillon', classes: 'bg-amber-100 text-amber-800' },
  pret: { label: 'Prêt', classes: 'bg-sky-100 text-sky-800' },
  publie: { label: 'Publié', classes: 'bg-emerald-100 text-emerald-800' },
  annule: { label: 'Annulé', classes: 'bg-rose-50 text-rose-700' },
}

/**
 * Plan de diffusion proposé par défaut pour une fiche de sortie : ce que
 * Gérald reçoit d'office quand un contenu est livré. Les décalages sont en
 * jours après la date de départ choisie.
 */
export const PLAN_DIFFUSION: { channel: Canal; format: Format; titre: string; jour: number; heure: number }[] = [
  { channel: 'instagram', format: 'carrousel', titre: 'Carrousel de présentation', jour: 0, heure: 18 },
  { channel: 'tiktok', format: 'video', titre: 'Facecam : la nouveauté en 45 secondes', jour: 1, heure: 19 },
  { channel: 'linkedin', format: 'post', titre: 'Post LinkedIn', jour: 2, heure: 8 },
  { channel: 'instagram', format: 'story', titre: 'Story avec lien', jour: 3, heure: 12 },
  { channel: 'newsletter', format: 'email', titre: 'Paragraphe dans la newsletter', jour: 7, heure: 9 },
]

// ── Médiathèque ────────────────────────────────────────────────────────────

export const MEDIA_STATUTS = ['brut', 'a_monter', 'pret', 'publie'] as const
export type MediaStatut = (typeof MEDIA_STATUTS)[number]
export const MEDIA_STATUT_LABELS: Record<MediaStatut, { label: string; classes: string }> = {
  brut: { label: 'Brut', classes: 'bg-slate-100 text-slate-700' },
  a_monter: { label: 'À monter', classes: 'bg-amber-100 text-amber-800' },
  pret: { label: 'Prêt', classes: 'bg-sky-100 text-sky-800' },
  publie: { label: 'Publié', classes: 'bg-emerald-100 text-emerald-800' },
}
export const MEDIA_MAX_BYTES = 2 * 1024 * 1024 * 1024 // 2 Go

/** Orientation lisible d'un média à partir de ses dimensions. */
export function orientation(width?: number | null, height?: number | null): string | null {
  if (!width || !height) return null
  const r = width / height
  if (Math.abs(r - 9 / 16) < 0.03) return 'Vertical 9:16'
  if (Math.abs(r - 4 / 5) < 0.03) return 'Portrait 4:5'
  if (Math.abs(r - 1) < 0.03) return 'Carré 1:1'
  if (Math.abs(r - 16 / 9) < 0.03) return 'Paysage 16:9'
  if (Math.abs(r - 1.91) < 0.05) return 'Paysage 1.91:1'
  return r < 1 ? 'Portrait' : 'Paysage'
}

/** Vrai si le média convient au canal (sert à l'avertissement de format). */
export function formatConvient(canal: Canal, format: Format, width?: number | null, height?: number | null): boolean {
  if (!width || !height) return true
  const r = width / height
  if (canal === 'tiktok' || format === 'reel' || format === 'story') return r < 0.7
  if (canal === 'instagram') return r >= 0.75 && r <= 1.05
  return true
}

// ── Dépenses ───────────────────────────────────────────────────────────────

export const DEPENSE_CATEGORIES = ['outils', 'hebergement', 'ia', 'publicite', 'prestataire', 'materiel', 'autre'] as const
export const DEPENSE_CATEGORIE_LABELS: Record<(typeof DEPENSE_CATEGORIES)[number], string> = {
  outils: 'Outils et logiciels',
  hebergement: 'Hébergement',
  ia: 'IA',
  publicite: 'Publicité',
  prestataire: 'Prestataire',
  materiel: 'Matériel',
  autre: 'Autre',
}

// ── Objectifs ──────────────────────────────────────────────────────────────

/** Objectifs mesurés automatiquement. Toute autre clé se saisit à la main. */
export const OBJECTIFS_AUTO: Record<string, string> = {
  essais: 'Essais gratuits démarrés',
  conversions: 'Essais convertis en abonnés',
  ventes_eur: 'Ventes encaissées (€)',
  publications: 'Publications réalisées',
  contenus_livres: 'Contenus livrés',
}

// ── Notifications ──────────────────────────────────────────────────────────

export const NOTIF_CATEGORIES = [
  'email',
  'support',
  'vente',
  'inscription',
  'alerte',
  'relance',
  'tache',
  'idee',
  'publication',
  'recap',
] as const
export type NotifCategorie = (typeof NOTIF_CATEGORIES)[number]
export const NOTIF_CATEGORIE_LABELS: Record<NotifCategorie, { label: string; description: string }> = {
  email: { label: 'Emails reçus', description: 'Un nouveau message arrive dans la boîte mail.' },
  support: { label: 'Support', description: 'Nouveau ticket ou réponse d’un client.' },
  vente: { label: 'Ventes', description: 'Nouvel abonné, essai converti, parrainage.' },
  inscription: { label: 'Inscriptions', description: 'Un nouveau compte gratuit est créé.' },
  alerte: { label: 'Alertes business', description: 'Paiement échoué, résiliation, bug signalé.' },
  relance: { label: 'Relances du jour', description: 'Chaque matin, les clients à relancer.' },
  tache: { label: 'Tâches', description: 'Une tâche vous est confiée, une échéance approche, un commentaire.' },
  idee: { label: 'Boîte à idées', description: 'Nouvelle idée ou commentaire sur une idée.' },
  publication: { label: 'Publications', description: 'Une publication est à faire maintenant.' },
  recap: { label: 'Récap hebdomadaire', description: 'Le lundi matin, la semaine en chiffres.' },
}

// ── Dates (heure de Paris) ─────────────────────────────────────────────────

const PARIS = 'Europe/Paris'

/** Date du jour à Paris, au format AAAA-MM-JJ. */
export function aujourdhuiParis(d = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: PARIS }).format(d)
}

/**
 * Heure (0 à 23) à Paris. On lit la partie « hour » plutôt que la chaîne
 * formatée : en français, celle-ci vaut « 09 h », que Number() ne sait pas
 * lire (ce qui rendait les heures de silence inopérantes).
 */
export function heureParis(d = new Date()): number {
  const partie = new Intl.DateTimeFormat('en-GB', { timeZone: PARIS, hour: '2-digit', hourCycle: 'h23' })
    .formatToParts(d)
    .find((p) => p.type === 'hour')
  return Number(partie?.value ?? 0) % 24
}

/** Premier jour du mois (AAAA-MM-01) d'une date AAAA-MM-JJ. */
export function debutMois(jour: string): string {
  return `${jour.slice(0, 7)}-01`
}

/** Ajoute des mois à un AAAA-MM-01. */
export function ajouterMois(mois: string, n: number): string {
  const [a, m] = mois.split('-').map(Number)
  const d = new Date(Date.UTC(a, m - 1 + n, 1))
  return d.toISOString().slice(0, 10)
}

/** Ajoute des jours à un AAAA-MM-JJ. */
export function ajouterJours(jour: string, n: number): string {
  const [a, m, j] = jour.split('-').map(Number)
  return new Date(Date.UTC(a, m - 1, j + n)).toISOString().slice(0, 10)
}

/** Lundi de la semaine d'un AAAA-MM-JJ. */
export function lundiDe(jour: string): string {
  const [a, m, j] = jour.split('-').map(Number)
  const d = new Date(Date.UTC(a, m - 1, j))
  const decalage = (d.getUTCDay() + 6) % 7
  return ajouterJours(jour, -decalage)
}

export function libelleMois(mois: string): string {
  const [a, m] = mois.split('-').map(Number)
  const s = new Date(Date.UTC(a, m - 1, 15)).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export function libelleJour(jour: string, options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }): string {
  const [a, m, j] = jour.split('-').map(Number)
  return new Date(Date.UTC(a, m - 1, j, 12)).toLocaleDateString('fr-FR', { ...options, timeZone: 'UTC' })
}

export function formatEuros(cents: number): string {
  return (cents / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: cents % 100 === 0 ? 0 : 2 })
}

export function formatTaille(octets?: number | null): string {
  if (!octets) return ''
  if (octets < 1024 * 1024) return `${Math.round(octets / 1024)} Ko`
  if (octets < 1024 * 1024 * 1024) return `${(octets / 1024 / 1024).toFixed(1)} Mo`
  return `${(octets / 1024 / 1024 / 1024).toFixed(2)} Go`
}

/** Prénom affichable d'un administrateur. */
export function prenomDe(membre: { full_name?: string | null; email?: string | null } | null | undefined): string {
  if (!membre) return 'Les deux'
  const nom = (membre.full_name || membre.email || '').trim()
  return nom.split(/[\s@]/)[0] || 'Quelqu’un'
}

/** Lien suivi (UTM) d'une publication vers une page du site. */
export function lienSuivi(base: string, canal: Canal, campagne: string): string {
  try {
    const url = new URL(base)
    url.searchParams.set('utm_source', canal)
    url.searchParams.set('utm_medium', canal === 'newsletter' || canal === 'email' ? 'email' : 'social')
    url.searchParams.set('utm_campaign', campagne)
    return url.toString()
  } catch {
    return base
  }
}

export function slugifier(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

export type Membre = { id: string; email: string | null; full_name: string | null; role_title?: string | null }

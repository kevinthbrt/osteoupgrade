import type { Metadata, Viewport } from 'next'
import EquipeShell from '@/components/equipe/EquipeShell'

/**
 * Espace équipe : application web installable (téléphone et ordinateur),
 * servie sur equipe.osteo-upgrade.fr. L'accès admin est vérifié par le
 * middleware ; chaque route /api/equipe le revérifie.
 */
export const metadata: Metadata = {
  title: { default: 'Espace équipe', template: '%s · Espace équipe' },
  description: 'Le cockpit de l’équipe OsteoUpgrade × MyOsteoflow.',
  manifest: '/equipe-app/manifest.webmanifest',
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: 'Équipe', statusBarStyle: 'default' },
  icons: { icon: '/equipe-app/icon-192.png', apple: '/equipe-app/apple-icon.png' },
}

export const viewport: Viewport = {
  themeColor: '#7c3aed',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function EquipeLayout({ children }: { children: React.ReactNode }) {
  return <EquipeShell>{children}</EquipeShell>
}

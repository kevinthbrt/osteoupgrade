'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import {
  BellRing,
  CalendarDays,
  Coins,
  FolderOpen,
  Inbox,
  LayoutDashboard,
  LifeBuoy,
  Lightbulb,
  ListChecks,
  Menu,
  Rocket,
  Settings,
  Shield,
  Target,
  UserSearch,
  X,
} from 'lucide-react'
import { enregistrerServiceWorker, etatPush } from './push-client'
import { FournisseurCadreEquipe } from './cadre'

const NAV: { groupe: string; liens: { href: string; label: string; icone: any; externe?: boolean }[] }[] = [
  {
    groupe: 'Au quotidien',
    liens: [
      { href: '/equipe', label: 'Tableau de bord', icone: LayoutDashboard },
      { href: '/equipe/emails', label: 'Boîte mail', icone: Inbox },
      { href: '/equipe/clients', label: 'Suivi client', icone: UserSearch },
      { href: '/equipe/support', label: 'Support', icone: LifeBuoy },
    ],
  },
  {
    groupe: 'Organisation',
    liens: [
      { href: '/equipe/taches', label: 'Tâches et priorités', icone: ListChecks },
      { href: '/equipe/idees', label: 'Boîte à idées', icone: Lightbulb },
      { href: '/equipe/roles', label: 'Rôles et objectifs', icone: Target },
    ],
  },
  {
    groupe: 'Communication',
    liens: [
      { href: '/equipe/sorties', label: 'Fiches de sortie', icone: Rocket },
      { href: '/equipe/calendrier', label: 'Calendrier éditorial', icone: CalendarDays },
      { href: '/equipe/medias', label: 'Médiathèque', icone: FolderOpen },
    ],
  },
  {
    groupe: 'Gestion',
    liens: [
      { href: '/equipe/compta', label: 'Comptes', icone: Coins },
      { href: '/equipe/reglages', label: 'Réglages', icone: Settings },
      { href: '/admin', label: 'Administration complète', icone: Shield, externe: true },
    ],
  },
]

/** Barre du bas sur téléphone : les quatre écrans les plus ouverts. */
const NAV_MOBILE = [
  { href: '/equipe', label: 'Accueil', icone: LayoutDashboard },
  { href: '/equipe/taches', label: 'Tâches', icone: ListChecks },
  { href: '/equipe/calendrier', label: 'Calendrier', icone: CalendarDays },
  { href: '/equipe/emails', label: 'Mails', icone: Inbox },
]

function actif(pathname: string, href: string) {
  return href === '/equipe' ? pathname === '/equipe' : pathname === href || pathname.startsWith(href + '/')
}

export default function EquipeShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || '/equipe'
  const [menu, setMenu] = useState(false)
  const [pushInactif, setPushInactif] = useState(false)

  useEffect(() => {
    enregistrerServiceWorker()
    etatPush().then((e) => setPushInactif(e === 'inactif' || e === 'ios-a-installer'))
  }, [])
  useEffect(() => setMenu(false), [pathname])

  const navigation = (
    <nav className="flex flex-col gap-5">
      {NAV.map((g) => (
        <div key={g.groupe}>
          <p className="px-3 mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">{g.groupe}</p>
          <div className="flex flex-col gap-0.5">
            {g.liens.map((l) => {
              const Icone = l.icone
              const on = actif(pathname, l.href)
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition ${
                    on ? 'bg-violet-600 text-white shadow-sm' : 'text-slate-600 hover:bg-violet-50 hover:text-violet-700'
                  }`}
                >
                  <Icone className="h-4 w-4 shrink-0" />
                  {l.label}
                </Link>
              )
            })}
          </div>
        </div>
      ))}
    </nav>
  )

  return (
    <div className="espace-equipe min-h-screen bg-slate-50">
      {/* Barre latérale (ordinateur) */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col border-r border-slate-200 bg-white px-3 py-5 overflow-y-auto">
        <Link href="/equipe" className="flex items-center gap-2.5 px-3 mb-6">
          <img src="/equipe-app/icon-192.png" alt="" className="h-9 w-9 rounded-xl" />
          <div>
            <p className="text-sm font-bold text-slate-900 leading-tight">Espace équipe</p>
            <p className="text-[11px] text-slate-500 leading-tight">OsteoUpgrade × MyOsteoflow</p>
          </div>
        </Link>
        {navigation}
      </aside>

      {/* En-tête (téléphone) */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-3 bg-white/90 backdrop-blur border-b border-slate-200">
        <Link href="/equipe" className="flex items-center gap-2">
          <img src="/equipe-app/icon-192.png" alt="" className="h-8 w-8 rounded-lg" />
          <span className="text-sm font-bold text-slate-900">Espace équipe</span>
        </Link>
        <button type="button" onClick={() => setMenu(true)} className="p-2 rounded-lg text-slate-600 hover:bg-slate-100" aria-label="Menu">
          <Menu className="h-5 w-5" />
        </button>
      </header>

      {menu && (
        <div className="lg:hidden fixed inset-0 z-40 bg-slate-900/40" onClick={() => setMenu(false)}>
          <div className="absolute inset-y-0 right-0 w-72 max-w-[85vw] bg-white p-4 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-end mb-2">
              <button type="button" onClick={() => setMenu(false)} className="p-2 rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Fermer">
                <X className="h-5 w-5" />
              </button>
            </div>
            {navigation}
          </div>
        </div>
      )}

      <main className="lg:ml-64 pb-24 lg:pb-10">
        {pushInactif && pathname !== '/equipe/reglages' && (
          <Link
            href="/equipe/reglages"
            className="flex items-center gap-2 px-4 lg:px-8 py-2.5 bg-violet-600 text-white text-sm hover:bg-violet-700"
          >
            <BellRing className="h-4 w-4 shrink-0" />
            Activez les notifications sur cet appareil pour être prévenu des emails, relances et publications.
          </Link>
        )}
        <div className="px-4 py-5 lg:px-8 lg:py-8 max-w-7xl">
          <FournisseurCadreEquipe>{children}</FournisseurCadreEquipe>
        </div>
      </main>

      {/* Barre du bas (téléphone) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 grid grid-cols-4 border-t border-slate-200 bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
        {NAV_MOBILE.map((l) => {
          const Icone = l.icone
          const on = actif(pathname, l.href)
          return (
            <Link key={l.href} href={l.href} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] ${on ? 'text-violet-700' : 'text-slate-500'}`}>
              <Icone className="h-5 w-5" />
              {l.label}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}

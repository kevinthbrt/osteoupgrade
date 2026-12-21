'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { BellRing, Coins, Home, ListChecks, Megaphone, Menu, Settings, Shield, Users, X } from 'lucide-react'
import { enregistrerServiceWorker, etatPush } from './push-client'
import { FournisseurCadreEquipe } from './cadre'

/**
 * Six rubriques, pas plus. Chacune regroupe ses écrans en onglets, affichés
 * automatiquement en tête de page : on sait toujours où l'on est et ce qu'il
 * y a à côté, sans menu à rallonge.
 */
type Onglet = { href: string; label: string; aide: string }
type Rubrique = { cle: string; label: string; icone: any; href: string; onglets?: Onglet[] }

const RUBRIQUES: Rubrique[] = [
  { cle: 'accueil', label: 'Accueil', icone: Home, href: '/equipe' },
  {
    cle: 'clients',
    label: 'Clients',
    icone: Users,
    href: '/equipe/emails',
    onglets: [
      { href: '/equipe/emails', label: 'Mails', aide: 'Les emails reçus, qui répond, ce qui reste à traiter.' },
      { href: '/equipe/clients', label: 'Suivi client', aide: 'Qui relancer et pourquoi.' },
      { href: '/equipe/support', label: 'Support', aide: 'Les tickets des deux logiciels.' },
    ],
  },
  {
    cle: 'taches',
    label: 'Tâches',
    icone: ListChecks,
    href: '/equipe/taches',
    onglets: [
      { href: '/equipe/taches', label: 'Tâches du mois', aide: 'Qui fait quoi ce mois-ci, et où ça en est.' },
      { href: '/equipe/idees', label: 'Idées', aide: 'Les idées pour MyOsteoflow et OsteoUpgrade.' },
    ],
  },
  {
    cle: 'com',
    label: 'Communication',
    icone: Megaphone,
    href: '/equipe/calendrier',
    onglets: [
      { href: '/equipe/calendrier', label: 'Calendrier', aide: 'Ce qui se publie, quand, et sur quel réseau.' },
      { href: '/equipe/sorties', label: 'À annoncer', aide: 'Les contenus sortis, à transformer en publications.' },
      { href: '/equipe/medias', label: 'Médias', aide: 'Les visuels et vidéos, partagés entre vous deux.' },
    ],
  },
  {
    cle: 'chiffres',
    label: 'Chiffres',
    icone: Coins,
    href: '/equipe/compta',
    onglets: [
      { href: '/equipe/compta', label: 'Comptes', aide: 'Les ventes par produit, les frais, les dépenses.' },
      { href: '/equipe/academie', label: 'Académie', aide: 'Qui utilise les parcours, qui va au bout, où l’on décroche.' },
      { href: '/equipe/apporteurs', label: 'Apporteurs', aide: 'Les commissions des partenaires apporteurs, leurs filleuls et leurs virements.' },
    ],
  },
  {
    cle: 'reglages',
    label: 'Réglages',
    icone: Settings,
    href: '/equipe/reglages',
    onglets: [
      { href: '/equipe/reglages', label: 'Notifications et IA', aide: 'Ce qui vous prévient, et le ton des brouillons.' },
      { href: '/equipe/roles', label: 'Qui fait quoi', aide: 'Les rôles de chacun et les rituels.' },
    ],
  },
]

/** Barre du bas sur téléphone : les quatre rubriques du quotidien, et « Plus ». */
const BAS = ['accueil', 'clients', 'taches', 'com']

function correspond(pathname: string, href: string) {
  return href === '/equipe' ? pathname === '/equipe' : pathname === href || pathname.startsWith(href + '/')
}

function rubriqueDe(pathname: string): Rubrique {
  return (
    RUBRIQUES.find((r) => r.onglets?.some((o) => correspond(pathname, o.href))) ||
    RUBRIQUES.find((r) => r.href !== '/equipe' && correspond(pathname, r.href)) ||
    RUBRIQUES[0]
  )
}

export default function EquipeShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || '/equipe'
  const [menu, setMenu] = useState(false)
  const [pushInactif, setPushInactif] = useState(false)
  const courante = rubriqueDe(pathname)
  const ongletCourant = courante.onglets?.find((o) => correspond(pathname, o.href))

  // L'invitation à installer (Chrome, Edge, Android) n'arrive qu'une fois, au
  // chargement : on la garde pour l'encart « Installer l'application ».
  useEffect(() => {
    const garder = (e: Event) => {
      e.preventDefault()
      ;(window as any).__inviteInstallation = e
      window.dispatchEvent(new Event('equipe-invite-installation'))
    }
    window.addEventListener('beforeinstallprompt', garder)
    return () => window.removeEventListener('beforeinstallprompt', garder)
  }, [])

  useEffect(() => {
    enregistrerServiceWorker()
    etatPush().then((e) => setPushInactif(e === 'inactif' || e === 'ios-a-installer'))
  }, [])
  useEffect(() => setMenu(false), [pathname])

  const navigation = (
    <nav className="flex flex-col gap-1">
      {RUBRIQUES.map((r) => {
        const Icone = r.icone
        const on = r.cle === courante.cle
        return (
          <Link
            key={r.cle}
            href={r.href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
              on ? 'bg-violet-600 text-white shadow-sm' : 'text-slate-600 hover:bg-violet-50 hover:text-violet-700'
            }`}
          >
            <Icone className="h-[18px] w-[18px] shrink-0" />
            {r.label}
          </Link>
        )
      })}
      <Link href="/admin" className="mt-6 flex items-center gap-3 px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-slate-600">
        <Shield className="h-4 w-4 shrink-0" />
        Administration complète
      </Link>
    </nav>
  )

  return (
    <div className="espace-equipe min-h-screen bg-slate-50">
      {/* Barre latérale (ordinateur) */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-60 flex-col border-r border-slate-200 bg-white px-3 py-5 overflow-y-auto">
        <Link href="/equipe" className="flex items-center gap-2.5 px-3 mb-8">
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
        <Link href="/equipe" className="flex items-center gap-2 min-w-0">
          <img src="/equipe-app/icon-192.png" alt="" className="h-8 w-8 rounded-lg shrink-0" />
          <span className="text-sm font-bold text-slate-900 truncate">{courante.cle === 'accueil' ? 'Espace équipe' : courante.label}</span>
        </Link>
      </header>

      {menu && (
        <div className="lg:hidden fixed inset-0 z-40 bg-slate-900/40" onClick={() => setMenu(false)}>
          <div className="absolute inset-x-0 bottom-0 rounded-t-3xl bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-2 px-1">
              <p className="text-sm font-semibold text-slate-900">Toutes les rubriques</p>
              <button type="button" onClick={() => setMenu(false)} className="p-2 rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Fermer">
                <X className="h-5 w-5" />
              </button>
            </div>
            {navigation}
          </div>
        </div>
      )}

      <main className="lg:ml-60 pb-24 lg:pb-10">
        {pushInactif && pathname !== '/equipe/reglages' && (
          <Link href="/equipe/reglages" className="flex items-center gap-2 px-4 lg:px-8 py-2.5 bg-violet-600 text-white text-sm hover:bg-violet-700">
            <BellRing className="h-4 w-4 shrink-0" />
            Activez les notifications sur cet appareil.
          </Link>
        )}
        <div className="px-4 py-5 lg:px-8 lg:py-8 max-w-7xl">
          {/* Onglets de la rubrique : chaque écran voisin à un clic. */}
          {courante.onglets && (
            <div className="mb-6">
              <div className="flex gap-1 p-1 rounded-2xl bg-slate-200/60 w-full sm:w-fit">
                {courante.onglets.map((o) => {
                  const on = o === ongletCourant
                  return (
                    <Link
                      key={o.href}
                      href={o.href}
                      className={`flex-1 sm:flex-none text-center px-3 sm:px-4 py-2 rounded-xl text-sm font-medium transition ${
                        on ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {o.label}
                    </Link>
                  )
                })}
              </div>
              {ongletCourant && <p className="mt-2 text-xs text-slate-500">{ongletCourant.aide}</p>}
            </div>
          )}
          <FournisseurCadreEquipe>{children}</FournisseurCadreEquipe>
        </div>
      </main>

      {/* Barre du bas (téléphone) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
        {RUBRIQUES.filter((r) => BAS.includes(r.cle)).map((r) => {
          const Icone = r.icone
          const on = r.cle === courante.cle
          return (
            <Link key={r.cle} href={r.href} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] ${on ? 'text-violet-700' : 'text-slate-500'}`}>
              <Icone className="h-5 w-5" />
              {r.cle === 'com' ? 'Com' : r.label}
            </Link>
          )
        })}
        <button
          type="button"
          onClick={() => setMenu(true)}
          className={`flex flex-col items-center gap-0.5 py-2 text-[11px] ${!BAS.includes(courante.cle) ? 'text-violet-700' : 'text-slate-500'}`}
        >
          <Menu className="h-5 w-5" />
          Plus
        </button>
      </nav>
    </div>
  )
}

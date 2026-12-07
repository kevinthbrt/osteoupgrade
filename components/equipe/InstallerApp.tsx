'use client'

import { useEffect, useState } from 'react'
import { Download, MoreVertical, PlusSquare, Share, Smartphone, X } from 'lucide-react'
import { estInstallee, estIos } from './push-client'

/**
 * « Installer l'application » : l'espace équipe en icône sur l'écran
 * d'accueil (téléphone) ou en application (ordinateur).
 *
 * - Android, Chrome et Edge sur ordinateur : le navigateur propose
 *   l'installation (`beforeinstallprompt`), un bouton l'ouvre directement.
 * - iPhone et iPad : aucune API, on montre les gestes, dans Safari.
 *
 * Masqué une fois l'application installée. `compact` : version de l'Accueil,
 * que l'on peut fermer (choix retenu sur l'appareil).
 */
const CLE_MASQUE = 'equipe-installer-masque'

type Appareil = 'ios-safari' | 'ios-autre' | 'android' | 'ordinateur'

function appareil(): Appareil {
  const ua = navigator.userAgent
  if (estIos()) return /CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua) ? 'ios-autre' : 'ios-safari'
  if (/android/i.test(ua)) return 'android'
  return 'ordinateur'
}

export default function InstallerApp({ compact }: { compact?: boolean }) {
  const [pret, setPret] = useState(false)
  const [installee, setInstallee] = useState(true)
  const [masque, setMasque] = useState(false)
  const [type, setType] = useState<Appareil>('ordinateur')
  const [invite, setInvite] = useState<any>(null)

  useEffect(() => {
    setInstallee(estInstallee())
    setType(appareil())
    try {
      setMasque(localStorage.getItem(CLE_MASQUE) === '1')
    } catch {}
    // L'invitation est captée par EquipeShell dès le chargement de la page.
    const lire = () => setInvite((window as any).__inviteInstallation || null)
    const surInstalle = () => setInstallee(true)
    lire()
    window.addEventListener('equipe-invite-installation', lire)
    window.addEventListener('appinstalled', surInstalle)
    setPret(true)
    return () => {
      window.removeEventListener('equipe-invite-installation', lire)
      window.removeEventListener('appinstalled', surInstalle)
    }
  }, [])

  if (!pret || installee || (compact && masque)) return null

  async function installer() {
    if (!invite) return
    invite.prompt()
    const { outcome } = await invite.userChoice
    if (outcome === 'accepted') setInstallee(true)
    // Une invitation ne sert qu'une fois.
    ;(window as any).__inviteInstallation = null
    setInvite(null)
  }

  function masquer() {
    setMasque(true)
    try {
      localStorage.setItem(CLE_MASQUE, '1')
    } catch {}
  }

  const etape = (n: number, contenu: React.ReactNode) => (
    <li className="flex items-start gap-3">
      <span className="h-6 w-6 shrink-0 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center">{n}</span>
      <span className="text-sm text-slate-700 pt-0.5">{contenu}</span>
    </li>
  )

  return (
    <section className="relative rounded-2xl border border-violet-200 bg-violet-50/70 p-4">
      {compact && (
        <button type="button" onClick={masquer} className="absolute top-2 right-2 p-1.5 rounded-lg text-slate-400 hover:bg-white" aria-label="Masquer">
          <X className="h-4 w-4" />
        </button>
      )}
      <div className="flex items-start gap-3 pr-6">
        <img src="/equipe-app/icon-192.png" alt="" className="h-11 w-11 rounded-xl shrink-0" />
        <div className="min-w-0">
          <p className="font-semibold text-slate-900">Installer l’application</p>
          <p className="text-xs text-slate-600">
            {type === 'ordinateur'
              ? 'L’espace équipe dans sa propre fenêtre, avec les notifications, sans chercher l’onglet.'
              : 'Une icône sur l’écran d’accueil, comme une vraie application. Indispensable pour les notifications sur iPhone.'}
          </p>
        </div>
      </div>

      <div className="mt-3">
        {invite ? (
          <button type="button" onClick={installer} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-medium shadow-sm hover:bg-violet-700">
            <Download className="h-4 w-4" /> Installer
          </button>
        ) : type === 'ios-safari' ? (
          <ol className="space-y-2">
            {etape(1, <>Touchez <Share className="inline h-4 w-4 -mt-1 text-sky-600" /> <strong>Partager</strong>, en bas de l’écran (en haut sur iPad).</>)}
            {etape(2, <>Faites défiler et touchez <PlusSquare className="inline h-4 w-4 -mt-1" /> <strong>Sur l’écran d’accueil</strong>.</>)}
            {etape(3, <>Touchez <strong>Ajouter</strong>. Ouvrez ensuite « Équipe » depuis l’écran d’accueil, et activez les notifications dans Réglages.</>)}
          </ol>
        ) : type === 'ios-autre' ? (
          <ol className="space-y-2">
            {etape(1, <>Ouvrez cette page dans <strong>Safari</strong> : copiez l’adresse <strong>equipe.osteo-upgrade.fr</strong> et collez-la dans Safari.</>)}
            {etape(2, <>Dans Safari, touchez <Share className="inline h-4 w-4 -mt-1 text-sky-600" /> <strong>Partager</strong>, puis <strong>Sur l’écran d’accueil</strong>.</>)}
          </ol>
        ) : type === 'android' ? (
          <ol className="space-y-2">
            {etape(1, <>Dans Chrome, touchez le menu <MoreVertical className="inline h-4 w-4 -mt-1" /> en haut à droite.</>)}
            {etape(2, <>Touchez <strong>Installer l’application</strong> (ou <strong>Ajouter à l’écran d’accueil</strong>), puis confirmez.</>)}
          </ol>
        ) : (
          <ol className="space-y-2">
            {etape(1, <>Dans Chrome ou Edge, cliquez sur l’icône d’installation <Download className="inline h-4 w-4 -mt-1" /> à droite de la barre d’adresse.</>)}
            {etape(2, <>Ou passez par le menu du navigateur : <strong>Installer l’espace équipe</strong> (Chrome) ou <strong>Applications</strong>, puis <strong>Installer ce site</strong> (Edge). Sur Mac avec Safari : menu <strong>Fichier</strong>, puis <strong>Ajouter au Dock</strong>.</>)}
          </ol>
        )}
      </div>
      {type !== 'ordinateur' && !invite && (
        <p className="mt-3 text-[11px] text-slate-500 flex items-center gap-1">
          <Smartphone className="h-3.5 w-3.5" /> À faire une fois par téléphone, pour Kevin comme pour Gérald.
        </p>
      )}
    </section>
  )
}

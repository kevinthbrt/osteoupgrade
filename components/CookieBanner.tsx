'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function CookieBanner() {
  const [visible, setVisible] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const consent = localStorage.getItem('cookie_consent')
    if (!consent) setVisible(true)
  }, [])

  function accept() {
    localStorage.setItem('cookie_consent', 'accepted')
    setVisible(false)
  }

  function refuse() {
    localStorage.setItem('cookie_consent', 'refused')
    setVisible(false)
  }

  // L'appli patient ne dépose aucun cookie : pas de bandeau.
  if (!visible || pathname?.startsWith('/programme')) return null

  // Pages de campagne : ouvertes surtout sur téléphone depuis une publicité, où
  // le bandeau complet cache le tiers bas du premier écran. Même information,
  // mêmes choix, en une ligne.
  if (pathname?.startsWith('/f/')) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-center gap-3 bg-slate-900 px-4 py-2 text-white shadow-2xl">
        <p className="text-xs leading-snug text-slate-300">
          Cookies nécessaires au fonctionnement uniquement.{' '}
          <Link href="/politique-confidentialite" className="underline hover:text-white">
            En savoir plus
          </Link>
        </p>
        <button
          onClick={refuse}
          className="shrink-0 rounded-md border border-slate-600 px-2.5 py-1.5 text-xs text-slate-300"
        >
          Refuser
        </button>
        <button
          onClick={accept}
          className="shrink-0 rounded-md bg-amber-500 px-2.5 py-1.5 text-xs font-medium text-white"
        >
          Accepter
        </button>
      </div>
    )
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-slate-900 text-white shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <p className="text-sm text-slate-300 flex-1">
          Ce site utilise uniquement des cookies strictement nécessaires à son fonctionnement
          (authentification, session). Aucun cookie publicitaire ou de traçage n'est déposé.{' '}
          <Link href="/politique-confidentialite" className="underline hover:text-white transition-colors">
            En savoir plus
          </Link>
        </p>
        <div className="flex gap-3 shrink-0">
          <button
            onClick={refuse}
            className="px-4 py-2 text-sm rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-800 transition-colors"
          >
            Refuser
          </button>
          <button
            onClick={accept}
            className="px-4 py-2 text-sm rounded-lg bg-amber-500 text-white font-medium hover:bg-amber-600 transition-colors"
          >
            Accepter
          </button>
        </div>
      </div>
    </div>
  )
}

'use client'

import Navigation from '@/components/Navigation'
import AdminChangelogModal from '@/components/AdminChangelogModal'
import SupportWidget from '@/components/SupportWidget'
import BroadcastModal from '@/components/BroadcastModal'
import PlanSimulationBanner from '@/components/PlanSimulationBanner'
import { NeigeNoel } from '@/components/noel/Noel'
import { useDansEspaceEquipe } from '@/components/equipe/cadre'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Page d'administration ouverte depuis l'espace équipe (/equipe/emails…) :
  // c'est le cadre de l'espace équipe qui s'applique, pas celui du site.
  const dansEspaceEquipe = useDansEspaceEquipe()
  if (dansEspaceEquipe) return <>{children}</>

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      <Navigation />
      <AdminChangelogModal />
      <BroadcastModal />
      <main className="lg:ml-64 transition-all duration-300">
        <div className="p-4 lg:p-8">
          {children}
        </div>
      </main>
      <SupportWidget />
      <PlanSimulationBanner />
      <NeigeNoel />
    </div>
  )
}

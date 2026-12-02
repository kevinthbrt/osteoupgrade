'use client'

import { createContext, useContext, type ReactNode } from 'react'

/**
 * Vrai à l'intérieur de l'espace équipe. Les pages d'administration
 * partagées (boîte mail, suivi client, support) s'y affichent sans le cadre
 * du site (barre latérale, widget support…) : `AuthLayout` lit ce contexte
 * et se contente alors de rendre son contenu.
 */
const CadreEquipe = createContext(false)

export function FournisseurCadreEquipe({ children }: { children: ReactNode }) {
  return <CadreEquipe.Provider value={true}>{children}</CadreEquipe.Provider>
}

export function useDansEspaceEquipe(): boolean {
  return useContext(CadreEquipe)
}

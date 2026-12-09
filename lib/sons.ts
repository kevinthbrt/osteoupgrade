'use client'

import { useEffect, useState } from 'react'

/**
 * Les petits sons des parcours animés, synthétisés par le navigateur : aucun
 * fichier à charger. Ils ne jouent qu'après un geste de l'utilisateur, ce que
 * les navigateurs exigent de toute façon, et se coupent d'un bouton. Le choix
 * est retenu dans le navigateur.
 */

export type Son = 'clic' | 'juste' | 'faux' | 'fin' | 'badge'

const CLE = 'regions:sons'
let actif = true
let charge = false
const abonnes = new Set<(v: boolean) => void>()
let contexte: AudioContext | null = null

function lire() {
  if (charge || typeof window === 'undefined') return
  charge = true
  try {
    actif = window.localStorage.getItem(CLE) !== 'off'
  } catch {}
}

export function sonsActifs() {
  lire()
  return actif
}

export function regler(v: boolean) {
  actif = v
  try {
    window.localStorage.setItem(CLE, v ? 'on' : 'off')
  } catch {}
  abonnes.forEach((f) => f(v))
}

/** Une note : fréquence, départ et durée en secondes. */
function note(ctx: AudioContext, freq: number, debut: number, duree: number, volume = 0.08, forme: OscillatorType = 'sine') {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = forme
  osc.frequency.value = freq
  const t = ctx.currentTime + debut
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(volume, t + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duree)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + duree + 0.02)
}

export function jouer(son: Son) {
  lire()
  if (!actif || typeof window === 'undefined') return
  try {
    const Ctor = window.AudioContext || (window as any).webkitAudioContext
    if (!Ctor) return
    contexte = contexte || new Ctor()
    const ctx = contexte
    if (ctx.state === 'suspended') void ctx.resume()
    switch (son) {
      case 'clic':
        note(ctx, 660, 0, 0.06, 0.04, 'triangle')
        break
      case 'juste':
        note(ctx, 660, 0, 0.12)
        note(ctx, 990, 0.09, 0.2)
        break
      case 'faux':
        note(ctx, 220, 0, 0.18, 0.06, 'triangle')
        note(ctx, 185, 0.12, 0.22, 0.06, 'triangle')
        break
      case 'fin':
        ;[523, 659, 784, 1047].forEach((f, i) => note(ctx, f, i * 0.11, 0.3, 0.07))
        break
      case 'badge':
        ;[784, 988, 1175, 1568].forEach((f, i) => note(ctx, f, i * 0.08, 0.35, 0.06, 'triangle'))
        break
    }
  } catch {
    // Un son qui ne joue pas n'empêche rien.
  }
}

/** L'état du réglage, partagé entre tous les composants affichés. */
export function useSons() {
  const [etat, setEtat] = useState(true)
  useEffect(() => {
    setEtat(sonsActifs())
    abonnes.add(setEtat)
    return () => {
      abonnes.delete(setEtat)
    }
  }, [])
  return { actifs: etat, basculer: () => regler(!etat) }
}

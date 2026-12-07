'use client'

/**
 * Notifications push côté navigateur : enregistrement du service worker et
 * abonnement de cet appareil. Sur iPhone et iPad, l'API n'existe que dans
 * l'application ajoutée à l'écran d'accueil (iOS 16.4 et suivants).
 */

export type EtatPush = 'indisponible' | 'ios-a-installer' | 'refuse' | 'inactif' | 'actif'

function base64VersUint8(base64: string): Uint8Array {
  const pad = '='.repeat((4 - (base64.length % 4)) % 4)
  const b = atob((base64 + pad).replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(b, (c) => c.charCodeAt(0))
}

export function estIos(): boolean {
  if (typeof navigator === 'undefined') return false
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

export function estInstallee(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true
}

export async function enregistrerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null
  try {
    return await navigator.serviceWorker.register('/equipe-sw.js', { scope: '/' })
  } catch {
    return null
  }
}

export async function etatPush(): Promise<EtatPush> {
  if (typeof window === 'undefined') return 'indisponible'
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
    return estIos() && !estInstallee() ? 'ios-a-installer' : 'indisponible'
  }
  if (Notification.permission === 'denied') return 'refuse'
  const reg = await navigator.serviceWorker.getRegistration('/')
  const sub = await reg?.pushManager.getSubscription()
  return sub ? 'actif' : 'inactif'
}

export async function activerPush(clePublique: string): Promise<EtatPush> {
  const reg = await enregistrerServiceWorker()
  if (!reg) return 'indisponible'
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') return permission === 'denied' ? 'refuse' : 'inactif'
  await navigator.serviceWorker.ready
  const sub =
    (await reg.pushManager.getSubscription()) ||
    (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: base64VersUint8(clePublique) as BufferSource }))
  const r = await fetch('/api/equipe/push', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(sub.toJSON()),
  })
  return r.ok ? 'actif' : 'inactif'
}

export async function desactiverPush(): Promise<void> {
  const reg = await navigator.serviceWorker.getRegistration('/')
  const sub = await reg?.pushManager.getSubscription()
  if (!sub) return
  await fetch('/api/equipe/push', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ endpoint: sub.endpoint }),
  })
  await sub.unsubscribe()
}

/*
 * Service worker de l'espace équipe : notifications push uniquement.
 *
 * Aucun gestionnaire `fetch` : rien n'est mis en cache, l'application reste
 * toujours à jour. Il sert à recevoir les notifications quand l'espace est
 * fermé (ordinateur et téléphone) et à ouvrir la bonne page au clic.
 */

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch (e) {
    data = { title: 'Espace équipe', body: event.data ? event.data.text() : '' }
  }
  const title = data.title || 'Espace équipe'
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || '',
      tag: data.tag || undefined,
      renotify: Boolean(data.tag),
      icon: '/equipe-app/icon-192.png',
      badge: '/equipe-app/icon-192.png',
      data: { url: data.url || '/equipe' },
      lang: 'fr',
    })
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const cible = new URL((event.notification.data && event.notification.data.url) || '/equipe', self.location.origin).href
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((fenetres) => {
      for (const f of fenetres) {
        if (f.url.startsWith(self.location.origin) && 'focus' in f) {
          f.navigate(cible)
          return f.focus()
        }
      }
      return self.clients.openWindow(cible)
    })
  )
})

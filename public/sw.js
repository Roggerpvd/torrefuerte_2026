// Notificaciones del panel: llegan aunque la pestaña esté cerrada.
self.addEventListener('push', (e) => {
  const d = e.data?.json() ?? {};
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.titulo ?? 'Nueva cotización', {
      body: d.texto, icon: '/apple-touch-icon.png', vibrate: [300, 100, 300], silent: false, requireInteraction: true,
    }),
    self.clients.matchAll({ type: 'window' }).then((cs) => cs.forEach((c) => c.postMessage('nueva'))),
  ]));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.openWindow('/admin'));
});

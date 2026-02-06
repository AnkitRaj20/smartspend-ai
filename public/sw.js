importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", function (event) {
  console.log('[SW] Push event received', event);
  
  if (event.data) {
    try {
      const data = event.data.json();
      console.log('[SW] Push data:', data);
      
      const options = {
        body: data.body || data.message || "New notification",
        icon: data.icon || "/favicon.png",
        badge: "/favicon.png",
        vibrate: [200, 100, 200],
        requireInteraction: false,
        data: {
          dateOfArrival: Date.now(),
          url: data.url || "/",
          ...data.data,
        },
        tag: data.tag || "default",
      };
      
      console.log('[SW] Showing notification:', data.title, options);
      
      event.waitUntil(
        self.registration.showNotification(data.title || "Notification", options)
          .then(() => console.log('[SW] Notification shown successfully'))
          .catch(err => console.error('[SW] Failed to show notification:', err))
      );
    } catch (error) {
      console.error('[SW] Push notification error:', error);
    }
  } else {
    console.log('[SW] Push event has no data');
  }
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      const urlToOpen = event.notification.data?.url || '/';
      for (const client of clientList) {
        if (client.url.includes(urlToOpen.split('?')[0]) && "focus" in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});

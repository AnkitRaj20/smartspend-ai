self.addEventListener("push", function (event) {
  console.log('[SW] Push event received:', event);
  console.log('[SW] Has data:', !!event.data);
  
  if (event.data) {
    try {
      const data = event.data.json();
      console.log('[SW] Push data:', data);
      
      const options = {
        body: data.body || data.message || "New notification",
        icon: data.icon || "/favicon.png",
        badge: "/favicon.png",
        vibrate: [100, 50, 100],
        data: {
          dateOfArrival: Date.now(),
          url: data.url || "/",
          ...data.data,
        },
        tag: data.tag || "default",
      };
      
      console.log('[SW] Showing notification with title:', data.title);
      console.log('[SW] Options:', options);
      
      const promise = self.registration.showNotification(data.title || "Notification", options);
      
      promise.then(() => {
        console.log('[SW] ✅ Notification shown successfully');
      }).catch(err => {
        console.error('[SW] ❌ Error showing notification:', err);
        console.error('[SW] Error name:', err.name);
        console.error('[SW] Error message:', err.message);
      });
      
      event.waitUntil(promise);
    } catch (error) {
      console.error('[SW] ❌ Error parsing push data:', error);
      console.error('[SW] Error stack:', error.stack);
      // Show a fallback notification
      const fallbackPromise = self.registration.showNotification('Error', {
        body: 'Failed to parse notification: ' + error.message,
        icon: '/favicon.png'
      });
      fallbackPromise.catch(err => console.error('[SW] Fallback also failed:', err));
      event.waitUntil(fallbackPromise);
    }
  } else {
    console.log('[SW] ⚠️ Push event has no data');
    // Show a test notification anyway
    event.waitUntil(
      self.registration.showNotification('Test', {
        body: 'Push received but no data',
        icon: '/favicon.png'
      })
    );
  }
});

self.addEventListener("notificationclick", function (event) {
  console.log('[SW] Notification clicked');
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      const urlToOpen = event.notification.data?.url || '/';
      
      for (const client of clientList) {
        if (client.url === urlToOpen && "focus" in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});



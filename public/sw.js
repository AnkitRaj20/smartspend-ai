self.addEventListener("push", function (event) {
  if (event.data) {
    try {
      const data = event.data.json();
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
      
      event.waitUntil(
        self.registration.showNotification(data.title || "Notification", options)
      );
    } catch (error) {
      console.error('Push notification error:', error);
    }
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



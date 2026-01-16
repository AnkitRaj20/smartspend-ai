// Firebase Cloud Messaging Service Worker

self.addEventListener("push", function(event) {
  console.log("[firebase-messaging-sw] Push received:", event);

  let notificationData = {
    title: "New Notification",
    body: "You have a new notification",
    icon: "/favicon.ico",
    badge: "/favicon.ico",
  };

  if (event.data) {
    try {
      const payload = event.data.json();
      notificationData = {
        title: payload.notification?.title || payload.title || notificationData.title,
        body: payload.notification?.body || payload.body || notificationData.body,
        icon: payload.notification?.icon || payload.icon || notificationData.icon,
        badge: notificationData.badge,
        data: payload.data || {},
      };
    } catch (e) {
      console.log("[firebase-messaging-sw] Failed to parse push data:", e);
    }
  }

  const promiseChain = self.registration.showNotification(
    notificationData.title,
    {
      body: notificationData.body,
      icon: notificationData.icon,
      badge: notificationData.badge,
      data: notificationData.data,
    }
  );

  event.waitUntil(promiseChain);
});

self.addEventListener("notificationclick", function(event) {
  console.log("[firebase-messaging-sw] Notification click:", event);
  event.notification.close();

  // Open the app when notification is clicked
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(function(clientList) {
      // If app is already open, focus it
      for (let i = 0; i < clientList.length; i++) {
        const client = clientList[i];
        if ("focus" in client) {
          return client.focus();
        }
      }
      // Otherwise open new window
      if (clients.openWindow) {
        return clients.openWindow("/");
      }
    })
  );
});

// Handle background messages
self.addEventListener("message", function(event) {
  console.log("[firebase-messaging-sw] Message received:", event.data);
});

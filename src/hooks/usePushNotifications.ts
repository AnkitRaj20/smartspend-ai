import { useState, useEffect } from "react";
import axios from "axios";

const PUBLIC_VAPID_KEY =
  "BJ2Yi1-rgPbZhIELIN4mCXQBP-wm8_OQXnWviRTHXyqsNHAz-qn2KH29hjlUE-9-BglWUIM6WJqoJghDfSSCM9g";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/\-/g, "+")
    .replace(/_/g, "/");

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function usePushNotifications() {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [permission, setPermission] =
    useState<NotificationPermission>("default");

  useEffect(() => {
    if ("serviceWorker" in navigator && "PushManager" in window) {
      navigator.serviceWorker.ready.then((registration) => {
        registration.pushManager.getSubscription().then((subscription) => {
          setIsSubscribed(!!subscription);
        });
      });
      setPermission(Notification.permission);
    }
  }, []);

  const subscribeUser = async () => {
    if (!("serviceWorker" in navigator)) return;

    try {
      const registration = await navigator.serviceWorker.ready;

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(PUBLIC_VAPID_KEY),
      });

      // Send subscription to backend
      const token = localStorage.getItem("accessToken");
      await axios.post(
        `${import.meta.env.VITE_API_URL}/notifications/subscribe`,
        subscription,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      setIsSubscribed(true);
      setPermission("granted");
      return true;
    } catch (error) {
      console.error("Failed to subscribe to push notifications:", error);
      return false;
    }
  };

  return {
    isSubscribed,
    permission,
    subscribeUser,
  };
}

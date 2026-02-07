import { useState, useEffect } from 'react';

const UPDATE_CHECK_KEY = 'pwa-last-update-check';
const OFFLINE_READY_KEY = 'pwa-offline-ready-shown';

export function useServiceWorker() {
  const [needRefresh, setNeedRefresh] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [lastUpdateCheck, setLastUpdateCheck] = useState<number>(() => {
    // Initialize from localStorage
    const stored = localStorage.getItem(UPDATE_CHECK_KEY);
    return stored ? parseInt(stored, 10) : 0;
  });

  useEffect(() => {
    // Check if service worker is supported
    if (!('serviceWorker' in navigator)) {
      return;
    }

    // Get the service worker registration
    navigator.serviceWorker.ready.then((reg) => {
      setRegistration(reg);
      
      // Show offline ready notification only once
      const hasShownOfflineReady = localStorage.getItem(OFFLINE_READY_KEY);
      if (!hasShownOfflineReady) {
        setOfflineReady(true);
        localStorage.setItem(OFFLINE_READY_KEY, 'true');
      }

      // Check for updates every hour
      const interval = setInterval(() => {
        console.log('Checking for SW updates...');
        reg.update();
      }, 60 * 60 * 1000); // 1 hour

      return () => clearInterval(interval);
    });

    // Listen for controller change (new service worker activated)
    let updateTimeout: NodeJS.Timeout;
    const handleControllerChange = () => {
      const now = Date.now();
      const stored = localStorage.getItem(UPDATE_CHECK_KEY);
      const lastCheck = stored ? parseInt(stored, 10) : 0;
      const timeSinceLastUpdate = now - lastCheck;
      
      // Prevent showing notification too frequently (cooldown: 5 minutes)
      if (timeSinceLastUpdate > 5 * 60 * 1000) {
        setNeedRefresh(true);
        setLastUpdateCheck(now);
        localStorage.setItem(UPDATE_CHECK_KEY, now.toString());
      }
    };

    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
      if (updateTimeout) clearTimeout(updateTimeout);
    };
  }, []);

  const checkForUpdate = async () => {
    if (registration) {
      await registration.update();
    }
  };

  const updateApp = () => {
    // Clear the notification state and timestamp before reloading
    setNeedRefresh(false);
    localStorage.removeItem(UPDATE_CHECK_KEY);
    window.location.reload();
  };

  const closeNotification = () => {
    setNeedRefresh(false);
    setOfflineReady(false);
  };

  return {
    needRefresh,
    offlineReady,
    updateApp,
    closeNotification,
    checkForUpdate,
  };
}

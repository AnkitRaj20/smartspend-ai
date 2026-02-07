import { useState, useEffect } from 'react';

export function useServiceWorker() {
  const [needRefresh, setNeedRefresh] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);

  useEffect(() => {
    // Check if service worker is supported
    if (!('serviceWorker' in navigator)) {
      return;
    }

    // Get the service worker registration
    navigator.serviceWorker.ready.then((reg) => {
      setRegistration(reg);
      setOfflineReady(true);

      // Check for updates every hour
      const interval = setInterval(() => {
        console.log('Checking for SW updates...');
        reg.update();
      }, 60 * 60 * 1000); // 1 hour

      return () => clearInterval(interval);
    });

    // Listen for controller change (new service worker activated)
    const handleControllerChange = () => {
      setNeedRefresh(true);
    };

    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);

    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
    };
  }, []);

  const checkForUpdate = async () => {
    if (registration) {
      await registration.update();
    }
  };

  const updateApp = () => {
    window.location.reload();
  };

  const closeNotification = () => {
    setNeedRefresh(false);
  };

  return {
    needRefresh,
    offlineReady,
    updateApp,
    closeNotification,
    checkForUpdate,
  };
}
